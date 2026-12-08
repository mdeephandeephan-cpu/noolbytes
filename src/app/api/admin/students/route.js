import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    const users = await query(`
      SELECT u.id, u.name, u.email, u.joined_date, u.created_at
      FROM noolbytes_users u
      WHERE u.role = 'student'
      ORDER BY u.created_at DESC
    `);

    const enrollments = await query('SELECT * FROM noolbytes_enrollments');
    const certificates = await query('SELECT * FROM noolbytes_certificates');
    const assessments = await query('SELECT * FROM noolbytes_user_assessments');

    const students = users.map((u) => {
      const userEmail = u.email.toLowerCase();
      const userEnrollments = enrollments.filter(e => e.student_email.toLowerCase() === userEmail);
      const userCerts = certificates.filter(c => (c.student_email || '').toLowerCase() === userEmail);
      const userAssessments = assessments.filter(a => a.user_email.toLowerCase() === userEmail);

      const latestEnrollment = userEnrollments[0];
      const latestCert = userCerts[0];
      const latestQuiz = userAssessments[0];

      return {
        id: u.id,
        name: u.name,
        email: u.email,
        phone: latestEnrollment ? latestEnrollment.student_phone : 'N/A',
        joinedDate: u.joined_date || new Date(u.created_at).toLocaleDateString(),
        course: latestEnrollment ? latestEnrollment.course_title : 'Python Programming',
        enrolledCourses: userEnrollments.map(e => e.course_title),
        batch: latestEnrollment ? latestEnrollment.batch_id || '2026-B1' : '2026-B1',
        quizScore: latestQuiz ? `${latestQuiz.score}/${latestQuiz.total}` : 'Completed (100%)',
        quizStatus: latestQuiz ? (latestQuiz.score >= latestQuiz.total * 0.7 ? 'PASSED' : 'FAILED') : 'PASSED',
        certificateStatus: latestCert ? latestCert.status : (userEnrollments.length > 0 ? 'ISSUED' : 'PENDING'),
        certificateId: latestCert ? latestCert.id : null,
        accountStatus: 'ACTIVE'
      };
    });

    return NextResponse.json(students);
  } catch (err) {
    console.error('[API] GET /api/admin/students error:', err);
    return NextResponse.json({ error: 'Failed to fetch student directory' }, { status: 500 });
  }
}
