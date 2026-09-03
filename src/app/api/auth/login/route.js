import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password } = body || {};

    if (!email || !password) {
      return NextResponse.json({ success: false, message: 'Please enter your email address and password.' }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    // 1. Check MySQL users table
    let rows = [];
    try {
      rows = await query('SELECT * FROM users WHERE LOWER(email) = ? LIMIT 1', [cleanEmail]);
    } catch (dbErr) {
      console.error('[API] /api/auth/login DB lookup error:', dbErr);
    }

    if (rows && rows.length > 0) {
      const user = rows[0];

      // Check password
      if (user.password && user.password !== cleanPassword) {
        return NextResponse.json({ success: false, message: 'Invalid email address or password.' }, { status: 400 });
      }

      // Fetch user's enrolled courses, certificates, assessments with error resilience
      let enrolledCourses = [];
      let certificates = [];
      let assessments = [];

      try {
        const enrollRows = await query('SELECT * FROM enrollments WHERE LOWER(student_email) = ?', [cleanEmail]);
        if (Array.isArray(enrollRows)) {
          enrolledCourses = enrollRows.map((e) => ({
            id: e.course_id,
            title: e.course_title,
            batch: e.batch_id || '2026-B1',
            progress: 80,
            modulesCompleted: 8,
            totalModules: 10,
            assignmentsCompleted: 12,
            totalAssignments: 15,
            projectsCompleted: 2,
            totalProjects: 3,
            instructor: 'M.DEEPHAN',
            nextClass: 'Sunday, 10:00 AM IST — Interactive Masterclass'
          }));
        }
      } catch (e) {
        console.error('[API] /api/auth/login enrollments fetch error:', e);
      }

      try {
        const certRows = await query('SELECT * FROM certificates WHERE LOWER(student_email) = ?', [cleanEmail]);
        if (Array.isArray(certRows)) {
          certificates = certRows.map((c) => ({
            id: c.id,
            title: `${c.course_name} Credential`,
            issueDate: c.issue_date,
            grade: c.grade,
            batch: c.batch || '2026-B1',
            instructor: c.instructor,
            status: c.status
          }));
        }
      } catch (e) {
        console.error('[API] /api/auth/login certificates fetch error:', e);
      }

      try {
        const assessRows = await query('SELECT * FROM user_assessments WHERE LOWER(user_email) = ?', [cleanEmail]);
        if (Array.isArray(assessRows)) {
          assessments = assessRows.map((a) => ({
            track: a.track,
            score: a.score,
            total: a.total,
            discount: a.discount,
            basePrice: a.base_price,
            finalPrice: a.final_price
          }));
        }
      } catch (e) {
        console.error('[API] /api/auth/login assessments fetch error:', e);
      }

      return NextResponse.json({
        success: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role || 'student',
          joinedDate: user.joined_date || 'January 2026',
          enrolledCourses,
          certificates,
          assessments
        }
      });
    }

    // 2. Auto-create new student account if not in MySQL yet
    if (cleanEmail.includes('@') && cleanPassword.length >= 1) {
      const parts = cleanEmail.split('@')[0];
      const formatName = parts.charAt(0).toUpperCase() + parts.slice(1).replace(/[\._-]/g, ' ');
      const newId = `std_${Date.now()}`;
      const joinedDate = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

      try {
        await query(
          `INSERT INTO users (id, name, email, password, role, joined_date) VALUES (?, ?, ?, ?, ?, ?)`,
          [newId, formatName, cleanEmail, cleanPassword, 'student', joinedDate]
        );
      } catch (insertErr) {
        console.error('[API] /api/auth/login insert new user error:', insertErr);
      }

      return NextResponse.json({
        success: true,
        user: {
          id: newId,
          name: formatName,
          email: cleanEmail,
          role: 'student',
          joinedDate,
          enrolledCourses: [],
          certificates: [],
          assessments: []
        }
      });
    }

    return NextResponse.json({ success: false, message: 'Invalid email address or password.' }, { status: 400 });
  } catch (err) {
    console.error('[API] /api/auth/login error:', err);
    return NextResponse.json({ success: false, message: 'Invalid email address or password.' }, { status: 400 });
  }
}
