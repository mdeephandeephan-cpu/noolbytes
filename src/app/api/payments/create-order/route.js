import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import {
  getRazorpayCredentials,
  ensurePaymentsTable,
  parsePriceInr,
  resolveCourseForPayment
} from '@/lib/razorpay';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const ALLOWED_DISCOUNT_TIERS = new Set([0, 10, 25, 40]);

export async function POST(request) {
  const auth = requireAuth(request);
  if (!auth.authorized) return auth.response;
  if (auth.user.role === 'admin') {
    return NextResponse.json(
      { success: false, message: 'Please sign in with a student account to enroll in courses.' },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const {
      studentName,
      studentEmail,
      studentPhone,
      courseId,
      courseTitle,
      batchId,
      discountPercent: rawDiscountPercent,
      paymentPurpose = 'enrollment', // 'enrollment' | 'installment'
      paymentOption = 'FULL', // 'FULL' | 'PARTIAL' | 'FULL_BALANCE'
      customAmount,
      organization,
      experienceLevel,
      message
    } = body || {};

    if (!studentEmail || !String(studentEmail).trim() || (!courseId && !courseTitle)) {
      return NextResponse.json(
        { success: false, message: 'Student name, email, and course are required.' },
        { status: 400 }
      );
    }

    const cleanEmail = String(studentEmail).trim().toLowerCase();
    const cleanName = String(studentName || '').trim() || cleanEmail.split('@')[0];
    const cleanPhone = String(studentPhone || '').trim();

    if (paymentPurpose !== 'installment' && !cleanPhone) {
      return NextResponse.json(
        { success: false, message: 'Phone number is required for online payment.' },
        { status: 400 }
      );
    }

    const { keyId, keySecret } = getRazorpayCredentials();
    if (!keyId || !keySecret) {
      return NextResponse.json(
        { success: false, message: 'Razorpay payment gateway is not configured on the server.' },
        { status: 500 }
      );
    }

    await ensurePaymentsTable();

    const resolvedCourse = await resolveCourseForPayment(courseId, courseTitle);
    const resolvedCourseId = resolvedCourse.id || resolvedCourse.slug;
    const resolvedTitle = resolvedCourse.title;
    const selectedBatch = batchId || '2026-B1';

    const existingEnroll = await query(
      `SELECT * FROM noolbytes_enrollments WHERE LOWER(student_email) = ? AND (course_id = ? OR LOWER(course_title) = ?) LIMIT 1`,
      [cleanEmail, resolvedCourseId, resolvedTitle.toLowerCase()]
    );
    const enrollmentRow = Array.isArray(existingEnroll) && existingEnroll.length > 0 ? existingEnroll[0] : null;

    let totalCourseFeeInr = 0;
    let remainingBeforePay = 0;
    let payNowInr = 0;
    let paymentType = 'FULL';
    let discountLabel = 'None';
    let basePriceInr = parsePriceInr(resolvedCourse.price);

    if (paymentPurpose === 'installment') {
      if (!enrollmentRow) {
        return NextResponse.json(
          { success: false, message: `No enrollment found for ${resolvedTitle}. Please enroll first.` },
          { status: 404 }
        );
      }

      totalCourseFeeInr = Number(enrollmentRow.total_fee) > 0
        ? Number(enrollmentRow.total_fee)
        : parsePriceInr(enrollmentRow.final_price || resolvedCourse.price);
      const paidSoFar = Number(enrollmentRow.paid_amount) || 0;
      remainingBeforePay = Number(enrollmentRow.balance_amount) > 0
        ? Number(enrollmentRow.balance_amount)
        : Math.max(0, totalCourseFeeInr - paidSoFar);
      discountLabel = enrollmentRow.discount_applied || 'None';

      if (remainingBeforePay <= 0) {
        return NextResponse.json(
          { success: false, message: `Your fee for ${resolvedTitle} is already paid in full.` },
          { status: 400 }
        );
      }

      if (paymentOption === 'PARTIAL') {
        const parsedCustom = Math.round(Number(customAmount));
        const minPay = Math.min(500, remainingBeforePay);
        if (!Number.isFinite(parsedCustom) || parsedCustom < minPay || parsedCustom > remainingBeforePay) {
          return NextResponse.json(
            {
              success: false,
              message: `Installment amount must be between ₹${minPay.toLocaleString('en-IN')} and ₹${remainingBeforePay.toLocaleString('en-IN')}.`
            },
            { status: 400 }
          );
        }
        payNowInr = parsedCustom;
      } else {
        payNowInr = remainingBeforePay;
      }
      paymentType = 'INSTALLMENT';
    } else {
      // Initial enrollment payment
      if (enrollmentRow) {
        const bal = Number(enrollmentRow.balance_amount) || 0;
        return NextResponse.json(
          {
            success: false,
            alreadyEnrolled: true,
            hasBalance: bal > 0,
            message: bal > 0
              ? `You are already enrolled in ${resolvedTitle} with a balance of ₹${bal.toLocaleString('en-IN')}. Please pay the balance inside your Student Portal.`
              : `You are already enrolled in ${resolvedTitle}.`
          },
          { status: 409 }
        );
      }

      const requestedDiscount = Number(rawDiscountPercent) || 0;
      const validDiscountPercent = ALLOWED_DISCOUNT_TIERS.has(requestedDiscount) ? requestedDiscount : 0;
      totalCourseFeeInr = Math.max(1, Math.round(basePriceInr * (1 - validDiscountPercent / 100)));
      remainingBeforePay = totalCourseFeeInr;
      discountLabel = validDiscountPercent > 0 ? `${validDiscountPercent}% OFF` : 'None';

      if (paymentOption === 'PARTIAL') {
        const parsedCustom = Math.round(Number(customAmount));
        const minPay = Math.min(500, totalCourseFeeInr);
        if (!Number.isFinite(parsedCustom) || parsedCustom < minPay || parsedCustom > totalCourseFeeInr) {
          return NextResponse.json(
            {
              success: false,
              message: `Partial payment amount must be between ₹${minPay.toLocaleString('en-IN')} and ₹${totalCourseFeeInr.toLocaleString('en-IN')}.`
            },
            { status: 400 }
          );
        }
        payNowInr = parsedCustom;
        paymentType = payNowInr < totalCourseFeeInr ? 'PARTIAL' : 'FULL';
      } else {
        payNowInr = totalCourseFeeInr;
        paymentType = 'FULL';
      }
    }

    const amountPaise = payNowInr * 100;
    const amountDisplay = `₹${payNowInr.toLocaleString('en-IN')}`;
    const remainingAfterPay = Math.max(0, remainingBeforePay - payNowInr);
    const receipt = `nb_${Date.now()}`.slice(0, 40);

    // Create Razorpay Order via REST API
    const authToken = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const razorpayRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${authToken}`
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt,
        notes: {
          course_id: resolvedCourseId,
          course_title: resolvedTitle,
          student_email: cleanEmail,
          student_name: cleanName,
          payment_type: paymentType,
          total_course_fee: String(totalCourseFeeInr),
          discount: discountLabel
        }
      })
    });

    const razorpayData = await razorpayRes.json().catch(() => null);
    if (!razorpayRes.ok || !razorpayData?.id) {
      console.error('[PAYMENTS] Razorpay order creation failed:', razorpayData);
      return NextResponse.json(
        {
          success: false,
          message: razorpayData?.error?.description || 'Failed to initialize Razorpay payment order.'
        },
        { status: 502 }
      );
    }

    await query(
      `INSERT INTO noolbytes_payments (order_id, student_name, student_email, student_phone, course_id, course_title, batch_id, amount, amount_display, total_course_fee, remaining_balance, payment_type, currency, discount_applied, status, payment_method, receipt, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        razorpayData.id,
        cleanName,
        cleanEmail,
        cleanPhone || enrollmentRow?.student_phone || null,
        resolvedCourseId,
        resolvedTitle,
        selectedBatch,
        payNowInr,
        amountDisplay,
        totalCourseFeeInr,
        remainingAfterPay,
        paymentType,
        razorpayData.currency || 'INR',
        discountLabel,
        'CREATED',
        'razorpay',
        receipt,
        JSON.stringify({
          organization: organization || '',
          preferredMode: 'Live Interactive Online',
          experienceLevel: experienceLevel || 'Beginner',
          message: message || '',
          paymentPurpose
        })
      ]
    );

    return NextResponse.json({
      success: true,
      keyId,
      orderId: razorpayData.id,
      amount: razorpayData.amount,
      amountInr: payNowInr,
      amountDisplay,
      totalCourseFeeInr,
      totalCourseFeeDisplay: `₹${totalCourseFeeInr.toLocaleString('en-IN')}`,
      remainingBalanceInr: remainingAfterPay,
      remainingBalanceDisplay: `₹${remainingAfterPay.toLocaleString('en-IN')}`,
      paymentType,
      basePriceDisplay: `₹${basePriceInr.toLocaleString('en-IN')}`,
      discountApplied: discountLabel,
      currency: razorpayData.currency || 'INR',
      course: {
        id: resolvedCourseId,
        title: resolvedTitle,
        duration: resolvedCourse.duration,
        level: resolvedCourse.level,
        mode: '100% Live Interactive Online'
      }
    });
  } catch (err) {
    console.error('[API] POST /api/payments/create-order error:', err);
    return NextResponse.json(
      { success: false, message: 'Unable to initiate payment order. Please try again.' },
      { status: 500 }
    );
  }
}
