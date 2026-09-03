import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request) {
  try {
    const { studentName, studentEmail, studentPhone, courseId, courseTitle, batchId, discountApplied, finalPrice } = await request.json();

    const selectedBatch = batchId || '2026-B1';

    // 1. Insert enrollment record into MySQL DB
    const enrollResult = await query(
      `INSERT INTO enrollments (student_name, student_email, student_phone, course_id, course_title, batch_id, discount_applied, final_price, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [studentName, studentEmail, studentPhone || null, courseId || 'python-programming', courseTitle, selectedBatch, discountApplied || 'None', finalPrice || 'Base Fee', 'ENROLLED']
    );

    // 2. Automatically generate certificate record in MySQL DB (Visible ONLY inside Admin Dashboard)
    const certId = `NB-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    await query(
      `INSERT INTO certificates (id, student_name, student_email, course_name, batch, issue_date, duration, grade, status, instructor) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [certId, studentName, studentEmail, courseTitle, selectedBatch, dateStr, '10 Weeks (80 Hours)', discountApplied && discountApplied !== 'None' ? `Distinction (${discountApplied})` : 'Distinction', 'ISSUED', 'M.DEEPHAN']
    );

    // 3. Ensure student user record exists in users table
    const existingUser = await query('SELECT * FROM users WHERE email = ?', [studentEmail]);
    if (!existingUser || existingUser.length === 0) {
      const newUserId = `std_${Date.now()}`;
      await query(
        `INSERT INTO users (id, name, email, password, role, phone, joined_date) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [newUserId, studentName, studentEmail, 'student123', 'student', studentPhone || null, dateStr]
      );
    }

    return NextResponse.json({
      success: true,
      id: enrollResult.insertId,
      certificateId: certId,
      message: 'Student registration & certificate record created in database!'
    });
  } catch (err) {
    console.error('[API] POST /api/enrollments error:', err);
    return NextResponse.json({ success: false, message: 'Database enrollment processing error' }, { status: 500 });
  }
}
