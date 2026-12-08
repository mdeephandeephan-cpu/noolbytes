import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import {
  verifyPassword,
  isHashedPassword,
  hashPassword,
  setSessionCookie
} from '@/lib/auth';

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password, role: requestedRole } = body || {};

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Please enter your email address and password.' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    let rows = [];
    try {
      rows = await query('SELECT * FROM noolbytes_users WHERE LOWER(email) = ? LIMIT 1', [cleanEmail]);
    } catch (dbErr) {
      console.error('[API] /api/auth/login DB lookup error:', dbErr);
      return NextResponse.json(
        { success: false, message: 'Authentication service is temporarily unavailable. Please try again shortly.' },
        { status: 503 }
      );
    }

    if (!rows || rows.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Invalid email address or password.' },
        { status: 401 }
      );
    }

    const user = rows[0];
    const valid = verifyPassword(cleanPassword, user.password);
    if (!valid) {
      return NextResponse.json(
        { success: false, message: 'Invalid email address or password.' },
        { status: 401 }
      );
    }

    const userRole = user.role || 'student';

    // Strict role enforcement when signing into the Admin Console
    if (requestedRole === 'admin' && userRole !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Access denied. Administrator credentials are required.' },
        { status: 403 }
      );
    }

    // Transparently upgrade legacy plaintext password to scrypt hash
    if (!isHashedPassword(user.password)) {
      try {
        const hashed = hashPassword(cleanPassword);
        await query('UPDATE noolbytes_users SET password = ? WHERE id = ?', [hashed, user.id]);
      } catch (upgradeErr) {
        console.warn('[API] /api/auth/login password upgrade warning:', upgradeErr.message || upgradeErr);
      }
    }

    let enrolledCourses = [];
    let certificates = [];
    let assessments = [];

    try {
      const enrollRows = await query('SELECT * FROM noolbytes_enrollments WHERE LOWER(student_email) = ?', [cleanEmail]);
      if (Array.isArray(enrollRows)) {
        enrolledCourses = enrollRows.map((e) => ({
          id: e.course_id,
          title: e.course_title,
          batch: e.batch_id || '2026-B1',
          totalFee: Number(e.total_fee) || 0,
          paidAmount: Number(e.paid_amount) || 0,
          balanceAmount: Number(e.balance_amount) || 0,
          paymentStatus: e.payment_status || 'PAID',
          installmentCount: Number(e.installment_count) || 1
        }));
      }
    } catch (e) {
      console.error('[API] /api/auth/login enrollments fetch error:', e);
    }

    try {
      const certRows = await query('SELECT * FROM noolbytes_certificates WHERE LOWER(student_email) = ?', [cleanEmail]);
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
      const assessRows = await query('SELECT * FROM noolbytes_user_assessments WHERE LOWER(user_email) = ? ORDER BY id DESC', [cleanEmail]);
      if (Array.isArray(assessRows)) {
        assessments = assessRows.map((a) => ({
          track: a.track,
          score: a.score,
          total: a.total,
          discount: a.discount,
          basePrice: a.base_price,
          finalPrice: a.final_price,
          date: a.created_at ? new Date(a.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : null
        }));
      }
    } catch (e) {
      console.error('[API] /api/auth/login assessments fetch error:', e);
    }

    const userPayload = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: userRole,
      joinedDate: user.joined_date || 'January 2026',
      enrolledCourses,
      certificates,
      assessments
    };

    const response = NextResponse.json({
      success: true,
      user: userPayload
    });
    return setSessionCookie(response, userPayload);
  } catch (err) {
    console.error('[API] /api/auth/login error:', err);
    return NextResponse.json(
      { success: false, message: 'Invalid email address or password.' },
      { status: 400 }
    );
  }
}
