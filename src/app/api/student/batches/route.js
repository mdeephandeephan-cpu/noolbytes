import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email || !email.trim()) {
      return NextResponse.json([]);
    }

    const cleanEmail = email.trim().toLowerCase();

    // Query batches where student is enrolled
    const rows = await query(`
      SELECT b.id, b.name, b.course_id, b.course_title, b.start_date, b.end_date, b.status, b.gmeet_link, b.gmeet_expires_at
      FROM noolbytes_batches b
      INNER JOIN noolbytes_batch_students bs ON b.id = bs.batch_id
      WHERE LOWER(bs.student_email) = ?
      ORDER BY b.created_at DESC
    `, [cleanEmail]);

    const batches = (rows || []).map(b => {
      let isExpired = false;
      if (b.gmeet_expires_at) {
        const expiryTime = new Date(b.gmeet_expires_at).getTime();
        if (!isNaN(expiryTime) && Date.now() > expiryTime) {
          isExpired = true;
        }
      }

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
        isExpired
      };
    });

    return NextResponse.json(batches, {
      headers: { 'Cache-Control': 'no-store, max-age=0' }
    });
  } catch (err) {
    console.error('[API] /api/student/batches error:', err);
    return NextResponse.json([]);
  }
}
