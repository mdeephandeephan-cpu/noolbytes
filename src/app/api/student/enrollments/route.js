import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { ensurePaymentsTable, parsePriceInr } from '@/lib/razorpay';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
  try {
    const sessionUser = getSessionUser(request);
    const { searchParams } = new URL(request.url);
    const emailParam = searchParams.get('email');
    const targetEmail = (sessionUser?.email || emailParam || '').trim().toLowerCase();

    if (!targetEmail) {
      return NextResponse.json({ enrollments: [], payments: [] });
    }

    await ensurePaymentsTable();

    const enrollRows = await query(
      `SELECT * FROM noolbytes_enrollments WHERE LOWER(student_email) = ? ORDER BY created_at DESC`,
      [targetEmail]
    );
    const paymentRows = await query(
      `SELECT * FROM noolbytes_payments WHERE LOWER(student_email) = ? AND status = 'PAID' ORDER BY created_at DESC`,
      [targetEmail]
    );

    const paidList = Array.isArray(paymentRows) ? paymentRows : [];
    const enrollments = (Array.isArray(enrollRows) ? enrollRows : []).map((e) => {
      const hasFeeTracking = Number(e.total_fee) > 0;
      const totalFee = hasFeeTracking
        ? Number(e.total_fee)
        : parsePriceInr(e.final_price || '4999');
      const paidAmount = hasFeeTracking ? Number(e.paid_amount) || 0 : totalFee;
      const balanceAmount = hasFeeTracking
        ? Math.max(0, Number(e.balance_amount) || 0)
        : 0;
      const paymentStatus = hasFeeTracking
        ? e.payment_status || (balanceAmount === 0 ? 'PAID' : 'PARTIAL')
        : 'PAID';

      return {
        id: e.course_id,
        enrollmentId: e.id,
        title: e.course_title,
        batch: e.batch_id || '2026-B1',
        discountApplied: e.discount_applied || 'None',
        totalFee,
        totalFeeDisplay: `₹${totalFee.toLocaleString('en-IN')}`,
        paidAmount,
        paidAmountDisplay: `₹${paidAmount.toLocaleString('en-IN')}`,
        balanceAmount,
        balanceAmountDisplay: `₹${balanceAmount.toLocaleString('en-IN')}`,
        paymentStatus,
        installmentCount: Number(e.installment_count) || 1,
        createdAt: e.created_at
      };
    });

    const payments = paidList.map((p) => ({
      id: p.id,
      orderId: p.order_id,
      paymentId: p.payment_id,
      courseId: p.course_id,
      courseTitle: p.course_title,
      amount: Number(p.amount) || 0,
      amountDisplay: p.amount_display || `₹${(Number(p.amount) || 0).toLocaleString('en-IN')}`,
      totalCourseFee: Number(p.total_course_fee) || Number(p.amount) || 0,
      remainingBalance: Number(p.remaining_balance) || 0,
      remainingBalanceDisplay: `₹${(Number(p.remaining_balance) || 0).toLocaleString('en-IN')}`,
      paymentType: p.payment_type || 'FULL',
      status: p.status,
      paidAt: p.paid_at || p.created_at
    }));

    return NextResponse.json(
      { enrollments, payments },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  } catch (err) {
    console.error('[API] GET /api/student/enrollments error:', err);
    return NextResponse.json({ enrollments: [], payments: [] });
  }
}
