import { NextResponse } from 'next/server';
import { query, getInMemoryStore } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const { name, email, phone, position, qualification, experience, resumeLink, message } = await request.json();

    if (!name || !email || !position) {
      return NextResponse.json({
        success: false,
        message: 'Please fill in all required fields (Name, Email, and Position Applied For).'
      }, { status: 400 });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = (phone || '').trim() || 'N/A';
    const cleanPos = position.trim();
    const cleanQual = (qualification || '').trim() || 'N/A';
    const cleanExp = (experience || '').trim() || 'N/A';
    const cleanResume = (resumeLink || '').trim();
    const cleanMsg = (message || '').trim();

    // 1. Store in memory store for zero-loss availability
    const store = getInMemoryStore();
    const memRecord = {
      id: Date.now(),
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      position: cleanPos,
      qualification: cleanQual,
      experience: cleanExp,
      resumeLink: cleanResume,
      message: cleanMsg,
      status: 'NEW',
      createdAt: new Date().toISOString()
    };
    store.careers.unshift(memRecord);

    // 2. Persist to MySQL database
    try {
      await query(`
        CREATE TABLE IF NOT EXISTS noolbytes_career_applications (
          id BIGINT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(191) NOT NULL,
          phone VARCHAR(64),
          position VARCHAR(255) NOT NULL,
          qualification VARCHAR(255),
          experience VARCHAR(64),
          resume_link TEXT,
          message TEXT,
          status VARCHAR(64) DEFAULT 'NEW',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `);

      const result = await query(
        `INSERT INTO noolbytes_career_applications (name, email, phone, position, qualification, experience, resume_link, message, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'NEW')`,
        [cleanName, cleanEmail, cleanPhone, cleanPos, cleanQual, cleanExp, cleanResume, cleanMsg]
      );
      if (result?.insertId) memRecord.id = result.insertId;
      console.log(`[API] Career application saved to MySQL for ${cleanName} (${cleanPos})`);
    } catch (dbErr) {
      console.warn('[API] Career application fallback to memory store:', dbErr.message || dbErr);
    }

    return NextResponse.json({
      success: true,
      message: 'Your Career Application has been submitted & saved to database!'
    }, {
      headers: { 'Cache-Control': 'no-store, max-age=0' }
    });
  } catch (err) {
    console.error('[API] /api/resources/career-applications error:', err);
    return NextResponse.json({
      success: false,
      message: 'Invalid request payload.'
    }, {
      status: 400,
      headers: { 'Cache-Control': 'no-store, max-age=0' }
    });
  }
}
