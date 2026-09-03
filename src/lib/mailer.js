import nodemailer from 'nodemailer';

/**
 * Creates and returns a Nodemailer SMTP transporter using environment variables.
 */
function createTransporter() {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT) || 465;
  const user = process.env.SMTP_USER || 'noolbytes.in@gmail.com';
  // Strip any whitespace from app passwords (e.g. "wjoa eteb ppxh uwig" -> "wjoaetebppxhuwig")
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  const secure = process.env.SMTP_SECURE !== undefined ? process.env.SMTP_SECURE === 'true' : port === 465;

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass
    },
    tls: {
      rejectUnauthorized: false
    }
  });
}

/**
 * Sends a transactional email securely via verified SMTP.
 * Never leaks token to third-party endpoints or public logs.
 */
export async function sendSmtpEmail({ to, subject, text, html }) {
  const user = process.env.SMTP_USER || 'noolbytes.in@gmail.com';
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  const from = process.env.SMTP_FROM || `"NOOLBYTES Platform" <${user}>`;

  if (!pass) {
    console.error('[SMTP ERROR] SMTP_PASS is missing in environment variables. Email cannot be sent.');
    return { success: false, error: 'SMTP configuration is incomplete on server.' };
  }

  try {
    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from,
      to,
      subject,
      text,
      html: html || text.replace(/\n/g, '<br>')
    });

    console.log(`[SMTP SUCCESS] Email sent to ${to}. Message ID: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (smtpErr) {
    console.error(`[SMTP ERROR] Failed to send email to ${to}:`, smtpErr.message || smtpErr);
    return { success: false, error: smtpErr.message || 'SMTP transmission failure.' };
  }
}
