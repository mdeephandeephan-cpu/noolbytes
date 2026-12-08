import { NextResponse } from 'next/server';
import { query, getInMemoryStore } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  const store = getInMemoryStore();
  let dbItems = [];

  try {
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
    } catch (tblErr) {
      console.warn('[API] /api/admin/resources/corporate-training table check warning:', tblErr.message || tblErr);
    }

    const rows = await query('SELECT * FROM noolbytes_corporate_training_requests ORDER BY created_at DESC');
    dbItems = (Array.isArray(rows) ? rows : []).map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      phone: r.phone || 'N/A',
      company: r.company,
      designation: r.designation || 'N/A',
      trainingRequirement: r.training_requirement || 'General Enterprise Training',
      teamSize: r.team_size || 'N/A',
      message: r.message || '',
      status: r.status || 'NEW',
      createdAt: r.created_at
    }));
  } catch (err) {
    console.warn('[API] GET /api/admin/resources/corporate-training DB fallback:', err.message || err);
  }

  const combined = [...dbItems, ...store.corporate];
  const uniqueMap = new Map();
  combined.forEach((item) => {
    const key = `${(item.email || '').toLowerCase()}_${(item.company || '').toLowerCase()}`;
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, item);
    }
  });

  return NextResponse.json(Array.from(uniqueMap.values()), {
    headers: { 'Cache-Control': 'no-store, max-age=0' }
  });
}

export async function PUT(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    const { id, status } = await request.json();
    if (!id || !status) return NextResponse.json({ success: false, message: 'Missing arguments' }, { status: 400 });

    const store = getInMemoryStore();
    const match = store.corporate.find(m => m.id === id || String(m.id) === String(id));
    if (match) match.status = status;

    try {
      await query('UPDATE noolbytes_corporate_training_requests SET status = ? WHERE id = ?', [status, id]);
    } catch (dbErr) {
      console.warn('[API] PUT /api/admin/resources/corporate-training DB status warning:', dbErr.message || dbErr);
    }

    return NextResponse.json({ success: true, message: `Status updated to ${status}` });
  } catch (err) {
    console.error('[API] PUT /api/admin/resources/corporate-training error:', err);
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
    store.corporate = store.corporate.filter(m => m.id !== id && String(m.id) !== String(id));

    try {
      await query('DELETE FROM noolbytes_corporate_training_requests WHERE id = ?', [id]);
    } catch (dbErr) {
      console.warn('[API] DELETE /api/admin/resources/corporate-training DB delete warning:', dbErr.message || dbErr);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[API] DELETE /api/admin/resources/corporate-training error:', err);
    return NextResponse.json({ success: false, message: 'Delete failed' }, { status: 500 });
  }
}
