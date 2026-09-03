import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const rows = await query('SELECT * FROM testimonials WHERE status = ? ORDER BY id DESC', ['approved']);
    return NextResponse.json(rows);
  } catch (err) {
    console.error('[API] GET /api/testimonials error:', err);
    return NextResponse.json({ error: 'Failed to fetch testimonials' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, role, course, rating, testimonial, photo } = body;
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    const result = await query(
      `INSERT INTO testimonials (name, role, course, rating, testimonial, photo, verified, status, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, role || 'Student', course || 'Python Programming', rating || 5, testimonial, photo || null, true, 'pending', dateStr]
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
