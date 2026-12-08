import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { TESTIMONIALS } from '@/data/mockData';

export async function GET() {
  try {
    const rows = await query('SELECT * FROM noolbytes_testimonials WHERE status = ? ORDER BY id DESC', ['approved']);
    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json(TESTIMONIALS);
    }
    return NextResponse.json(rows);
  } catch (err) {
    console.warn('[API] GET /api/testimonials fallback to default reviews:', err.message || err);
    return NextResponse.json(TESTIMONIALS, {
      headers: { 'X-Data-Source': 'fallback' }
    });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, role, course, rating, testimonial, photo } = body || {};

    if (!name || !testimonial) {
      return NextResponse.json(
        { success: false, message: 'Name and review text are required.' },
        { status: 400 }
      );
    }

    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    const result = await query(
      `INSERT INTO noolbytes_testimonials (name, role, course, rating, testimonial, photo, verified, status, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name.trim(), role || 'Student', course || 'Python Programming', Number(rating) || 5, testimonial.trim(), photo || null, true, 'pending', dateStr]
    );

    return NextResponse.json({
      success: true,
      id: result.insertId,
      message: 'Review submitted successfully and sent to Admin for approval.'
    });
  } catch (err) {
    console.error('[API] POST /api/testimonials error:', err);
    return NextResponse.json({ success: false, message: 'Database insert failed' }, { status: 500 });
  }
}
