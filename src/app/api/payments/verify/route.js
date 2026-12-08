import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { query } from '@/lib/db';
import { hashPassword, requireAuth } from '@/lib/auth';
import {
  getRazorpayCredentials,
  ensurePaymentsTable,
  parsePriceInr,
  resolveCourseForPayment,
  verifyRazorpaySignature
} from '@/lib/razorpay';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  const auth = requireAuth(request);
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      studentName,
      studentEmail,
      studentPhone,
      courseId,
      courseTitle,
      batchId,
      discountApplied,
      finalPrice
    } = body || {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { success: false, message: 'Missing Razorpay payment verification parameters.' },
        { status: 400 }
      );
    }

    const { keySecret } = getRazorpayCredentials();
    if (!keySecret) {
      return NextResponse.json(
        { success: false, message: 'Razorpay payment secret is not configured.' },
        { status: 500 }
      );
    }

    await ensurePaymentsTable();

    const isSignatureValid = verifyRazorpaySignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      keySecret
    );

    if (!isSignatureValid) {
      try {
        await query(
          `UPDATE noolbytes_payments SET status = 'FAILED', payment_id = ? WHERE order_id = ?`,
          [razorpay_payment_id, razorpay_order_id]
        );
      } catch (e) {}

      return NextResponse.json(
        { success: false, message: 'Payment signature verification failed.' },
        { status: 400 }
      );
    }

    const existingPayments = await query(
      `SELECT * FROM noolbytes_payments WHERE order_id = ? LIMIT 1`,
      [razorpay_order_id]
    );
    const paymentRow = Array.isArray(existingPayments) && existingPayments.length > 0 ? existingPayments[0] : null;

    const resolvedCourse = await resolveCourseForPayment(
      paymentRow?.course_id || courseId,
      paymentRow?.course_title || courseTitle
    );

    const cleanEmail = String(paymentRow?.student_email || studentEmail || '').trim().toLowerCase();
    const cleanName = String(paymentRow?.student_name || studentName || '').trim() || cleanEmail.split('@')[0] || 'Student';
    const cleanPhone = String(paymentRow?.student_phone || studentPhone || '').trim() || null;
    const resolvedCourseId = paymentRow?.course_id || resolvedCourse.id || resolvedCourse.slug;
    const resolvedCourseTitle = paymentRow?.course_title || resolvedCourse.title;
    const selectedBatch = paymentRow?.batch_id || batchId || '2026-B1';
    const amountInr = Number(paymentRow?.amount) || parsePriceInr(finalPrice || resolvedCourse.price);
    const amountDisplay = paymentRow?.amount_display || finalPrice || `₹${amountInr.toLocaleString('en-IN')}`;
    const resolvedDiscount = paymentRow?.discount_applied || discountApplied || 'None';
    const totalCourseFeeInr = Number(paymentRow?.total_course_fee) || parsePriceInr(resolvedCourse.price);

    let enrollmentId = null;
    let totalFee = totalCourseFeeInr;
    let paidAmount = amountInr;
    let balanceAmount = Math.max(0, totalFee - paidAmount);
    let paymentStatus = balanceAmount === 0 ? 'PAID' : 'PARTIAL';
    let installmentCount = 1;

    if (cleanEmail) {
      const existingEnroll = await query(
        `SELECT * FROM noolbytes_enrollments WHERE LOWER(student_email) = ? AND (course_id = ? OR LOWER(course_title) = ?) LIMIT 1`,
        [cleanEmail, resolvedCourseId, resolvedCourseTitle.toLowerCase()]
      );

      if (existingEnroll && existingEnroll.length > 0) {
        const currentEnroll = existingEnroll[0];
        enrollmentId = currentEnroll.id;
        totalFee = Number(currentEnroll.total_fee) > 0 ? Number(currentEnroll.total_fee) : totalCourseFeeInr;
        const previousPaid = Number(currentEnroll.paid_amount) || 0;
        paidAmount = Math.min(totalFee, previousPaid + amountInr);
        balanceAmount = Math.max(0, totalFee - paidAmount);
        paymentStatus = balanceAmount === 0 ? 'PAID' : 'PARTIAL';
        installmentCount = (Number(currentEnroll.installment_count) || 1) + 1;

        await query(
          `UPDATE noolbytes_enrollments SET total_fee = ?, paid_amount = ?, balance_amount = ?, payment_status = ?, installment_count = ?, final_price = ? WHERE id = ?`,
          [
            totalFee,
            paidAmount,
            balanceAmount,
            paymentStatus,
            installmentCount,
            `₹${totalFee.toLocaleString('en-IN')}`,
            enrollmentId
          ]
        );
      } else {
        const enrollRes = await query(
          `INSERT INTO noolbytes_enrollments (student_name, student_email, student_phone, course_id, course_title, batch_id, discount_applied, final_price, total_fee, paid_amount, balance_amount, payment_status, installment_count, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            cleanName,
            cleanEmail,
            cleanPhone,
            resolvedCourseId,
            resolvedCourseTitle,
            selectedBatch,
            resolvedDiscount,
            `₹${totalFee.toLocaleString('en-IN')}`,
            totalFee,
            paidAmount,
            balanceAmount,
            paymentStatus,
            1,
            'ENROLLED'
          ]
        );
        enrollmentId = enrollRes?.insertId || null;
      }

      // Ensure student account exists in noolbytes_users
      const existingUser = await query('SELECT id FROM noolbytes_users WHERE LOWER(email) = ? LIMIT 1', [cleanEmail]);
      if (!existingUser || existingUser.length === 0) {
        const newUserId = `std_${Date.now()}`;
        const dateStr = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        const randomPassHash = hashPassword(crypto.randomBytes(16).toString('hex'));
        await query(
          `INSERT INTO noolbytes_users (id, name, email, password, role, phone, joined_date) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [newUserId, cleanName, cleanEmail, randomPassHash, 'student', cleanPhone, dateStr]
        );
      }
    }

    if (paymentRow) {
      await query(
        `UPDATE noolbytes_payments SET payment_id = ?, signature = ?, status = 'PAID', remaining_balance = ?, paid_at = UTC_TIMESTAMP() WHERE order_id = ?`,
        [razorpay_payment_id, razorpay_signature, balanceAmount, razorpay_order_id]
      );
    } else {
      await query(
        `INSERT INTO noolbytes_payments (order_id, payment_id, signature, student_name, student_email, student_phone, course_id, course_title, batch_id, amount, amount_display, total_course_fee, remaining_balance, payment_type, currency, discount_applied, status, payment_method, paid_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'INR', ?, 'PAID', 'razorpay', UTC_TIMESTAMP())`,
        [
          razorpay_order_id,
          razorpay_payment_id,
          razorpay_signature,
          cleanName,
          cleanEmail,
          cleanPhone,
          resolvedCourseId,
          resolvedCourseTitle,
          selectedBatch,
          amountInr,
          amountDisplay,
          totalFee,
          balanceAmount,
          balanceAmount === 0 ? 'FULL' : 'PARTIAL',
          resolvedDiscount
        ]
      );
    }

    return NextResponse.json({
      success: true,
      enrollmentId,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      amountDisplay,
      totalFee,
      totalFeeDisplay: `₹${totalFee.toLocaleString('en-IN')}`,
      paidAmount,
      paidAmountDisplay: `₹${paidAmount.toLocaleString('en-IN')}`,
      balanceAmount,
      balanceAmountDisplay: `₹${balanceAmount.toLocaleString('en-IN')}`,
      paymentStatus,
      installmentCount,
      courseTitle: resolvedCourseTitle,
      message: balanceAmount > 0
        ? `Installment payment verified! Remaining balance: ₹${balanceAmount.toLocaleString('en-IN')}.`
        : 'Payment verified and course paid in full!'
    });
  } catch (err) {
    console.error('[API] POST /api/payments/verify error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to verify payment and complete enrollment.' },
      { status: 500 }
    );
  }
}
