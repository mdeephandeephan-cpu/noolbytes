import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import crypto from 'crypto';
import { hashPassword } from '@/lib/auth';

export async function POST(request) {
  try {
    const { token, newPassword } = await request.json();

    if (!token || !newPassword) {
      return NextResponse.json({ success: false, message: 'Please provide all required fields.' }, { status: 400 });
    }

    // Backend Password Policy Validation
    const lengthValid = newPassword.length >= 8;
    const hasUpper = /[A-Z]/.test(newPassword);
    const hasLower = /[a-z]/.test(newPassword);
    const hasNumber = /[0-9]/.test(newPassword);
    const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(newPassword);

    if (!lengthValid || !hasUpper || !hasLower || !hasNumber || !hasSpecial) {
      return NextResponse.json({
        success: false,
        message: 'Password does not meet security policy requirements. Must be at least 8 characters with upper, lower, number, and special character.'
      }, { status: 400 });
    }

    const tokenHash = crypto.createHash('sha256').update(token.trim()).digest('hex');
    console.log(`[RESET] Verifying reset submission for token hash: ${tokenHash}`);

    // Verify token validity in MySQL (stored as UTC timestamp)
    const rows = await query(
      `SELECT * FROM noolbytes_password_resets WHERE token_hash = ? AND used = 'UNUSED' AND expires_at > UTC_TIMESTAMP() LIMIT 1`,
      [tokenHash]
    );

    if (!rows || rows.length === 0) {
      console.warn(`[RESET] Invalid or expired token hash submission: ${tokenHash}`);
      return NextResponse.json({
        success: false,
        message: 'This password reset link is invalid or has expired.'
      }, { status: 400 });
    }

    const resetRecord = rows[0];
    const cleanEmail = resetRecord.email.toLowerCase();
    const hashedPassword = hashPassword(newPassword.trim());

    // Update user password in MySQL noolbytes_users table
    await query('UPDATE noolbytes_users SET password = ? WHERE LOWER(email) = ?', [hashedPassword, cleanEmail]);
    console.log(`[RESET] Password updated successfully in database for email: ${cleanEmail}`);

    // Invalidate reset token (mark as USED)
    await query(`UPDATE noolbytes_password_resets SET used = 'USED' WHERE id = ?`, [resetRecord.id]);
    console.log(`[RESET] Reset token ID ${resetRecord.id} marked as USED and invalidated.`);

    return NextResponse.json({
      success: true,
      message: 'Password reset successfully. You can now log in with your new password.'
    });
  } catch (err) {
    console.error('[RESET] Unexpected error in /api/auth/reset-password:', err.message || err);
    return NextResponse.json({ success: false, message: 'Password reset failed. Please try again.' }, { status: 500 });
  }
}
