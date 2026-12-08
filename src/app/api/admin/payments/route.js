import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { ensurePaymentsTable } from '@/lib/razorpay';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    await ensurePaymentsTable();
    const rows = await query('SELECT * FROM noolbytes_payments ORDER BY created_at DESC');
    const list = Array.isArray(rows) ? rows : [];

    const payments = list.map((p) => ({
      id: p.id,
      orderId: p.order_id,
      paymentId: p.payment_id || '',
      studentName: p.student_name,
      studentEmail: p.student_email,
      studentPhone: p.student_phone || 'N/A',
      courseId: p.course_id,
      courseTitle: p.course_title,
      batchId: p.batch_id || '2026-B1',
      amount: Number(p.amount) || 0,
      amountDisplay: p.amount_display || `₹${(Number(p.amount) || 0).toLocaleString('en-IN')}`,
      totalCourseFee: Number(p.total_course_fee) || Number(p.amount) || 0,
      totalCourseFeeDisplay: `₹${(Number(p.total_course_fee) || Number(p.amount) || 0).toLocaleString('en-IN')}`,
      remainingBalance: Number(p.remaining_balance) || 0,
      remainingBalanceDisplay: `₹${(Number(p.remaining_balance) || 0).toLocaleString('en-IN')}`,
      paymentType: p.payment_type || 'FULL',
      currency: p.currency || 'INR',
      discountApplied: p.discount_applied || 'None',
      status: p.status || 'CREATED',
      paymentMethod: p.payment_method || 'razorpay',
      receipt: p.receipt || '',
      createdAt: p.created_at,
      paidAt: p.paid_at || null
    }));

    const paidPayments = payments.filter((p) => p.status === 'PAID');
    const createdPayments = payments.filter((p) => p.status === 'CREATED');
    const failedPayments = payments.filter((p) => p.status === 'FAILED');
    const totalRevenue = paidPayments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);

    return NextResponse.json(
      {
        payments,
        summary: {
          totalRevenue,
          totalRevenueDisplay: `₹${totalRevenue.toLocaleString('en-IN')}`,
          paidCount: paidPayments.length,
          createdCount: createdPayments.length,
          failedCount: failedPayments.length,
          totalCount: payments.length
        }
      },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  } catch (err) {
    console.error('[API] GET /api/admin/payments error:', err);
    return NextResponse.json({ error: 'Failed to fetch payments' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    await ensurePaymentsTable();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, message: 'Missing payment ID' }, { status: 400 });
    }

    await query('DELETE FROM noolbytes_payments WHERE id = ?', [id]);
    return NextResponse.json({ success: true, message: 'Payment record deleted' });
  } catch (err) {
    console.error('[API] DELETE /api/admin/payments error:', err);
    return NextResponse.json({ success: false, message: 'Failed to delete payment record' }, { status: 500 });
  }
}
