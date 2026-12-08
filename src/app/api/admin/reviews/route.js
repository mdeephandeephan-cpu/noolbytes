import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    const rows = await query('SELECT * FROM noolbytes_testimonials ORDER BY id DESC');
    return NextResponse.json(rows);
  } catch (err) {
    console.error('[API] GET /api/admin/reviews error:', err);
    return NextResponse.json({ error: 'Failed to fetch admin reviews' }, { status: 500 });
  }
}

export async function PUT(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    const { id, action, verified } = await request.json();

    if (action === 'approve') {
      await query('UPDATE noolbytes_testimonials SET status = ?, verified = ? WHERE id = ?', ['approved', true, id]);
    } else if (action === 'reject') {
      await query('UPDATE noolbytes_testimonials SET status = ? WHERE id = ?', ['rejected', id]);
    } else if (action === 'toggleVerified') {
      await query('UPDATE noolbytes_testimonials SET verified = ? WHERE id = ?', [verified, id]);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[API] PUT /api/admin/reviews error:', err);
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

    await query('DELETE FROM noolbytes_testimonials WHERE id = ?', [id]);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[API] DELETE /api/admin/reviews error:', err);
    return NextResponse.json({ success: false, message: 'Delete failed' }, { status: 500 });
  }
}
