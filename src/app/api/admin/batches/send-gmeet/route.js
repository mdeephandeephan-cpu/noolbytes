import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { sendSmtpEmail } from '@/lib/mailer';
import { requireAdmin, escapeHtml, sanitizeHttpUrl } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();
    const { batchId, customSubject, customMessage } = body || {};

    if (!batchId) {
      return NextResponse.json({ success: false, message: 'Please provide a valid Batch ID.' }, { status: 400 });
    }

    // 1. Fetch batch information
    const batches = await query('SELECT * FROM noolbytes_batches WHERE id = ? LIMIT 1', [batchId]);
    if (!batches || batches.length === 0) {
      return NextResponse.json({ success: false, message: `Batch "${batchId}" not found.` }, { status: 404 });
    }

    const batch = batches[0];
    const gmeetLink = batch.gmeet_link;
    const safeGmeetHref = sanitizeHttpUrl(gmeetLink);
    const safeBatchName = escapeHtml(batch.name);
    const safeCourseTitle = escapeHtml(batch.course_title);
    const safeExpiresAt = escapeHtml(batch.gmeet_expires_at || '');
    const expiresAt = batch.gmeet_expires_at;

    if (!gmeetLink || !gmeetLink.trim()) {
      return NextResponse.json({
        success: false,
        message: 'No Google Meet link has been set for this batch. Please add a GMeet link first.'
      }, { status: 400 });
    }

    // 2. Fetch all students assigned to this batch
    const students = await query('SELECT * FROM noolbytes_batch_students WHERE batch_id = ?', [batchId]);

    if (!students || students.length === 0) {
      return NextResponse.json({
        success: false,
        message: `No students are currently enrolled in batch "${batch.name}" (${batchId}). Please add students to the batch before sending invitations.`
      }, { status: 400 });
    }

    // 3. Format Expiry Info
    let expiryNotice = '';
    if (expiresAt) {
      expiryNotice = `\n⏰ Meeting Link Valid Until: ${expiresAt}\n`;
    }

    const subject = customSubject || `NOOLBYTES — Live Class Google Meet Link: ${batch.name} (${batch.course_title})`;

    let sentCount = 0;
    const errors = [];

    // 4. Send email to each student in batch
    for (const student of students) {
      const studentEmail = student.student_email;
      const studentName = student.student_name || 'Student';
      const safeStudentName = escapeHtml(studentName);
      const safeCustomMsgHtml = customMessage ? escapeHtml(customMessage).replace(/\n/g, '<br>') : '';

      const textBody = `Hello ${studentName},\n\nYou have an upcoming Live Masterclass session for your batch:\n\nBatch: ${batch.name} (${batch.id})\nCourse Track: ${batch.course_title}\nInstructor: M. DEEPHAN\n\n🔗 Google Meet Join Link:\n${safeGmeetHref}\n${expiryNotice}\n${customMessage ? `Note from Instructor:\n${customMessage}\n\n` : ''}Please make sure to join 5 minutes before the session starts.\n\nBest regards,\nNOOLBYTES Education Team`;

      const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff;">
          <div style="text-align: center; margin-bottom: 20px;">
            <span style="background-color: #ffedd5; color: #c2410c; padding: 4px 12px; border-radius: 9999px; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">
              Live Class Invitation
            </span>
            <h2 style="color: #0f172a; margin-top: 10px; font-size: 22px; font-weight: 800;">
              ${safeBatchName}
            </h2>
            <p style="color: #ea580c; font-size: 14px; font-weight: bold; margin: 0;">
              Course: ${safeCourseTitle}
            </p>
          </div>

          <p style="color: #334155; font-size: 14px; line-height: 1.6;">
            Hello <strong>${safeStudentName}</strong>,
          </p>
          <p style="color: #334155; font-size: 14px; line-height: 1.6;">
            Here is your official Google Meet joining link for your upcoming live class session with lead instructor <strong>M. DEEPHAN</strong>.
          </p>

          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin: 20px 0; text-align: center;">
            <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">
              Google Meet Link
            </div>
            <a href="${escapeHtml(safeGmeetHref)}" target="_blank" style="background-color: #ea580c; color: #ffffff; padding: 14px 28px; text-decoration: none; font-weight: bold; font-size: 14px; border-radius: 12px; display: inline-block; margin-bottom: 8px;">
              🎥 Join Google Meet Class
            </a>
            <p style="color: #0284c7; font-size: 12px; word-break: break-all; margin: 8px 0 0 0;">
              ${escapeHtml(safeGmeetHref)}
            </p>

            ${expiresAt ? `
              <div style="margin-top: 12px; padding-top: 10px; border-top: 1px dashed #cbd5e1; font-size: 12px; color: #b45309; font-weight: bold;">
                ⏰ Access Expiry: ${safeExpiresAt}
              </div>
            ` : ''}
          </div>

          ${safeCustomMsgHtml ? `
            <div style="background-color: #fffbeb; border: 1px solid #fef3c7; border-radius: 10px; padding: 12px; margin: 16px 0; font-size: 13px; color: #92400e;">
              <strong>Special Instructions:</strong><br>${safeCustomMsgHtml}
            </div>
          ` : ''}

          <p style="color: #64748b; font-size: 12px; line-height: 1.5;">
            • Please ensure you have a stable internet connection and quiet environment.<br>
            • Join 5 minutes before scheduled start time.<br>
            • If you have any technical difficulties, reach out to your instructor or support team.
          </p>

          <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #f1f5f9; text-align: center; color: #94a3b8; font-size: 11px;">
            NOOLBYTES Practical Technology Education Platform • Batch ID: ${batch.id}
          </div>
        </div>
      `;

      try {
        const res = await sendSmtpEmail({
          to: studentEmail,
          subject,
          text: textBody,
          html: htmlBody
        });

        if (res.success) {
          sentCount++;
        } else {
          errors.push({ email: studentEmail, error: res.error });
        }
      } catch (err) {
        errors.push({ email: studentEmail, error: err.message });
      }
    }

    return NextResponse.json({
      success: true,
      sentCount,
      totalStudents: students.length,
      errors: errors.length > 0 ? errors : undefined,
      message: `Google Meet link sent via email to ${sentCount} out of ${students.length} student(s) in batch "${batch.name}"!`
    });

  } catch (err) {
    console.error('[API] /api/admin/batches/send-gmeet error:', err);
    return NextResponse.json({
      success: false,
      message: 'Failed to send batch Google Meet invitations. ' + (err.message || '')
    }, { status: 500 });
  }
}
