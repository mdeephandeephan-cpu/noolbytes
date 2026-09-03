import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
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
      totalStudents: userCount[0]?.total || 0,
      totalCourses: courseCount[0]?.total || 0,
      totalBatches: batchCount[0]?.total || 0,
      totalEnrollments: enrollmentCount[0]?.total || 0,
      totalQuizzes: quizCourseCount[0]?.total || 0,
      totalQuizAttempts: quizAttemptCount[0]?.total || 0,
      passedStudents: passedCount[0]?.total || 0,
      failedStudents: failedCount[0]?.total || 0,
      certificatesIssued: certCount[0]?.total || 0,
      reviewsReceived: reviewCount[0]?.total || 0,
      avgReviewRating: avgRating[0]?.avg_rate ? Number(avgRating[0].avg_rate).toFixed(1) : '5.0'
    });
  } catch (err) {
    console.error('[API] GET /api/admin/stats error:', err);
    return NextResponse.json({ error: 'Failed to fetch admin stats' }, { status: 500 });
  }
}
