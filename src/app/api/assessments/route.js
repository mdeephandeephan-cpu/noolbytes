import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request) {
  try {
    const { userEmail, track, score, total, discount, basePrice, finalPrice } = await request.json();

    const result = await query(
      `INSERT INTO user_assessments (user_email, track, score, total, discount, base_price, final_price) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userEmail || 'guest@noolbytes.com', track, score, total, discount || 'None', basePrice || '₹0', finalPrice || '₹0']
    );

    return NextResponse.json({
      success: true,
      id: result.insertId,
      message: 'Assessment score saved to MySQL database!'
    });
  } catch (err) {
    console.error('[API] POST /api/assessments error:', err);
    return NextResponse.json({ success: false, message: 'Failed to record assessment score' }, { status: 500 });
  }
}
