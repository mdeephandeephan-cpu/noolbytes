import React from 'react';

export const metadata = {
  title: 'Refund Policy',
  description: 'NOOLBYTES course enrollment refund eligibility and request policy.',
  alternates: { canonical: '/refund-policy' }
};

export default function RefundPolicy() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 space-y-6 text-slate-700 text-sm leading-relaxed">
      <h1 className="text-4xl font-extrabold text-slate-900">Refund Policy</h1>
      <p className="text-xs text-slate-500 font-mono">Last Updated: August 2026</p>

      <h2 className="text-xl font-bold text-slate-900 pt-2">7-Day Eligibility Window</h2>
      <p>
        At NOOLBYTES, we strive to deliver high-quality practical tech education. If you are unsatisfied with a course enrollment, you may request a refund within 7 days of enrollment prior to accessing more than 20% of the course content.
      </p>
    </div>
  );
}
