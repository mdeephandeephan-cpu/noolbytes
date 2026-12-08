'use client';

import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, Award, ArrowRight, Zap } from 'lucide-react';
import { ASSESSMENT_QUESTIONS, TRACK_BASE_PRICES } from '../data/assessmentQuestions';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function SkillAssessmentModal({ isOpen, onClose, course, onEnrollWithDiscount }) {
  const { user, addAssessmentResult } = useAuth();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [scoreResult, setScoreResult] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(true);

  // Helper to map course title / slug to track key
  const getTrackKey = (c) => {
    if (!c) return 'python';
    const idStr = (c.id || c.slug || c.title || '').toLowerCase();
    if (idStr.includes('python')) return 'python';
    if (idStr.includes('java')) return 'java';
    if (idStr.includes('data-science') || idStr.includes('data science')) return 'datascience';
    if (idStr.includes('ai') || idStr.includes('machine-learning') || idStr.includes('machine learning')) return 'aiml';
    if (idStr.includes('full-stack') || idStr.includes('full stack')) return 'fullstack';
    if (idStr.includes('sql') || idStr.includes('database')) return 'sql';
    return 'python';
  };

  const trackKey = getTrackKey(course);
  const fallbackQuestions = ASSESSMENT_QUESTIONS[trackKey] || ASSESSMENT_QUESTIONS.python;
  const basePriceNumber = TRACK_BASE_PRICES[trackKey] || 4999;

  const renderFormattedText = (text = '') => {
    const parts = String(text).split(/(`[^`]+`)/g);
    return parts.map((part, i) =>
      part.startsWith('`') && part.endsWith('`') ? (
        <code key={i} className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-200/80 text-orange-700 font-mono text-xs sm:text-sm font-bold">
          {part.slice(1, -1)}
        </code>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      )
    );
  };

  useEffect(() => {
    if (isOpen && course) {
      setCurrentQuestionIndex(0);
      setUserAnswers({});

      // Check if student already completed assessment for this course (no retakes allowed)
      const existingAttempt = (user?.assessments || []).find(
        (a) => String(a.track || '').trim().toLowerCase() === String(course.title || '').trim().toLowerCase()
      );

      if (existingAttempt) {
        const total = Number(existingAttempt.total) || 15;
        const score = Number(existingAttempt.score) || 0;
        let pct = 0;
        const discMatch = String(existingAttempt.discount || '').match(/(\d+)/);
        if (discMatch) pct = Number(discMatch[1]) || 0;
        const discAmt = Math.round(basePriceNumber * (pct / 100));

        let tierName = 'Standard Base Fee (0% Off)';
        let tierBadgeColor = 'bg-slate-100 text-slate-700 border-slate-200';
        if (pct === 40) {
          tierName = '🥇 40% Scholarship Discount Unlocked!';
          tierBadgeColor = 'bg-amber-50 text-amber-800 border-amber-300';
        } else if (pct === 25) {
          tierName = '🥈 25% Scholarship Discount Unlocked!';
          tierBadgeColor = 'bg-sky-50 text-sky-800 border-sky-300';
        } else if (pct === 10) {
          tierName = '🥉 10% Scholarship Discount Unlocked!';
          tierBadgeColor = 'bg-orange-50 text-orange-800 border-orange-300';
        }

        setScoreResult({
          score,
          total,
          discountPercent: pct,
          discountAmount: `₹${discAmt.toLocaleString('en-IN')}`,
          basePrice: existingAttempt.basePrice || `₹${basePriceNumber.toLocaleString('en-IN')}`,
          finalPrice: existingAttempt.finalPrice || `₹${(basePriceNumber - discAmt).toLocaleString('en-IN')}`,
          tierName,
          tierBadgeColor,
          alreadyCompleted: true
        });
        setIsCompleted(true);
        setLoadingQuestions(false);
        return;
      }

      setIsCompleted(false);
      setScoreResult(null);
      setLoadingQuestions(true);

      // Load dynamic quiz questions from MySQL database
      api.getQuizQuestions(course.id).then((data) => {
        if (data && data.length > 0) {
          setQuestions(data);
        } else {
          setQuestions(fallbackQuestions);
        }
        setLoadingQuestions(false);
      }).catch(() => {
        setQuestions(fallbackQuestions);
        setLoadingQuestions(false);
      });
    }
  }, [isOpen, course, user?.assessments, basePriceNumber]);

  if (!isOpen || !course) return null;

  const activeQuestions = questions.length > 0 ? questions : fallbackQuestions;
  const currentQ = activeQuestions[currentQuestionIndex] || activeQuestions[0];
  const selectedOption = userAnswers[currentQuestionIndex];

  const handleSelectOption = (optionIndex) => {
    setUserAnswers({
      ...userAnswers,
      [currentQuestionIndex]: optionIndex
    });
  };

  const handleNext = () => {
    if (currentQuestionIndex < activeQuestions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      calculateResult();
    }
  };

  const calculateResult = async () => {
    // Submit answers to server-side grader (falls back cleanly to local answer key if DB is offline)
    let correctCount = 0;
    let totalCount = activeQuestions.length;
    let discountPercent = 0;
    let basePriceString = `₹${basePriceNumber.toLocaleString('en-IN')}`;
    let finalPriceString = basePriceString;
    let discountAmountStr = '₹0';

    const apiRes = await api.submitAssessment({
      userEmail: user?.email || 'guest@noolbytes.com',
      courseId: course.id,
      track: course.title,
      answers: userAnswers
    });

    if (apiRes && apiRes.gradedResult) {
      correctCount = apiRes.gradedResult.score;
      totalCount = apiRes.gradedResult.total;
      discountPercent = apiRes.gradedResult.discountPercent;
      discountAmountStr = apiRes.gradedResult.discountAmount;
      basePriceString = apiRes.gradedResult.basePrice;
      finalPriceString = apiRes.gradedResult.finalPrice;
    } else {
      const localKey = fallbackQuestions;
      activeQuestions.forEach((q, idx) => {
        const expected = q.correct !== undefined ? q.correct : localKey[idx]?.correct;
        if (userAnswers[idx] === expected) correctCount++;
      });
      if (correctCount >= Math.floor(totalCount * 0.8)) discountPercent = 40;
      else if (correctCount >= Math.floor(totalCount * 0.5)) discountPercent = 25;
      else if (correctCount >= Math.floor(totalCount * 0.3)) discountPercent = 10;

      const discountAmount = Math.round(basePriceNumber * (discountPercent / 100));
      const finalPriceNumber = basePriceNumber - discountAmount;
      discountAmountStr = `₹${discountAmount.toLocaleString('en-IN')}`;
      finalPriceString = `₹${finalPriceNumber.toLocaleString('en-IN')}`;
    }

    let tierName = 'Standard Base Fee (0% Off)';
    let tierBadgeColor = 'bg-slate-100 text-slate-700 border-slate-200';
    if (discountPercent === 40) {
      tierName = '🥇 40% Scholarship Discount Unlocked!';
      tierBadgeColor = 'bg-amber-50 text-amber-800 border-amber-300';
    } else if (discountPercent === 25) {
      tierName = '🥈 25% Scholarship Discount Unlocked!';
      tierBadgeColor = 'bg-sky-50 text-sky-800 border-sky-300';
    } else if (discountPercent === 10) {
      tierName = '🥉 10% Scholarship Discount Unlocked!';
      tierBadgeColor = 'bg-orange-50 text-orange-800 border-orange-300';
    }

    setScoreResult({
      score: correctCount,
      total: totalCount,
      discountPercent,
      discountAmount: discountAmountStr,
      basePrice: basePriceString,
      finalPrice: finalPriceString,
      tierName,
      tierBadgeColor
    });
    if (addAssessmentResult) {
      addAssessmentResult({
        track: course.title,
        score: correctCount,
        total: totalCount,
        discount: `${discountPercent}% OFF Unlocked`,
        basePrice: basePriceString,
        finalPrice: finalPriceString,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      });
    }
    setIsCompleted(true);
  };

  const progressPercent = Math.round(((currentQuestionIndex + 1) / activeQuestions.length) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-3xl shadow-2xl p-6 sm:p-8 max-h-[92vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          type="button"
          aria-label="Close skill assessment"
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-800 p-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {loadingQuestions ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-8 h-8 mx-auto border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs font-bold text-slate-600">Loading assessment questions from database...</p>
          </div>
        ) : !isCompleted ? (
          <div className="space-y-6">
            {/* Header */}
            <div className="border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="px-3 py-0.5 rounded-full bg-orange-100 text-orange-700 border border-orange-200 text-[10px] font-extrabold uppercase tracking-wider">
                  Test-to-Unlock Price
                </span>
                <span className="text-xs font-bold text-slate-500">• {course.title}</span>
              </div>
              <h3 className="text-2xl font-black text-slate-900">Skill Assessment Quiz</h3>
              <p className="text-xs text-slate-500 font-medium">Answer questions to reveal your unlocked discounted fee!</p>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600 font-mono">
                <span>Question {currentQuestionIndex + 1} of {activeQuestions.length}</span>
                <span className="text-orange-600">{progressPercent}% Completed</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-orange-500 to-amber-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
            </div>

            {/* Question Box */}
            <div className="glass-card rounded-2xl p-6 border border-slate-200 bg-slate-50/60 space-y-4">
              <span className="text-xs font-extrabold text-orange-600 font-mono block">QUESTION {currentQuestionIndex + 1}</span>
              <h4 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">{renderFormattedText(currentQ.question)}</h4>

              {/* Options Grid */}
              <div className="space-y-3 pt-2">
                {currentQ.options.map((opt, oIdx) => {
                  const isSelected = selectedOption === oIdx;
                  return (
                    <button
                      type="button"
                      key={oIdx}
                      onClick={() => handleSelectOption(oIdx)}
                      className={`w-full text-left p-4 rounded-2xl border text-sm font-semibold transition-all duration-200 flex items-center justify-between ${
                        isSelected
                          ? 'bg-orange-50 border-orange-500 text-orange-900 ring-2 ring-orange-400/40 shadow-sm'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-orange-300 hover:bg-orange-50/30'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold font-mono border shrink-0 ${
                          isSelected ? 'bg-orange-500 text-white border-orange-500' : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}>
                          {String.fromCharCode(65 + oIdx)}
                        </span>
                        <span>{renderFormattedText(opt)}</span>
                      </div>
                      {isSelected && <CheckCircle2 className="w-5 h-5 text-orange-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-2">
              <button
                disabled={currentQuestionIndex === 0}
                onClick={() => setCurrentQuestionIndex((prev) => prev - 1)}
                className="px-4 py-2.5 rounded-2xl border border-slate-200 text-xs font-bold text-slate-600 disabled:opacity-40 hover:bg-slate-50 transition-colors"
              >
                Previous
              </button>

              <button
                disabled={selectedOption === undefined}
                onClick={handleNext}
                className="px-6 py-2.5 rounded-2xl bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white text-xs font-bold shadow-md transition-all flex items-center gap-2 transform active:scale-95"
              >
                <span>{currentQuestionIndex === activeQuestions.length - 1 ? 'Submit & Reveal Discounted Fee' : 'Next Question'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          /* RESULT SCREEN & DYNAMIC UNLOCKED PRICE SUMMARY */
          <div className="space-y-6 text-center py-2">
            <div className="w-16 h-16 mx-auto rounded-full bg-orange-100 border border-orange-200 flex items-center justify-center text-orange-600 shadow-md">
              <Award className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <span className={`px-4 py-1 rounded-full text-xs font-extrabold border ${scoreResult.tierBadgeColor}`}>
                {scoreResult.tierName}
              </span>
              <h3 className="text-3xl font-black text-slate-900 pt-2">
                Discounted Fee Unlocked!
              </h3>
              <p className="text-slate-600 text-sm font-medium">
                You answered <strong className="text-slate-900 font-extrabold">{scoreResult.score} / {scoreResult.total}</strong> questions correctly ({Math.round((scoreResult.score / scoreResult.total) * 100)}% Accuracy).
              </p>
            </div>

            {/* DYNAMIC UNLOCKED FEE SUMMARY CARD */}
            <div className="glass-card rounded-3xl p-6 border-2 border-orange-300 bg-gradient-to-b from-orange-50/40 via-white to-orange-50/20 text-left space-y-4 shadow-lg max-w-md mx-auto">
              <div className="flex items-center justify-between border-b border-orange-100 pb-3">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Course Name</span>
                <span className="text-sm font-black text-slate-900">{course.title}</span>
              </div>

              <div className="space-y-2 text-xs font-medium text-slate-600">
                <div className="flex items-center justify-between">
                  <span>Standard Base Fee:</span>
                  <span className="text-slate-800 font-bold">{scoreResult.basePrice}</span>
                </div>

                <div className="flex items-center justify-between text-emerald-700 font-bold">
                  <span>Assessment Discount ({scoreResult.discountPercent}% OFF):</span>
                  <span>- {scoreResult.discountAmount}</span>
                </div>

                <div className="w-full h-px bg-slate-200 my-1"></div>

                <div className="flex items-center justify-between text-base font-black text-slate-900 pt-1">
                  <span>Your Unlocked Discounted Fee:</span>
                  <span className="text-2xl font-black text-orange-600">{scoreResult.finalPrice}</span>
                </div>
              </div>
            </div>

            {/* CTA BUTTON */}
            <div className="flex items-center justify-center pt-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onEnrollWithDiscount) {
                    onEnrollWithDiscount(course, scoreResult);
                  }
                }}
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-extrabold text-xs shadow-xl shadow-orange-500/25 transition-all flex items-center justify-center gap-2 transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Zap className="w-4 h-4 text-amber-200" />
                <span>Enroll Now at Unlocked {scoreResult.finalPrice}</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
