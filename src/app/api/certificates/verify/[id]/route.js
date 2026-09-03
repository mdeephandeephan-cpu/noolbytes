import { NextResponse } from 'next/server';
import { query, getInMemoryStore } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request, { params }) {
  const certId = params?.id;
  if (!certId) {
    return NextResponse.json({ valid: false, message: 'Missing Certificate ID' }, { status: 400 });
  }

  const cleanId = certId.trim().toUpperCase();
  const store = getInMemoryStore();

  // 1. Check in-memory backup store first
  const memCert = store.certificates.find(c => c.id && c.id.toUpperCase() === cleanId);
  if (memCert) {
    return NextResponse.json({
      valid: true,
      certificate: {
        certificateId: memCert.id,
        studentName: memCert.student,
        studentEmail: memCert.studentEmail,
        courseName: memCert.course,
        batchName: memCert.batch || '2026-B1',
        issueDate: memCert.date,
        duration: '10 Weeks (80 Hours)',
        grade: memCert.grade || 'Distinction',
        status: memCert.status || 'ISSUED',
        instructor: memCert.instructor || 'M.DEEPHAN'
      }
    }, {
      headers: { 'Cache-Control': 'no-store, max-age=0' }
    });
  }

  // 2. Check MySQL database
  try {
    const rows = await query('SELECT * FROM certificates WHERE UPPER(id) = ? LIMIT 1', [cleanId]);
    if (rows && rows.length > 0) {
      const c = rows[0];
      return NextResponse.json({
        valid: true,
        certificate: {
          certificateId: c.id,
          studentName: c.student_name,
          studentEmail: c.student_email,
          courseName: c.course_name,
          batchName: c.batch || '2026-B1',
          issueDate: c.issue_date,
          duration: c.duration || '10 Weeks (80 Hours)',
          grade: c.grade || 'Distinction',
          status: c.status || 'ISSUED',
          instructor: c.instructor || 'M.DEEPHAN'
        }
      }, {
        headers: { 'Cache-Control': 'no-store, max-age=0' }
      });
    }

    return NextResponse.json({
      valid: false,
      message: 'Certificate not found. Please verify the ID and try again.'
    }, {
      headers: { 'Cache-Control': 'no-store, max-age=0' }
    });
  } catch (err) {
    console.error('[API] /api/certificates/verify error:', err.message || err);
    return NextResponse.json({ valid: false, message: 'Certificate verification registry error.' }, { status: 500 });
  }
}
