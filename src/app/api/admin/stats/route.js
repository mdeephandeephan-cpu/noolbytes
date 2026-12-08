import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    const [userCount] = await query("SELECT COUNT(*) AS total FROM noolbytes_users WHERE role = 'student'");
    const [courseCount] = await query("SELECT COUNT(*) AS total FROM noolbytes_courses");
    const [batchCount] = await query("SELECT COUNT(*) AS total FROM noolbytes_batches");
    const [enrollmentCount] = await query("SELECT COUNT(*) AS total FROM noolbytes_enrollments");
    const [quizCourseCount] = await query("SELECT COUNT(DISTINCT course_id) AS total FROM noolbytes_quiz_questions");
    const [quizAttemptCount] = await query("SELECT COUNT(*) AS total FROM noolbytes_user_assessments");
    const [passedCount] = await query("SELECT COUNT(*) AS total FROM noolbytes_user_assessments WHERE score >= (total * 0.7)");
    const [failedCount] = await query("SELECT COUNT(*) AS total FROM noolbytes_user_assessments WHERE score < (total * 0.7)");
    const [certCount] = await query("SELECT COUNT(*) AS total FROM noolbytes_certificates WHERE status = 'ISSUED'");
    const [reviewCount] = await query("SELECT COUNT(*) AS total FROM noolbytes_testimonials");
    const [avgRating] = await query("SELECT AVG(rating) AS avg_rate FROM noolbytes_testimonials WHERE status = 'approved'");

    let totalPayments = 0;
    let totalRevenue = 0;
    try {
      const paymentRows = await query("SELECT amount FROM noolbytes_payments WHERE status = 'PAID'");
      if (Array.isArray(paymentRows)) {
        totalPayments = paymentRows.length;
        totalRevenue = paymentRows.reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
      }
    } catch (e) {}

    return NextResponse.json({
      totalStudents: Number(userCount?.total) || 0,
      totalCourses: Number(courseCount?.total) || 0,
      totalBatches: Number(batchCount?.total) || 0,
      totalEnrollments: Number(enrollmentCount?.total) || 0,
      totalQuizzes: Number(quizCourseCount?.total) || 0,
      totalQuizAttempts: Number(quizAttemptCount?.total) || 0,
      passedStudents: Number(passedCount?.total) || 0,
      failedStudents: Number(failedCount?.total) || 0,
      certificatesIssued: Number(certCount?.total) || 0,
      reviewsReceived: Number(reviewCount?.total) || 0,
      avgReviewRating: avgRating?.avg_rate ? Number(avgRating.avg_rate).toFixed(1) : '5.0',
      totalPayments,
      totalRevenue
    });
  } catch (err) {
    console.error('[API] GET /api/admin/stats error:', err);
    return NextResponse.json({ error: 'Failed to fetch admin stats' }, { status: 500 });
  }
}
