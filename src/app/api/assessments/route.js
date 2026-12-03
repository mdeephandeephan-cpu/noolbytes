import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { ASSESSMENT_QUESTIONS, TRACK_BASE_PRICES } from '@/data/assessmentQuestions';

function resolveTrackKey(courseId = '', track = '') {
  const idStr = `${courseId} ${track}`.toLowerCase();
  if (idStr.includes('java')) return 'java';
  if (idStr.includes('data-science') || idStr.includes('data science')) return 'datascience';
  if (idStr.includes('ai') || idStr.includes('machine-learning') || idStr.includes('machine learning')) return 'aiml';
  if (idStr.includes('full-stack') || idStr.includes('full stack')) return 'fullstack';
  if (idStr.includes('sql') || idStr.includes('database')) return 'sql';
  return 'python';
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { userEmail, courseId, track, answers, score: clientScore, total: clientTotal, discount: clientDiscount, basePrice: clientBasePrice, finalPrice: clientFinalPrice } = body || {};

    let correctCount = Number(clientScore) || 0;
    let totalCount = Number(clientTotal) || 15;

    const trackKey = resolveTrackKey(courseId, track);
    const basePriceNumber = TRACK_BASE_PRICES[trackKey] || 4999;

    // Server-side grading when userAnswers map is provided
    if (answers && typeof answers === 'object') {
      let answerKey = null;
      try {
        if (courseId) {
          const rows = await query('SELECT correct_option FROM quiz_questions WHERE course_id = ? ORDER BY id ASC', [courseId]);
          if (Array.isArray(rows) && rows.length > 0) {
            answerKey = rows.map((r) => r.correct_option);
          }
        }
      } catch (e) {}

      if (!answerKey) {
        answerKey = (ASSESSMENT_QUESTIONS[trackKey] || ASSESSMENT_QUESTIONS.python).map((q) => q.correct);
      }

      totalCount = answerKey.length;
      correctCount = answerKey.reduce((acc, correctOpt, idx) => (
        answers[idx] === correctOpt ? acc + 1 : acc
      ), 0);
    }

    let discountPercent = 0;
    if (correctCount >= Math.floor(totalCount * 0.8)) {
      discountPercent = 40;
    } else if (correctCount >= Math.floor(totalCount * 0.5)) {
      discountPercent = 25;
    } else if (correctCount >= Math.floor(totalCount * 0.3)) {
      discountPercent = 10;
    }

    const discountAmount = Math.round(basePriceNumber * (discountPercent / 100));
    const finalPriceNumber = basePriceNumber - discountAmount;
    const basePriceStr = clientBasePrice || `₹${basePriceNumber.toLocaleString('en-IN')}`;
    const finalPriceStr = clientFinalPrice || `₹${finalPriceNumber.toLocaleString('en-IN')}`;
    const discountStr = clientDiscount || `${discountPercent}% OFF Unlocked`;

    let insertId = null;
    try {
      const result = await query(
        `INSERT INTO user_assessments (user_email, track, score, total, discount, base_price, final_price) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [userEmail || 'guest@noolbytes.com', track || 'Python Programming', correctCount, totalCount, discountStr, basePriceStr, finalPriceStr]
      );
      insertId = result?.insertId || null;
    } catch (dbErr) {
      console.warn('[API] POST /api/assessments DB insert fallback:', dbErr.message || dbErr);
    }

    return NextResponse.json({
      success: true,
      id: insertId,
      gradedResult: {
        score: correctCount,
        total: totalCount,
        discountPercent,
        discountAmount: `₹${discountAmount.toLocaleString('en-IN')}`,
        basePrice: basePriceStr,
        finalPrice: finalPriceStr
      },
      message: 'Assessment score evaluated and recorded!'
    });
  } catch (err) {
    console.error('[API] POST /api/assessments error:', err);
    return NextResponse.json({ success: false, message: 'Failed to record assessment score' }, { status: 500 });
  }
}
