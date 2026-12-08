'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  X,
  ArrowRight,
  Sparkles,
  Video,
  Award,
  Wallet,
  Zap,
  GraduationCap
} from 'lucide-react';

const FEATURED_TRACKS = [
  { label: 'Python Programming', slug: 'python-programming' },
  { label: 'AI & Machine Learning', slug: 'ai-machine-learning' },
  { label: 'Full Stack Web Dev', slug: 'full-stack-development' },
  { label: 'Data Science', slug: 'data-science' },
  { label: 'Java Programming', slug: 'java-programming' },
  { label: 'SQL & Databases', slug: 'sql-database' }
];

export default function HomeCoursesPopup({ isOpen, onClose }) {
  const router = useRouter();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleGoToCourses = (targetPath = '/courses') => {
    onClose();
    router.push(targetPath);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="home-courses-popup-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xl bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden"
      >
        {/* Top Accent Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-orange-950 px-6 py-6 sm:px-8 sm:py-7 text-white relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close popup"
            className="absolute top-4 right-4 text-slate-300 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/30 text-[10px] font-extrabold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Admissions Open • 2026 Online Batches</span>
          </div>

          <h2 id="home-courses-popup-title" className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            Upgrade Your Tech Skills with <span className="text-orange-400">NOOLBYTES</span>
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm font-medium mt-1.5">
            Explore our 100% Live Interactive Online courses with hands-on capstone projects &amp; flexible installment payments.
          </p>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 space-y-5">
          {/* Highlights Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-2xl bg-sky-50/70 border border-sky-200 flex items-start gap-2.5">
              <Video className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold text-slate-900 block">100% Live Online</span>
                <span className="text-slate-600 font-medium">Interactive mentor sessions &amp; recordings</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-orange-50/70 border border-orange-200 flex items-start gap-2.5">
              <Zap className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold text-slate-900 block">Up to 40% OFF</span>
                <span className="text-slate-600 font-medium">Take the 15-min skill assessment</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-start gap-2.5">
              <Wallet className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold text-slate-900 block">Flexible Installments</span>
                <span className="text-slate-600 font-medium">Pay full or partial &amp; clear balance anytime</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 flex items-start gap-2.5">
              <Award className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold text-slate-900 block">Verified Certificate</span>
                <span className="text-slate-600 font-medium">QR-verifiable completion credentials</span>
              </div>
            </div>
          </div>

          {/* Popular Course Chips */}
          <div className="space-y-2">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-orange-500" /> Popular Course Tracks
            </span>
            <div className="flex flex-wrap gap-2">
              {FEATURED_TRACKS.map((track) => (
                <button
                  key={track.slug}
                  type="button"
                  onClick={() => handleGoToCourses(`/courses/${track.slug}`)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-orange-50 text-slate-700 hover:text-orange-700 border border-slate-200 hover:border-orange-300 text-xs font-bold transition-colors cursor-pointer"
                >
                  {track.label}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => handleGoToCourses('/courses')}
              className="w-full sm:flex-1 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-extrabold text-sm shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Explore All Courses</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
            >
              Maybe Later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
