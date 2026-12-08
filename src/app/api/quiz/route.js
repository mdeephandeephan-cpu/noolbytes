import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSessionUser, requireAdmin } from '@/lib/auth';
import { ASSESSMENT_QUESTIONS } from '@/data/assessmentQuestions';

function getTrackKeyFromCourseId(courseId = '') {
  const idStr = String(courseId).toLowerCase();
  if (idStr.includes('java')) return 'java';
  if (idStr.includes('data-science') || idStr.includes('data science')) return 'datascience';
  if (idStr.includes('ai') || idStr.includes('machine-learning')) return 'aiml';
  if (idStr.includes('full-stack') || idStr.includes('full stack')) return 'fullstack';
  if (idStr.includes('sql') || idStr.includes('database')) return 'sql';
  return 'python';
}

export async function GET(request) {
  const sessionUser = getSessionUser(request);
  const isAdmin = sessionUser?.role === 'admin';
  const { searchParams } = new URL(request.url);
  const courseId = searchParams.get('courseId');

  try {
    let sql = 'SELECT * FROM noolbytes_quiz_questions';
    const params = [];

    if (courseId) {
      sql += ' WHERE course_id = ?';
      params.push(courseId);
    }
    sql += ' ORDER BY id ASC';

    const rows = await query(sql, params);
    const list = Array.isArray(rows) ? rows : [];

    if (list.length === 0) {
      const trackKey = getTrackKeyFromCourseId(courseId || 'python-programming');
      const fallback = (ASSESSMENT_QUESTIONS[trackKey] || ASSESSMENT_QUESTIONS.python).map((q) => ({
        id: q.id,
        courseId: courseId || 'python-programming',
        question: q.question,
        options: q.options,
        ...(isAdmin ? { correct: q.correct } : {})
      }));
      return NextResponse.json(fallback);
    }

    const questions = list.map((q) => ({
      id: q.id,
      courseId: q.course_id,
      question: q.question,
      options: [q.option_a, q.option_b, q.option_c, q.option_d],
      ...(isAdmin ? { correct: q.correct_option } : {})
    }));

    return NextResponse.json(questions);
  } catch (err) {
    console.warn('[API] GET /api/quiz fallback to static questions:', err.message || err);
    const trackKey = getTrackKeyFromCourseId(courseId || 'python-programming');
    const fallback = (ASSESSMENT_QUESTIONS[trackKey] || ASSESSMENT_QUESTIONS.python).map((q) => ({
      id: q.id,
      courseId: courseId || 'python-programming',
      question: q.question,
      options: q.options,
      ...(isAdmin ? { correct: q.correct } : {})
    }));
    return NextResponse.json(fallback, {
      headers: { 'X-Data-Source': 'fallback' }
    });
  }
}

export async function POST(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();
    const { courseId, question, optionA, optionB, optionC, optionD, correctOption } = body || {};

    if (!question || !optionA || !optionB || !optionC || !optionD) {
      return NextResponse.json({ success: false, message: 'All question fields are required.' }, { status: 400 });
    }

    const result = await query(
      `INSERT INTO noolbytes_quiz_questions (course_id, question, option_a, option_b, option_c, option_d, correct_option) VALUES (?, ?, ?, ?, ?, ?, ?)`,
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
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();
    const { id, courseId, question, optionA, optionB, optionC, optionD, correctOption } = body || {};
    if (!id) return NextResponse.json({ success: false, message: 'Missing question ID' }, { status: 400 });

    await query(
      `UPDATE noolbytes_quiz_questions SET course_id = ?, question = ?, option_a = ?, option_b = ?, option_c = ?, option_d = ?, correct_option = ? WHERE id = ?`,
      [courseId, question, optionA, optionB, optionC, optionD, Number(correctOption) || 0, id]
    );

    return NextResponse.json({ success: true, message: 'Quiz question updated in MySQL!' });
  } catch (err) {
    console.error('[API] PUT /api/quiz error:', err);
    return NextResponse.json({ success: false, message: 'Failed to update quiz question' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const auth = requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing question ID' }, { status: 400 });

    await query('DELETE FROM noolbytes_quiz_questions WHERE id = ?', [id]);
    return NextResponse.json({ success: true, message: 'Quiz question deleted from MySQL database' });
  } catch (err) {
    console.error('[API] DELETE /api/quiz error:', err);
    return NextResponse.json({ success: false, message: 'Failed to delete quiz question' }, { status: 500 });
  }
}
