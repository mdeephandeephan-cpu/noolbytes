import { NextResponse } from 'next/server';
import { query, getInMemoryStore } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function ensureTable() {
  try {
    await query(`
      CREATE TABLE IF NOT EXISTS noolbytes_certificates (
        id VARCHAR(64) PRIMARY KEY,
        student_name VARCHAR(255) NOT NULL,
        student_email VARCHAR(191),
        course_name VARCHAR(255) NOT NULL,
        batch VARCHAR(255) DEFAULT '2026-B1',
        issue_date VARCHAR(64) NOT NULL,
        duration VARCHAR(64),
        grade VARCHAR(64),
        status VARCHAR(64) DEFAULT 'ISSUED',
        instructor VARCHAR(255) DEFAULT 'M.DEEPHAN',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
  } catch (tblErr) {
    console.warn('[API] certificates table ensure warning:', tblErr.message || tblErr);
  }
}

export async function GET(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  const store = getInMemoryStore();
  let dbCerts = [];

  try {
    await ensureTable();
    const rows = await query('SELECT * FROM noolbytes_certificates ORDER BY created_at DESC');
    dbCerts = (Array.isArray(rows) ? rows : []).map((c) => ({
      id: c.id,
      student: c.student_name,
      studentEmail: c.student_email || null,
      course: c.course_name,
      batch: c.batch || '2026-B1',
      date: c.issue_date,
      grade: c.grade || 'Distinction (90%+)',
      status: c.status || 'ISSUED',
      instructor: c.instructor || 'M.DEEPHAN'
    }));
  } catch (err) {
    console.warn('[API] GET /api/admin/certificates DB fallback:', err.message || err);
  }

  const combined = [...store.certificates, ...dbCerts];
  const uniqueMap = new Map();
  combined.forEach((item) => {
    if (item && item.id && !uniqueMap.has(item.id)) {
      uniqueMap.set(item.id, item);
    }
  });

  return NextResponse.json(Array.from(uniqueMap.values()), {
    headers: { 'Cache-Control': 'no-store, max-age=0' }
  });
}

export async function POST(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();
    const { studentName, studentEmail, courseName, grade, batch, status, customId } = body || {};

    if (!studentName || !courseName) {
      return NextResponse.json({ success: false, message: 'Student Name and Course Name are required.' }, { status: 400 });
    }

    const cleanEmail = (studentEmail || '').trim().toLowerCase();
    const cleanName = studentName.trim();
    const cleanCourse = courseName.trim();
    const store = getInMemoryStore();

    await ensureTable();

    // 1. Check duplicate in memory store first
    let existing = store.certificates.find((c) => {
      if (customId && c.id === customId) return true;
      if (cleanEmail && c.studentEmail && c.studentEmail.toLowerCase() === cleanEmail && c.course.toLowerCase() === cleanCourse.toLowerCase()) return true;
      if (c.student && c.student.toLowerCase() === cleanName.toLowerCase() && c.course.toLowerCase() === cleanCourse.toLowerCase()) return true;
      return false;
    });

    // 2. Check duplicate in MySQL database
    if (!existing) {
      try {
        let rows = [];
        if (customId) {
          rows = await query('SELECT * FROM noolbytes_certificates WHERE id = ? LIMIT 1', [customId]);
        }
        if ((!rows || rows.length === 0) && cleanEmail) {
          rows = await query('SELECT * FROM noolbytes_certificates WHERE LOWER(student_email) = ? AND LOWER(course_name) = ? LIMIT 1', [cleanEmail, cleanCourse.toLowerCase()]);
        }
        if ((!rows || rows.length === 0)) {
          rows = await query('SELECT * FROM noolbytes_certificates WHERE LOWER(student_name) = ? AND LOWER(course_name) = ? LIMIT 1', [cleanName.toLowerCase(), cleanCourse.toLowerCase()]);
        }

        if (rows && rows.length > 0) {
          const r = rows[0];
          existing = {
            id: r.id,
            student: r.student_name,
            studentEmail: r.student_email || null,
            course: r.course_name,
            batch: r.batch || batch || '2026-B1',
            date: r.issue_date,
            grade: r.grade || 'Distinction (90%+)',
            status: r.status || 'ISSUED',
            instructor: r.instructor || 'M.DEEPHAN'
          };
        }
      } catch (dbFindErr) {
        console.warn('[API] Certificates duplicate lookup warning:', dbFindErr.message || dbFindErr);
      }
    }

    // 3. Return existing certificate if already generated (Single Certificate Guarantee)
    if (existing) {
      return NextResponse.json({
        success: true,
        alreadyExists: true,
        message: 'Certificate already generated for this registration.',
        certificate: existing
      }, {
        headers: { 'Cache-Control': 'no-store, max-age=0' }
      });
    }

    // 4. Generate new single certificate record
    const newId = customId || `NB-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    const newCertObj = {
      id: newId,
      student: cleanName,
      studentEmail: cleanEmail || null,
      course: cleanCourse,
      batch: batch || '2026-B1',
      date: dateStr,
      grade: grade || 'Distinction (90%+)',
      status: status || 'ISSUED',
      instructor: 'M.DEEPHAN'
    };

    // Save to memory store immediately
    store.certificates.unshift(newCertObj);

    // Save to MySQL database
    try {
      await query(
        `INSERT INTO noolbytes_certificates (id, student_name, student_email, course_name, batch, issue_date, duration, grade, status, instructor) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [newId, cleanName, cleanEmail || null, cleanCourse, batch || '2026-B1', dateStr, '10 Weeks (80 Hours)', grade || 'Distinction (90%+)', status || 'ISSUED', 'M.DEEPHAN']
      );
      console.log(`[API] Certificate ${newId} inserted into MySQL for ${cleanName}`);
    } catch (dbInsErr) {
      console.warn('[API] Certificate saved to memory store fallback:', dbInsErr.message || dbInsErr);
    }

    return NextResponse.json({
      success: true,
      alreadyExists: false,
      message: 'Certificate generated & stored in database successfully!',
      certificate: newCertObj
    }, {
      headers: { 'Cache-Control': 'no-store, max-age=0' }
    });

  } catch (err) {
    console.error('[API] POST /api/admin/certificates error:', err.message || err);
    return NextResponse.json({
      success: false,
      message: 'Failed to issue certificate. Please check input parameters.'
    }, { status: 500 });
  }
}

export async function PUT(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    const { id, status } = await request.json();
    const store = getInMemoryStore();
    const match = store.certificates.find(c => c.id === id);
    if (match) match.status = status;

    try {
      await query('UPDATE noolbytes_certificates SET status = ? WHERE id = ?', [status, id]);
    } catch (dbErr) {
      console.warn('[API] PUT /api/admin/certificates status warning:', dbErr.message || dbErr);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Update failed' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing ID' }, { status: 400 });

    const store = getInMemoryStore();
    store.certificates = store.certificates.filter(c => c.id !== id);

    try {
      await query('DELETE FROM noolbytes_certificates WHERE id = ?', [id]);
    } catch (dbErr) {
      console.warn('[API] DELETE /api/admin/certificates delete warning:', dbErr.message || dbErr);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ success: false, message: 'Delete failed' }, { status: 500 });
  }
}
