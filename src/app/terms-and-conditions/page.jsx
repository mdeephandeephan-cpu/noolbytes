import React from 'react';

export const metadata = {
  title: 'Terms & Conditions',
  description: 'Terms and conditions governing use of the NOOLBYTES learning platform and credentials.',
  alternates: { canonical: '/terms-and-conditions' }
};

export default function TermsConditions() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 space-y-6 text-slate-700 text-sm leading-relaxed">
      <h1 className="text-4xl font-extrabold text-slate-900">Terms & Conditions</h1>
      <p className="text-xs text-slate-500 font-mono">Last Updated: August 2026</p>

      <p>
        Welcome to NOOLBYTES! By accessing or using our platform, online workshops, and course materials, you agree to comply with and be bound by the following terms.
      </p>

      <h2 className="text-xl font-bold text-slate-900 pt-4">User Accounts & Credentials</h2>
      <p>
        Students must maintain valid contact details. Issued credentials (Certificate IDs) are digitally verified on our portal and remain the intellectual property of NOOLBYTES.
      </p>
    </div>
  );
}
