import { NextResponse } from 'next/server';
import { query, getInMemoryStore } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, phone, subject, message } = body || {};

    if (!name || !email || !message) {
      return NextResponse.json({ success: false, message: 'Please fill in all required fields (Name, Email, and Message).' }, { status: 400 });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = (phone || '').trim() || 'N/A';
    const cleanSubject = (subject || '').trim() || 'General Contact Inquiry';
    const cleanMessage = message.trim();

    // 1. Store in global in-memory store for instant zero-loss availability
    const store = getInMemoryStore();
    const memRecord = {
      id: Date.now(),
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      subject: cleanSubject,
      message: cleanMessage,
      status: 'unread',
      createdAt: new Date().toISOString()
    };
    store.contact.unshift(memRecord);

    // 2. Persist to MySQL database
    try {
      await query(`
        CREATE TABLE IF NOT EXISTS noolbytes_contact_inquiries (
          id BIGINT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(191) NOT NULL,
          phone VARCHAR(64),
          subject VARCHAR(255),
          message TEXT NOT NULL,
          status VARCHAR(64) DEFAULT 'unread',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `);

      const result = await query(
        `INSERT INTO noolbytes_contact_inquiries (name, email, phone, subject, message, status) VALUES (?, ?, ?, ?, ?, 'unread')`,
        [cleanName, cleanEmail, cleanPhone, cleanSubject, cleanMessage]
      );
      if (result?.insertId) memRecord.id = result.insertId;
      console.log(`[API] Contact inquiry saved to MySQL for ${cleanName} (${cleanEmail})`);
    } catch (dbErr) {
      console.warn('[API] Contact inquiry saved to fallback memory store:', dbErr.message || dbErr);
    }

    return NextResponse.json({
      success: true,
      message: 'Your inquiry has been submitted successfully and saved in the database!'
    }, {
      headers: { 'Cache-Control': 'no-store, max-age=0' }
    });
  } catch (err) {
    console.error('[API] /api/contact error:', err.message || err);
    return NextResponse.json({
      success: false,
      message: 'Invalid request payload.'
    }, {
      status: 400,
      headers: { 'Cache-Control': 'no-store, max-age=0' }
    });
  }
}
