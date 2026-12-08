import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { hashPassword, setSessionCookie } from '@/lib/auth';

export async function POST(request) {
  try {
    const { name, email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Please fill in all required fields.' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = (name || '').trim() || cleanEmail.split('@')[0];
    const cleanPassword = password.trim();

    if (cleanPassword.length < 6) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    // Check if email already exists — never overwrite an existing user's credentials
    const existing = await query('SELECT id FROM noolbytes_users WHERE LOWER(email) = ? LIMIT 1', [cleanEmail]);
    if (existing && existing.length > 0) {
      return NextResponse.json(
        { success: false, message: 'An account with this email already exists. Please sign in or reset your password.' },
        { status: 409 }
      );
    }

    const newId = `std_${Date.now()}`;
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const hashedPassword = hashPassword(cleanPassword);

    await query(
      `INSERT INTO noolbytes_users (id, name, email, password, role, joined_date) VALUES (?, ?, ?, ?, ?, ?)`,
      [newId, cleanName, cleanEmail, hashedPassword, 'student', dateStr]
    );

    const userPayload = {
      id: newId,
      name: cleanName,
      email: cleanEmail,
      role: 'student',
      joinedDate: dateStr,
      enrolledCourses: [],
      certificates: [],
      assessments: []
    };

    const response = NextResponse.json({
      success: true,
      user: userPayload
    });
    return setSessionCookie(response, userPayload);
  } catch (err) {
    console.error('[API] /api/auth/register error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to create student account in database.' },
      { status: 500 }
    );
  }
}
