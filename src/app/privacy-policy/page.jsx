import React from 'react';

export const metadata = {
  title: 'Privacy Policy',
  description: 'How NOOLBYTES collects, uses, and safeguards student and visitor information.',
  alternates: { canonical: '/privacy-policy' }
};

export default function PrivacyPolicy() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 space-y-6 text-slate-700 text-sm leading-relaxed">
      <h1 className="text-4xl font-extrabold text-slate-900">Privacy Policy</h1>
      <p className="text-xs text-slate-500 font-mono">Last Updated: August 2026</p>
      
      <p>
        At NOOLBYTES, accessible from www.noolbytes.com, one of our main priorities is the privacy of our visitors and students. This Privacy Policy document outlines the types of information collected and how we use it.
      </p>

      <h2 className="text-xl font-bold text-slate-900 pt-4">Information We Collect</h2>
      <p>
        We collect information you provide directly, such as your full name, email address, WhatsApp phone number, course enrollment preferences, and assessment responses when registering for courses, workshops, or inquiries.
      </p>

      <h2 className="text-xl font-bold text-slate-900 pt-4">How We Use Your Information</h2>
      <ul className="list-disc list-inside space-y-1 pl-2">
        <li>Deliver course curriculum, live class links, and verified certificates.</li>
        <li>Send registration confirmations and dual admin notifications (<code className="px-1.5 py-0.5 rounded bg-slate-100 text-orange-700 font-mono text-xs">noolbytes.in@gmail.com</code>).</li>
        <li>Improve platform performance, security, and student support.</li>
      </ul>
    </div>
  );
}
