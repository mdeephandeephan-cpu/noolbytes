import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request) {
  try {
    const { name, email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ success: false, message: 'Please fill in all required fields.' }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = (name || '').trim() || cleanEmail.split('@')[0];
    const cleanPassword = password.trim();

    // Check if email already exists in MySQL users table
    const existing = await query('SELECT * FROM users WHERE LOWER(email) = ? LIMIT 1', [cleanEmail]);

    if (existing && existing.length > 0) {
      const user = existing[0];
      // Update name and password if needed
      await query(
        `UPDATE users SET name = ?, password = ? WHERE id = ?`,
        [cleanName, cleanPassword, user.id]
      );

      const enrollRows = await query('SELECT * FROM enrollments WHERE LOWER(student_email) = ?', [cleanEmail]);
      const certRows = await query('SELECT * FROM certificates WHERE LOWER(student_email) = ?', [cleanEmail]);

      return NextResponse.json({
        success: true,
        user: {
          id: user.id,
          name: cleanName,
          email: cleanEmail,
          role: 'student',
          joinedDate: user.joined_date || 'January 2026',
          enrolledCourses: enrollRows.map(e => ({ id: e.course_id, title: e.course_title, progress: 80 })),
          certificates: certRows.map(c => ({ id: c.id, title: `${c.course_name} Credential`, grade: c.grade })),
          assessments: []
        }
      });
    }

    const newId = `std_${Date.now()}`;
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    // Insert new student into MySQL users table
    await query(
      `INSERT INTO users (id, name, email, password, role, joined_date) VALUES (?, ?, ?, ?, ?, ?)`,
      [newId, cleanName, cleanEmail, cleanPassword, 'student', dateStr]
    );

    return NextResponse.json({
      success: true,
      user: {
        id: newId,
        name: cleanName,
        email: cleanEmail,
        role: 'student',
        joinedDate: dateStr,
        enrolledCourses: [],
        certificates: [],
        assessments: []
      }
    });
  } catch (err) {
    console.error('[API] /api/auth/register error:', err);
    return NextResponse.json({ success: false, message: 'Failed to create student account in database.' }, { status: 500 });
  }
}
