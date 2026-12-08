import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import crypto from 'crypto';
import { hashPassword } from '@/lib/auth';

export async function POST(request) {
  try {
    const { studentName, studentEmail, studentPhone, courseId, courseTitle, batchId, discountApplied, finalPrice } = await request.json();

    if (!studentEmail || !courseTitle) {
      return NextResponse.json(
        { success: false, message: 'Student email and course title are required.' },
        { status: 400 }
      );
    }

    const cleanEmail = studentEmail.trim().toLowerCase();
    const cleanName = (studentName || '').trim() || cleanEmail.split('@')[0];
    const resolvedCourseId = courseId || courseTitle.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const selectedBatch = batchId || '2026-B1';

    // Avoid duplicate enrollment for the same student and course
    const existingEnroll = await query(
      `SELECT id FROM noolbytes_enrollments WHERE LOWER(student_email) = ? AND (course_id = ? OR LOWER(course_title) = ?) LIMIT 1`,
      [cleanEmail, resolvedCourseId, courseTitle.trim().toLowerCase()]
    );

    if (existingEnroll && existingEnroll.length > 0) {
      return NextResponse.json({
        success: true,
        alreadyEnrolled: true,
        id: existingEnroll[0].id,
        message: 'Student is already enrolled in this course.'
      });
    }

    const enrollResult = await query(
      `INSERT INTO noolbytes_enrollments (student_name, student_email, student_phone, course_id, course_title, batch_id, discount_applied, final_price, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [cleanName, cleanEmail, studentPhone || null, resolvedCourseId, courseTitle.trim(), selectedBatch, discountApplied || 'None', finalPrice || 'Base Fee', 'ENROLLED']
    );

    // Ensure student user record exists in noolbytes_users table (with random hashed password if created here)
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const existingUser = await query('SELECT id FROM noolbytes_users WHERE LOWER(email) = ? LIMIT 1', [cleanEmail]);
    if (!existingUser || existingUser.length === 0) {
      const newUserId = `std_${Date.now()}`;
      const randomPassHash = hashPassword(crypto.randomBytes(16).toString('hex'));
      await query(
        `INSERT INTO noolbytes_users (id, name, email, password, role, phone, joined_date) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [newUserId, cleanName, cleanEmail, randomPassHash, 'student', studentPhone || null, dateStr]
      );
    }

    return NextResponse.json({
      success: true,
      id: enrollResult.insertId,
      message: 'Course enrollment recorded in database!'
    });
  } catch (err) {
    console.error('[API] POST /api/enrollments error:', err);
    return NextResponse.json({ success: false, message: 'Database enrollment processing error' }, { status: 500 });
  }
}
