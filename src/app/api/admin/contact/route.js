import { NextResponse } from 'next/server';
import { query, getInMemoryStore } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  const store = getInMemoryStore();
  let dbMessages = [];

  try {
    try {
      await query(`
        CREATE TABLE IF NOT EXISTS noolbytes_contact_inquiries (
          id BIGINT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(191) NOT NULL,
          phone VARCHAR(64),
          subject VARCHAR(255),
          message TEXT NOT NULL,
          status VARCHAR(64) DEFAULT 'unread',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `);
    } catch (tblErr) {
      console.warn('[API] /api/admin/contact table check warning:', tblErr.message || tblErr);
    }

    const rows = await query('SELECT * FROM noolbytes_contact_inquiries ORDER BY created_at DESC');
    dbMessages = (Array.isArray(rows) ? rows : []).map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      phone: r.phone || 'N/A',
      subject: r.subject || 'General Contact Inquiry',
      message: r.message,
      status: r.status || 'unread',
      createdAt: r.created_at
    }));
  } catch (err) {
    console.warn('[API] GET /api/admin/contact DB fallback:', err.message || err);
  }

  // Combine MySQL records first (real AUTO_INCREMENT IDs) and fallback memory records
  const combined = [...dbMessages, ...store.contact];
  const uniqueMap = new Map();
  combined.forEach((item) => {
    const key = `${(item.email || '').toLowerCase()}_${(item.message || '').trim()}`;
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, item);
    }
  });

  const finalMessages = Array.from(uniqueMap.values());
  return NextResponse.json(finalMessages, {
    headers: { 'Cache-Control': 'no-store, max-age=0' }
  });
}

export async function PUT(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    const { id, status } = await request.json();
    if (!id || !status) {
      return NextResponse.json({ success: false, message: 'Missing parameters' }, { status: 400 });
    }

    const store = getInMemoryStore();
    const memMatch = store.contact.find(m => m.id === id || String(m.id) === String(id));
    if (memMatch) memMatch.status = status;

    try {
      await query('UPDATE noolbytes_contact_inquiries SET status = ? WHERE id = ?', [status, id]);
    } catch (dbErr) {
      console.warn('[API] PUT /api/admin/contact DB status update warning:', dbErr.message || dbErr);
    }

    return NextResponse.json({ success: true, message: `Status updated to ${status}` });
  } catch (err) {
    console.error('[API] PUT /api/admin/contact error:', err);
    return NextResponse.json({ success: false, message: 'Failed to update message status' }, { status: 500 });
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
    store.contact = store.contact.filter(m => m.id !== id && String(m.id) !== String(id));

    try {
      await query('DELETE FROM noolbytes_contact_inquiries WHERE id = ?', [id]);
    } catch (dbErr) {
      console.warn('[API] DELETE /api/admin/contact DB delete warning:', dbErr.message || dbErr);
    }

    return NextResponse.json({ success: true, message: 'Message deleted' });
  } catch (err) {
    console.error('[API] DELETE /api/admin/contact error:', err);
    return NextResponse.json({ success: false, message: 'Delete failed' }, { status: 500 });
  }
}
