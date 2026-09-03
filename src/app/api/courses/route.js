import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const rows = await query('SELECT * FROM courses ORDER BY created_at ASC');
    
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
      technologies: c.technologies ? (typeof c.technologies === 'string' ? JSON.parse(c.technologies) : c.technologies) : [],
      overview: c.overview,
      topics: c.topics ? (typeof c.topics === 'string' ? JSON.parse(c.topics) : c.topics) : [],
      curriculum: c.curriculum ? (typeof c.curriculum === 'string' ? JSON.parse(c.curriculum) : c.curriculum) : [],
      projects: c.projects ? (typeof c.projects === 'string' ? JSON.parse(c.projects) : c.projects) : [],
      outcomes: c.outcomes ? (typeof c.outcomes === 'string' ? JSON.parse(c.outcomes) : c.outcomes) : [],
    }));

    return NextResponse.json(courses);
  } catch (err) {
    console.error('[API] /api/courses GET error:', err);
    return NextResponse.json({ error: 'Database query failed' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { title, slug, level, duration, price, originalPrice, shortDescription, badge, technologies, overview, topics } = body;
    
    const courseId = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const cleanSlug = courseId;

    await query(
      `INSERT INTO courses (id, title, slug, level, duration, price, original_price, rating, enrolled_count, short_description, badge, technologies, overview, topics) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        courseId,
        title,
        cleanSlug,
        level || 'Beginner',
        duration || '8 Weeks',
        price || '₹5,399',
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
  try {
    const body = await request.json();
    const { id, title, level, duration, price, originalPrice, shortDescription, badge, technologies } = body;

    await query(
      `UPDATE courses SET title = ?, level = ?, duration = ?, price = ?, original_price = ?, short_description = ?, badge = ?, technologies = ? WHERE id = ?`,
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
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing course ID' }, { status: 400 });

    await query('DELETE FROM courses WHERE id = ?', [id]);
    return NextResponse.json({ success: true, message: 'Course deleted from MySQL database' });
  } catch (err) {
    console.error('[API] /api/courses DELETE error:', err);
    return NextResponse.json({ success: false, message: 'Failed to delete course' }, { status: 500 });
  }
}
