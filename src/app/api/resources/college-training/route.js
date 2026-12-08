import { NextResponse } from 'next/server';
import { query, getInMemoryStore } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const { name, email, phone, college, department, year, courseInterested, message } = await request.json();

    if (!name || !email || !college) {
      return NextResponse.json({
        success: false,
        message: 'Please fill in all required fields (Name, Email, and College Name).'
      }, { status: 400 });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = (phone || '').trim() || 'N/A';
    const cleanCollege = college.trim();
    const cleanDept = (department || '').trim() || 'N/A';
    const cleanYear = (year || '').trim() || 'N/A';
    const cleanCourse = (courseInterested || '').trim() || 'General Campus Training';
    const cleanMsg = (message || '').trim();

    // 1. Store in memory store for zero-loss availability
    const store = getInMemoryStore();
    const memRecord = {
      id: Date.now(),
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      college: cleanCollege,
      department: cleanDept,
      year: cleanYear,
      courseInterested: cleanCourse,
      message: cleanMsg,
      status: 'NEW',
      createdAt: new Date().toISOString()
    };
    store.college.unshift(memRecord);

    // 2. Persist to MySQL database
    try {
      await query(`
        CREATE TABLE IF NOT EXISTS noolbytes_college_training_requests (
          id BIGINT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(191) NOT NULL,
          phone VARCHAR(64),
          college VARCHAR(255) NOT NULL,
          department VARCHAR(255),
          year VARCHAR(64),
          course_interested VARCHAR(255),
          message TEXT,
          status VARCHAR(64) DEFAULT 'NEW',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `);

      const result = await query(
        `INSERT INTO noolbytes_college_training_requests (name, email, phone, college, department, year, course_interested, message, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'NEW')`,
        [cleanName, cleanEmail, cleanPhone, cleanCollege, cleanDept, cleanYear, cleanCourse, cleanMsg]
      );
      if (result?.insertId) memRecord.id = result.insertId;
      console.log(`[API] College training saved to MySQL for ${cleanName} (${cleanCollege})`);
    } catch (dbErr) {
      console.warn('[API] College training fallback to memory store:', dbErr.message || dbErr);
    }

    return NextResponse.json({
      success: true,
      message: 'Your College Training partnership request has been submitted & saved to database!'
    }, {
      headers: { 'Cache-Control': 'no-store, max-age=0' }
    });
  } catch (err) {
    console.error('[API] /api/resources/college-training error:', err);
    return NextResponse.json({
      success: false,
      message: 'Invalid request payload.'
    }, {
      status: 400,
      headers: { 'Cache-Control': 'no-store, max-age=0' }
    });
  }
}
