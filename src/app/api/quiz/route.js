import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('courseId');

    let sql = 'SELECT * FROM quiz_questions';
    let params = [];

    if (courseId) {
      sql += ' WHERE course_id = ?';
      params.push(courseId);
    }
    sql += ' ORDER BY id ASC';

    const rows = await query(sql, params);
    
    const questions = rows.map((q) => ({
      id: q.id,
      courseId: q.course_id,
      question: q.question,
      options: [q.option_a, q.option_b, q.option_c, q.option_d],
      correct: q.correct_option
    }));

    return NextResponse.json(questions);
  } catch (err) {
    console.error('[API] GET /api/quiz error:', err);
    return NextResponse.json({ error: 'Failed to fetch quiz questions' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { courseId, question, optionA, optionB, optionC, optionD, correctOption } = body;

    const result = await query(
      `INSERT INTO quiz_questions (course_id, question, option_a, option_b, option_c, option_d, correct_option) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [courseId || 'python-programming', question, optionA, optionB, optionC, optionD, Number(correctOption) || 0]
    );

    return NextResponse.json({
      success: true,
      id: result.insertId,
      message: 'Quiz question added successfully to MySQL!'
    });
  } catch (err) {
    console.error('[API] POST /api/quiz error:', err);
    return NextResponse.json({ success: false, message: 'Failed to insert quiz question' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const { id, courseId, question, optionA, optionB, optionC, optionD, correctOption } = body;

    await query(
      `UPDATE quiz_questions SET course_id = ?, question = ?, option_a = ?, option_b = ?, option_c = ?, option_d = ?, correct_option = ? WHERE id = ?`,
      [courseId, question, optionA, optionB, optionC, optionD, Number(correctOption) || 0, id]
    );

    return NextResponse.json({ success: true, message: 'Quiz question updated in MySQL!' });
  } catch (err) {
    console.error('[API] PUT /api/quiz error:', err);
    return NextResponse.json({ success: false, message: 'Failed to update quiz question' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing question ID' }, { status: 400 });

    await query('DELETE FROM quiz_questions WHERE id = ?', [id]);
    return NextResponse.json({ success: true, message: 'Quiz question deleted from MySQL database' });
  } catch (err) {
    console.error('[API] DELETE /api/quiz error:', err);
    return NextResponse.json({ success: false, message: 'Failed to delete quiz question' }, { status: 500 });
  }
}
