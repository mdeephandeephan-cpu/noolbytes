import { NextResponse } from 'next/server';
import { query, ensureTableColumns } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

// Ensure noolbytes_batches and noolbytes_batch_students tables have required columns
async function ensureBatchTables() {
  if (global._noolbytesBatchesSchemaReady) return;
  try {
    await query(`
      CREATE TABLE IF NOT EXISTS noolbytes_batches (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        course_id VARCHAR(64) NOT NULL,
        course_title VARCHAR(255) NOT NULL,
        start_date VARCHAR(64),
        end_date VARCHAR(64),
        status ENUM('UPCOMING', 'ACTIVE', 'COMPLETED') DEFAULT 'ACTIVE',
        gmeet_link VARCHAR(255) NULL,
        gmeet_expires_at VARCHAR(64) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await ensureTableColumns('noolbytes_batches', [
      { name: 'gmeet_link', definition: 'VARCHAR(255) NULL' },
      { name: 'gmeet_expires_at', definition: 'VARCHAR(64) NULL' }
    ]);

    await query(`
      CREATE TABLE IF NOT EXISTS noolbytes_batch_students (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        batch_id VARCHAR(64) NOT NULL,
        student_email VARCHAR(191) NOT NULL,
        student_name VARCHAR(255) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    global._noolbytesBatchesSchemaReady = true;
  } catch (err) {
    console.warn('[BATCH TABLE INIT WARNING]:', err.message || err);
  }
}

export async function GET(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    await ensureBatchTables();
    const batches = await query('SELECT * FROM noolbytes_batches ORDER BY created_at DESC');
    const batchStudents = await query('SELECT * FROM noolbytes_batch_students');

    const result = (batches || []).map((b) => {
      const studentsInBatch = (batchStudents || []).filter(bs => bs.batch_id === b.id);
      return {
        id: b.id,
        name: b.name,
        courseId: b.course_id,
        courseTitle: b.course_title,
        startDate: b.start_date,
        endDate: b.end_date,
        status: b.status,
        gmeetLink: b.gmeet_link || '',
        gmeetExpiresAt: b.gmeet_expires_at || '',
        studentCount: studentsInBatch.length,
        students: studentsInBatch.map(s => ({ name: s.student_name, email: s.student_email }))
      };
    });

    return NextResponse.json(result, {
      headers: { 'Cache-Control': 'no-store, max-age=0' }
    });
  } catch (err) {
    console.error('[API] GET /api/admin/batches error:', err);
    return NextResponse.json({ error: 'Failed to fetch batches' }, { status: 500 });
  }
}

export async function POST(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    await ensureBatchTables();
    const body = await request.json();
    const { id, name, courseId, courseTitle, startDate, endDate, status, gmeetLink, gmeetExpiresAt, students } = body || {};

    if (!name || !name.trim()) {
      return NextResponse.json({ success: false, message: 'Batch name is required.' }, { status: 400 });
    }

    const batchId = id?.trim() || `2026-B${Math.floor(100 + Math.random() * 900)}`;

    // Check if batch ID already exists
    const existing = await query('SELECT id FROM noolbytes_batches WHERE id = ?', [batchId]);
    if (existing && existing.length > 0) {
      return NextResponse.json({ success: false, message: `Batch ID "${batchId}" already exists.` }, { status: 400 });
    }

    await query(
      `INSERT INTO noolbytes_batches (id, name, course_id, course_title, start_date, end_date, status, gmeet_link, gmeet_expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        batchId,
        name.trim(),
        courseId || 'python-programming',
        courseTitle || 'Python Programming',
        startDate || 'Jan 15, 2026',
        endDate || 'Mar 15, 2026',
        status || 'ACTIVE',
        gmeetLink?.trim() || null,
        gmeetExpiresAt?.trim() || null
      ]
    );

    // If students were provided, assign them to this batch
    if (Array.isArray(students) && students.length > 0) {
      for (const s of students) {
        if (s.email && s.email.trim()) {
          try {
            await query(
              `INSERT INTO noolbytes_batch_students (batch_id, student_email, student_name) VALUES (?, ?, ?)`,
              [batchId, s.email.trim().toLowerCase(), s.name?.trim() || 'Student']
            );
          } catch (e) {
            console.warn('[BATCH STUDENT INSERT WARN]:', e.message);
          }
        }
      }
    }

    return NextResponse.json({ success: true, batchId });
  } catch (err) {
    console.error('[API] POST /api/admin/batches error:', err);
    return NextResponse.json({ success: false, message: 'Failed to create batch' }, { status: 500 });
  }
}

export async function PUT(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    await ensureBatchTables();
    const body = await request.json();
    const { id, action, name, status, gmeetLink, gmeetExpiresAt, studentEmail, studentName, students, removeStudentEmail } = body || {};

    if (!id) {
      return NextResponse.json({ success: false, message: 'Batch ID is required.' }, { status: 400 });
    }

    // Sub-Action: Remove student from batch
    if (action === 'remove_student' || removeStudentEmail) {
      const emailToRemove = (removeStudentEmail || studentEmail || '').trim().toLowerCase();
      await query('DELETE FROM noolbytes_batch_students WHERE batch_id = ? AND LOWER(student_email) = ?', [id, emailToRemove]);
      return NextResponse.json({ success: true, message: 'Student removed from batch.' });
    }

    // Sub-Action: Add multiple students to batch
    if (action === 'add_students' && Array.isArray(students)) {
      for (const s of students) {
        if (s.email && s.email.trim()) {
          const cleanEmail = s.email.trim().toLowerCase();
          // Avoid duplicate assignment
          const exists = await query('SELECT id FROM noolbytes_batch_students WHERE batch_id = ? AND LOWER(student_email) = ?', [id, cleanEmail]);
          if (!exists || exists.length === 0) {
            await query(
              `INSERT INTO noolbytes_batch_students (batch_id, student_email, student_name) VALUES (?, ?, ?)`,
              [id, cleanEmail, s.name?.trim() || 'Student']
            );
          }
        }
      }
      return NextResponse.json({ success: true, message: 'Students added to batch successfully.' });
    }

    // Sub-Action: Add single student to batch
    if (studentEmail && !action) {
      const cleanEmail = studentEmail.trim().toLowerCase();
      const exists = await query('SELECT id FROM noolbytes_batch_students WHERE batch_id = ? AND LOWER(student_email) = ?', [id, cleanEmail]);
      if (!exists || exists.length === 0) {
        await query(
          `INSERT INTO noolbytes_batch_students (batch_id, student_email, student_name) VALUES (?, ?, ?)`,
          [id, cleanEmail, studentName?.trim() || 'Student']
        );
      }
      return NextResponse.json({ success: true, message: 'Student assigned to batch.' });
    }

    // Sub-Action: Update GMeet Link and Expiry
    if (action === 'update_gmeet' || gmeetLink !== undefined || gmeetExpiresAt !== undefined) {
      await query(
        `UPDATE noolbytes_batches SET gmeet_link = ?, gmeet_expires_at = ? WHERE id = ?`,
        [gmeetLink?.trim() || null, gmeetExpiresAt?.trim() || null, id]
      );
      return NextResponse.json({ success: true, message: 'GMeet details updated successfully.' });
    }

    // Default: Update batch general details
    await query(
      `UPDATE noolbytes_batches SET name = ?, status = ? WHERE id = ?`,
      [name, status, id]
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[API] PUT /api/admin/batches error:', err);
    return NextResponse.json({ success: false, message: 'Failed to update batch' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing Batch ID' }, { status: 400 });

    await query('DELETE FROM noolbytes_batches WHERE id = ?', [id]);
    await query('DELETE FROM noolbytes_batch_students WHERE batch_id = ?', [id]);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[API] DELETE /api/admin/batches error:', err);
    return NextResponse.json({ success: false, message: 'Failed to delete batch' }, { status: 500 });
  }
}
