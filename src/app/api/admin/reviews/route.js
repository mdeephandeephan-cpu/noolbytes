import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const rows = await query('SELECT * FROM testimonials ORDER BY id DESC');
    return NextResponse.json(rows);
  } catch (err) {
    console.error('[API] GET /api/admin/reviews error:', err);
    return NextResponse.json({ error: 'Failed to fetch admin reviews' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const { id, action, verified } = await request.json();

    if (action === 'approve') {
      await query('UPDATE testimonials SET status = ?, verified = ? WHERE id = ?', ['approved', true, id]);
    } else if (action === 'reject') {
      await query('UPDATE testimonials SET status = ? WHERE id = ?', ['rejected', id]);
    } else if (action === 'toggleVerified') {
      await query('UPDATE testimonials SET verified = ? WHERE id = ?', [verified, id]);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[API] PUT /api/admin/reviews error:', err);
    return NextResponse.json({ success: false, message: 'Update failed' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing ID' }, { status: 400 });

    await query('DELETE FROM testimonials WHERE id = ?', [id]);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[API] DELETE /api/admin/reviews error:', err);
    return NextResponse.json({ success: false, message: 'Delete failed' }, { status: 500 });
  }
}
