import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import crypto from 'crypto';
import { sendSmtpEmail } from '@/lib/mailer';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const body = await request.json();
    const { email } = body || {};

    if (!email || !email.trim()) {
      return NextResponse.json({
        success: false,
        message: 'Please enter your registered student email address.'
      }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();

    // 0. Ensure noolbytes_password_resets table exists in MySQL database
    try {
      await query(`
        CREATE TABLE IF NOT EXISTS noolbytes_password_resets (
          id BIGINT AUTO_INCREMENT PRIMARY KEY,
          user_id VARCHAR(64) NOT NULL,
          email VARCHAR(191) NOT NULL,
          token_hash VARCHAR(255) NOT NULL,
          expires_at DATETIME NOT NULL,
          used ENUM('UNUSED', 'USED') DEFAULT 'UNUSED',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `);
    } catch (tblErr) {
      console.warn('[RESET] Table check warning:', tblErr.message || tblErr);
    }

    // 1. Verify student account in MySQL noolbytes_users table
    let users = [];
    try {
      users = await query('SELECT * FROM noolbytes_users WHERE LOWER(email) = ? LIMIT 1', [cleanEmail]);
    } catch (dbErr) {
      console.warn('[RESET] DB lookup error:', dbErr.message || dbErr);
    }

    const user = (users && users.length > 0) ? users[0] : null;

    // Security Defense: If user does not exist, return generic success message
    // to prevent email enumeration and never auto-create fake accounts.
    if (!user) {
      console.log(`[RESET] Password reset requested for non-existent email: ${cleanEmail} (generic response returned)`);
      return NextResponse.json({
        success: true,
        message: 'If an account exists with this email address, a password reset link has been sent.'
      }, {
        headers: { 'Cache-Control': 'no-store, max-age=0' }
      });
    }

    // 2. Generate cryptographically secure token & hash
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    // Token Expiry: 30 minutes from now
    const expiryDate = new Date(Date.now() + 30 * 60 * 1000);
    const mysqlExpiry = expiryDate.toISOString().slice(0, 19).replace('T', ' ');

    // Invalidate existing unused tokens & save new token hash to MySQL
    try {
      await query(`UPDATE noolbytes_password_resets SET used = 'USED' WHERE LOWER(email) = ? AND used = 'UNUSED'`, [cleanEmail]);
      await query(
        `INSERT INTO noolbytes_password_resets (user_id, email, token_hash, expires_at, used) VALUES (?, ?, ?, ?, 'UNUSED')`,
        [user.id, cleanEmail, tokenHash, mysqlExpiry]
      );
    } catch (saveErr) {
      console.error('[RESET] Token save error:', saveErr.message || saveErr);
      return NextResponse.json({
        success: false,
        message: 'Failed to process password reset request. Please try again later.'
      }, { status: 500 });
    }

    // 3. Construct reset URL using application's actual base URL
    const host = request.headers.get('host') || 'localhost:3000';
    const protocol = request.headers.get('x-forwarded-proto') || (host.includes('localhost') ? 'http' : 'https');
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || `${protocol}://${host}`;
    const resetUrl = `${baseUrl}/reset-password?token=${rawToken}`;

    const textBody = `Hello ${user.name || 'Student'},\n\nWe received a request to reset the password for your NOOLBYTES student account.\n\nPlease click the link below to set a new password:\n\n${resetUrl}\n\nThis link is valid for 30 minutes and can only be used once.\nIf you did not request a password reset, please ignore this email and your account will remain secure.\n\nBest regards,\nNOOLBYTES Education Team`;

    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 28px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff;">
        <h2 style="color: #ea580c; margin-top: 0; font-size: 22px;">NOOLBYTES — Password Reset Request</h2>
        <p style="color: #334155; font-size: 14px; line-height: 1.6;">Hello <strong>${user.name || 'Student'}</strong>,</p>
        <p style="color: #334155; font-size: 14px; line-height: 1.6;">We received a request to reset the password for your NOOLBYTES account.</p>
        <div style="margin: 28px 0; text-align: center;">
          <a href="${resetUrl}" style="background-color: #ea580c; color: #ffffff; padding: 14px 32px; text-decoration: none; font-weight: bold; font-size: 14px; border-radius: 12px; display: inline-block;">
            Reset Password Now
          </a>
        </div>
        <p style="color: #64748b; font-size: 12px; line-height: 1.5;">Or copy and paste this link into your browser:</p>
        <p style="color: #0284c7; font-size: 12px; word-break: break-all; background-color: #f8fafc; padding: 10px; border-radius: 8px;">${resetUrl}</p>
        <p style="color: #94a3b8; font-size: 11px; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 14px;">
          This link is valid for 30 minutes and can only be used once. If you did not request this email, please ignore it and your account will remain secure.
        </p>
      </div>
    `;

    // 4. Dispatch reset email securely via verified SMTP
    const mailRes = await sendSmtpEmail({
      to: cleanEmail,
      subject: 'NOOLBYTES — Secure Password Reset Link',
      text: textBody,
      html: htmlBody
    });

    if (!mailRes.success) {
      console.error('[RESET ERROR] Mail dispatch failed:', mailRes.error);
      return NextResponse.json({
        success: false,
        message: 'Unable to send password reset email at this moment. Please try again later.'
      }, { status: 500 });
    }

    // 5. Return clean response WITHOUT token or resetUrl (CRITICAL SECURITY FIX)
    return NextResponse.json({
      success: true,
      message: 'If an account exists with this email address, a password reset link has been sent to your inbox.'
    }, {
      headers: { 'Cache-Control': 'no-store, max-age=0' }
    });

  } catch (err) {
    console.error('[RESET] Unexpected error in /api/auth/forgot-password:', err.message || err);
    return NextResponse.json({
      success: false,
      message: 'Failed to process password reset request. Please try again later.'
    }, { status: 500 });
  }
}
