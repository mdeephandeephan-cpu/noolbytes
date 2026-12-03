'use client';

import React, { useState } from 'react';
import { FAQS } from '../../data/mockData';
import { ChevronDown, HelpCircle } from 'lucide-react';

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="space-y-16 pb-20 pt-8 max-w-4xl mx-auto px-4">
      <section className="text-center space-y-4">
        <span className="px-4 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-bold uppercase tracking-wider border border-orange-200 inline-flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-orange-500" /> Support Hub
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
          Frequently Asked <span className="inline-block"><span className="text-[#FF6B00]">Ques</span><span className="bg-gradient-to-r from-[#FF6B00] via-[#0088FF] to-[#0284C7] bg-clip-text text-transparent">tions</span></span>
        </h1>
        <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed font-medium">
          Find answers to common questions about NOOLBYTES training programs, certificates, and learning structure.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="sr-only">Common Questions and Answers</h2>
        {FAQS.map((faq, idx) => (
          <div key={idx} className="glass-card rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-sm transition-all">
            <button
              type="button"
              aria-expanded={openIndex === idx}
              onClick={() => setOpenIndex(openIndex === idx ? -1 : idx)}
              className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-orange-50/40 transition-colors cursor-pointer"
            >
              <span className="font-bold text-slate-900 text-base sm:text-lg">{faq.question}</span>
              <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-200 shrink-0 ${openIndex === idx ? 'rotate-180 text-orange-500' : ''}`} />
            </button>

            {openIndex === idx && (
              <div className="px-6 pb-6 pt-2 border-t border-slate-100 text-slate-600 text-sm leading-relaxed font-medium">
                {faq.answer}
              </div>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}
