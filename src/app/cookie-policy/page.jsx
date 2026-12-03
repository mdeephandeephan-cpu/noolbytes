import React from 'react';

export const metadata = {
  title: 'Cookie Policy',
  description: 'How NOOLBYTES uses essential browser cookies and session storage.',
  alternates: { canonical: '/cookie-policy' }
};

export default function CookiePolicy() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 space-y-6 text-slate-700 text-sm leading-relaxed">
      <h1 className="text-4xl font-extrabold text-slate-900">Cookie Policy</h1>
      <p className="text-xs text-slate-500 font-mono">Last Updated: August 2026</p>

      <h2 className="text-xl font-bold text-slate-900 pt-2">How We Use Storage</h2>
      <p>
        NOOLBYTES uses essential browser cookies and local storage tokens strictly to maintain authenticated student and administrator sessions and course progress continuity.
      </p>
    </div>
  );
}
