'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { TESTIMONIALS } from '../../data/mockData';
import { Star, CheckCircle2, ArrowRight, Zap, PenTool } from 'lucide-react';
import { api } from '../../services/api';
import WriteReviewModal from '../../components/WriteReviewModal';

export default function Testimonials() {
  const [isWriteReviewOpen, setIsWriteReviewOpen] = useState(false);
  const [reviewsList, setReviewsList] = useState(TESTIMONIALS);

  const loadApprovedReviews = async () => {
    try {
      const data = await api.getTestimonials();
      if (data && data.length > 0) {
        setReviewsList(data);
      }
    } catch (err) {
      console.warn('Error fetching testimonials:', err);
    }
  };

  useEffect(() => {
    loadApprovedReviews();
  }, []);

  const avgRating = reviewsList.length > 0
    ? (reviewsList.reduce((acc, curr) => acc + (Number(curr.rating) || 5), 0) / reviewsList.length).toFixed(1)
    : '4.9';
  const totalReviewsCount = 100 + reviewsList.length;

  return (
    <div className="space-y-16 pb-20 pt-8 bg-white">
      
      {/* Header & Rating Summary Trust Badge */}
      <section className="max-w-4xl mx-auto px-4 text-center space-y-4">
        <div className="inline-flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold shadow-sm">
            <div className="flex items-center gap-1 text-amber-500" aria-hidden="true">
              <Star className="w-3.5 h-3.5 fill-current" />
              <Star className="w-3.5 h-3.5 fill-current" />
              <Star className="w-3.5 h-3.5 fill-current" />
              <Star className="w-3.5 h-3.5 fill-current" />
              <Star className="w-3.5 h-3.5 fill-current" />
            </div>
            <span className="font-extrabold text-slate-900">{avgRating} / 5</span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-700 font-semibold">Based on {totalReviewsCount}+ Student Reviews</span>
          </div>

          <button
            type="button"
            onClick={() => setIsWriteReviewOpen(true)}
            className="px-4 py-1.5 rounded-full bg-orange-500 hover:bg-orange-600 text-white text-xs font-extrabold shadow-sm transition-all flex items-center gap-1.5 transform hover:scale-105 active:scale-95 cursor-pointer"
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>Write a Review</span>
          </button>
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
          What Our <span className="inline-block"><span className="text-[#FF6B00]">Students</span><span className="bg-gradient-to-r from-[#FF6B00] via-[#0088FF] to-[#0284C7] bg-clip-text text-transparent"> Say</span></span>
        </h1>
        <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed font-medium">
          Real experiences and honest feedback from the NOOLBYTES learning community.
        </p>
      </section>

      {/* Testimonial Cards Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="sr-only">Student Reviews</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {reviewsList.map((item) => (
            <div
              key={item.id}
              className="glass-card glass-card-hover rounded-3xl p-8 border border-slate-200 bg-white flex flex-col justify-between space-y-6 shadow-sm hover:shadow-xl hover:border-orange-300 transition-all duration-300"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  {/* Star Rating */}
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(Number(item.rating) || 5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>

                  {/* Verified Student Badge */}
                  {item.verified !== false && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold uppercase">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>Verified Student</span>
                    </span>
                  )}
                </div>

                {/* Review Text */}
                <p className="text-slate-700 text-sm leading-relaxed font-medium italic">
                  &ldquo;{item.testimonial}&rdquo;
                </p>
              </div>

              {/* Author Profile Footer */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Image
                    src={item.photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'}
                    alt={item.name}
                    width={48}
                    height={48}
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-orange-400/40 shadow-sm shrink-0"
                  />
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{item.name}</h3>
                    <p className="text-xs text-orange-600 font-bold">{item.course}</p>
                  </div>
                </div>

                {item.date && (
                  <span className="text-[10px] text-slate-400 font-mono font-medium">{item.date}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION BOTTOM CALL TO ACTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl p-10 sm:p-14 border-2 border-orange-400/40 text-center space-y-6 relative overflow-hidden bg-gradient-to-r from-[#FF6B00] via-[#EA580C] to-[#D97706] text-white shadow-2xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 blur-3xl rounded-full pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-black/10 blur-3xl rounded-full pointer-events-none"></div>

          <div className="space-y-3 relative z-10">
            <h3 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              Ready to start your learning journey?
            </h3>
            <p className="text-orange-100 text-base sm:text-lg max-w-2xl mx-auto font-medium">
              Join Noolbytes and turn your knowledge into real-world skills.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
            <Link
              href="/courses"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl text-base font-extrabold text-slate-900 bg-white hover:bg-orange-50 shadow-xl transition-all transform hover:-translate-y-1 active:translate-y-0 flex items-center justify-center gap-2"
            >
              <span>Explore Courses</span>
              <ArrowRight className="w-5 h-5 text-orange-600" />
            </Link>
            
            <Link
              href="/contact"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl text-base font-extrabold text-white bg-slate-900/80 hover:bg-slate-900 border border-slate-700 shadow-xl transition-all transform hover:-translate-y-1 active:translate-y-0 flex items-center justify-center gap-2"
            >
              <Zap className="w-4 h-4 text-orange-400" />
              <span>Join Noolbytes</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Write a Review Modal */}
      <WriteReviewModal
        isOpen={isWriteReviewOpen}
        onClose={() => setIsWriteReviewOpen(false)}
        onReviewSubmitted={loadApprovedReviews}
      />

    </div>
  );
}
