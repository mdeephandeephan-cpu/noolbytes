import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    const [userCount] = await query("SELECT COUNT(*) AS total FROM users WHERE role = 'student'");
    const [courseCount] = await query("SELECT COUNT(*) AS total FROM courses");
    const [batchCount] = await query("SELECT COUNT(*) AS total FROM batches");
    const [enrollmentCount] = await query("SELECT COUNT(*) AS total FROM enrollments");
    const [quizCourseCount] = await query("SELECT COUNT(DISTINCT course_id) AS total FROM quiz_questions");
    const [quizAttemptCount] = await query("SELECT COUNT(*) AS total FROM user_assessments");
    const [passedCount] = await query("SELECT COUNT(*) AS total FROM user_assessments WHERE score >= (total * 0.7)");
    const [failedCount] = await query("SELECT COUNT(*) AS total FROM user_assessments WHERE score < (total * 0.7)");
    const [certCount] = await query("SELECT COUNT(*) AS total FROM certificates WHERE status = 'ISSUED'");
    const [reviewCount] = await query("SELECT COUNT(*) AS total FROM testimonials");
    const [avgRating] = await query("SELECT AVG(rating) AS avg_rate FROM testimonials WHERE status = 'approved'");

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
      avgReviewRating: avgRating?.avg_rate ? Number(avgRating.avg_rate).toFixed(1) : '5.0'
    });
  } catch (err) {
    console.error('[API] GET /api/admin/stats error:', err);
    return NextResponse.json({ error: 'Failed to fetch admin stats' }, { status: 500 });
  }
}
