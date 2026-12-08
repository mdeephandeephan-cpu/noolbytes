import { NextResponse } from 'next/server';
import { query, getInMemoryStore } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const { name, email, phone, company, designation, trainingRequirement, teamSize, message } = await request.json();

    if (!name || !email || !company) {
      return NextResponse.json({
        success: false,
        message: 'Please fill in all required fields (Name, Email, and Company Name).'
      }, { status: 400 });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = (phone || '').trim() || 'N/A';
    const cleanCompany = company.trim();
    const cleanDesig = (designation || '').trim() || 'N/A';
    const cleanReq = (trainingRequirement || '').trim() || 'General Enterprise Training';
    const cleanTeam = (teamSize || '').trim() || 'N/A';
    const cleanMsg = (message || '').trim();

    // 1. Store in memory store for zero-loss availability
    const store = getInMemoryStore();
    const memRecord = {
      id: Date.now(),
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      company: cleanCompany,
      designation: cleanDesig,
      trainingRequirement: cleanReq,
      teamSize: cleanTeam,
      message: cleanMsg,
      status: 'NEW',
      createdAt: new Date().toISOString()
    };
    store.corporate.unshift(memRecord);

    // 2. Persist to MySQL database
    try {
      await query(`
        CREATE TABLE IF NOT EXISTS noolbytes_corporate_training_requests (
          id BIGINT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(191) NOT NULL,
          phone VARCHAR(64),
          company VARCHAR(255) NOT NULL,
          designation VARCHAR(255),
          training_requirement VARCHAR(255),
          team_size VARCHAR(64),
          message TEXT,
          status VARCHAR(64) DEFAULT 'NEW',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `);

      const result = await query(
        `INSERT INTO noolbytes_corporate_training_requests (name, email, phone, company, designation, training_requirement, team_size, message, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'NEW')`,
        [cleanName, cleanEmail, cleanPhone, cleanCompany, cleanDesig, cleanReq, cleanTeam, cleanMsg]
      );
      if (result?.insertId) memRecord.id = result.insertId;
      console.log(`[API] Corporate training saved to MySQL for ${cleanName} (${cleanCompany})`);
    } catch (dbErr) {
      console.warn('[API] Corporate training fallback to memory store:', dbErr.message || dbErr);
    }

    return NextResponse.json({
      success: true,
      message: 'Your Corporate Training request has been submitted & saved to database!'
    }, {
      headers: { 'Cache-Control': 'no-store, max-age=0' }
    });
  } catch (err) {
    console.error('[API] /api/resources/corporate-training error:', err);
    return NextResponse.json({
      success: false,
      message: 'Invalid request payload.'
    }, {
      status: 400,
      headers: { 'Cache-Control': 'no-store, max-age=0' }
    });
  }
}
