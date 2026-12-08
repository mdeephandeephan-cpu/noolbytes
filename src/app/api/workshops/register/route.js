import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request) {
  try {
    const { eventId, eventTitle, studentName, studentEmail, studentPhone } = await request.json();

    const result = await query(
      `INSERT INTO noolbytes_workshop_registrations (event_id, event_title, student_name, student_email, student_phone, status) VALUES (?, ?, ?, ?, ?, ?)`,
      [eventId || 'workshop-01', eventTitle || 'Online Workshop', studentName, studentEmail, studentPhone, 'REGISTERED']
    );

    return NextResponse.json({
      success: true,
      id: result.insertId,
      message: 'Workshop registration recorded successfully in MySQL database!'
    });
  } catch (err) {
    console.error('[API] POST /api/workshops/register error:', err);
    return NextResponse.json({ success: false, message: 'Database insert failed' }, { status: 500 });
  }
}
