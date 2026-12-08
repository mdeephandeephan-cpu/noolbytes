import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { COURSES } from '@/data/mockData';
import { requireAdmin } from '@/lib/auth';

function safeJsonParse(value, fallback = []) {
  if (!value) return fallback;
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export async function GET() {
  try {
    const rows = await query('SELECT * FROM noolbytes_courses ORDER BY created_at ASC');
    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json(COURSES);
    }

    const courses = rows.map((c) => ({
      id: c.id,
      title: c.title,
      slug: c.slug,
      level: c.level,
      duration: c.duration,
      mode: c.mode,
      price: c.price,
      originalPrice: c.original_price,
      rating: c.rating,
      enrolledCount: c.enrolled_count,
      shortDescription: c.short_description,
      badge: c.badge,
      technologies: safeJsonParse(c.technologies, []),
      overview: c.overview,
      topics: safeJsonParse(c.topics, []),
      curriculum: safeJsonParse(c.curriculum, []),
      projects: safeJsonParse(c.projects, []),
      outcomes: safeJsonParse(c.outcomes, [])
    }));

    return NextResponse.json(courses);
  } catch (err) {
    console.warn('[API] /api/courses GET fallback to catalog data:', err.message || err);
    return NextResponse.json(COURSES, {
      headers: { 'X-Data-Source': 'fallback' }
    });
  }
}

export async function POST(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();
    const { title, slug, level, duration, price, originalPrice, shortDescription, badge, technologies, overview, topics } = body || {};

    if (!title || !title.trim()) {
      return NextResponse.json({ success: false, message: 'Course title is required.' }, { status: 400 });
    }

    const courseId = slug || title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const cleanSlug = courseId;

    await query(
      `INSERT INTO noolbytes_courses (id, title, slug, level, duration, price, original_price, rating, enrolled_count, short_description, badge, technologies, overview, topics) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        courseId,
        title.trim(),
        cleanSlug,
        level || 'Beginner',
        duration || '8 Weeks',
        price || '₹4,999',
        originalPrice || '₹8,999',
        4.9,
        0,
        shortDescription || '',
        badge || 'Popular',
        JSON.stringify(technologies || ['Python', 'SQL']),
        overview || shortDescription || '',
        JSON.stringify(topics || ['Syntax & Logic', 'OOP Principles'])
      ]
    );

    return NextResponse.json({ success: true, message: 'Course created successfully in MySQL!' });
  } catch (err) {
    console.error('[API] /api/courses POST error:', err);
    return NextResponse.json({ success: false, message: 'Failed to create course in MySQL' }, { status: 500 });
  }
}

export async function PUT(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();
    const { id, title, level, duration, price, originalPrice, shortDescription, badge, technologies } = body || {};
    if (!id || !title) {
      return NextResponse.json({ success: false, message: 'Course ID and title are required.' }, { status: 400 });
    }

    await query(
      `UPDATE noolbytes_courses SET title = ?, level = ?, duration = ?, price = ?, original_price = ?, short_description = ?, badge = ?, technologies = ? WHERE id = ?`,
      [
        title,
        level,
        duration,
        price,
        originalPrice,
        shortDescription,
        badge,
        JSON.stringify(technologies || []),
        id
      ]
    );

    return NextResponse.json({ success: true, message: 'Course updated in MySQL!' });
  } catch (err) {
    console.error('[API] /api/courses PUT error:', err);
    return NextResponse.json({ success: false, message: 'Failed to update course' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing course ID' }, { status: 400 });

    await query('DELETE FROM noolbytes_courses WHERE id = ?', [id]);
    return NextResponse.json({ success: true, message: 'Course deleted from MySQL database' });
  } catch (err) {
    console.error('[API] /api/courses DELETE error:', err);
    return NextResponse.json({ success: false, message: 'Failed to delete course' }, { status: 500 });
  }
}
