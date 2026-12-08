import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import crypto from 'crypto';

export async function POST(request) {
  try {
    const { token } = await request.json();

    if (!token || typeof token !== 'string') {
      return NextResponse.json({ valid: false, message: 'This password reset link is invalid or has expired.' }, { status: 400 });
    }

    const tokenHash = crypto.createHash('sha256').update(token.trim()).digest('hex');

    const rows = await query(
      `SELECT * FROM noolbytes_password_resets WHERE token_hash = ? AND used = 'UNUSED' AND expires_at > UTC_TIMESTAMP() LIMIT 1`,
      [tokenHash]
    );

    if (rows && rows.length > 0) {
      return NextResponse.json({ valid: true, email: rows[0].email });
    }

    return NextResponse.json({ valid: false, message: 'This password reset link is invalid or has expired.' }, { status: 400 });
  } catch (err) {
    console.error('[API] /api/auth/verify-reset-token error:', err);
    return NextResponse.json({ valid: false, message: 'Verification failed' }, { status: 500 });
  }
}
