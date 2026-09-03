'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Logo from '../../components/Logo';
import { Mail, ArrowRight, ArrowLeft, CheckCircle2, AlertCircle, KeyRound } from 'lucide-react';
import { api } from '../../services/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [responseMessage, setResponseMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setSubmitting(true);
    setResponseMessage('');
    setErrorMessage('');

    const res = await api.forgotPassword(email.trim());
    setSubmitting(false);

    if (res && res.success) {
      setSubmitted(true);
      setResponseMessage(res.message || 'If an account exists with this email address, a password reset link has been sent to your inbox.');
    } else {
      setSubmitted(false);
      setErrorMessage(res?.message || 'Unable to process your request. Please try again later.');
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-white">
      <div className="w-full max-w-md glass-card rounded-3xl p-8 sm:p-10 border border-slate-200 bg-white space-y-6 shadow-xl">
        
        <div className="text-center space-y-2">
          <Logo size="lg" className="justify-center" />
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-bold uppercase tracking-wider border border-orange-200">
            <KeyRound className="w-4 h-4" /> Password Recovery
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 pt-1">
            Forgot Your Password?
          </h1>
          <p className="text-xs text-slate-600 font-medium">
            Enter your registered email address and we will send you a secure link to reset your password.
          </p>
        </div>

        {errorMessage && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2.5 animate-in fade-in">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <div className="space-y-0.5">
              <span className="block">{errorMessage}</span>
            </div>
          </div>
        )}

        {submitted ? (
          <div className="space-y-6 animate-in fade-in text-center py-2">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 text-emerald-900 text-xs font-medium leading-relaxed">
              {responseMessage}
            </div>

            <p className="text-xs text-slate-500 font-normal">
              Please check your email inbox and spam/junk folder for the secure reset link. The link is valid for 30 minutes.
            </p>

            <Link
              href="/login"
              className="w-full py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Student Login</span>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Registered Student Email Address *</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setErrorMessage(''); }}
                  placeholder="student@example.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm font-medium text-slate-900 outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold text-sm rounded-2xl shadow-md shadow-orange-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer transform active:scale-98 disabled:opacity-50"
            >
              <span>{submitting ? 'Sending Reset Link...' : 'Send Password Reset Link'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="pt-2 text-center border-t border-slate-100">
              <Link href="/login" className="text-xs font-bold text-slate-600 hover:text-orange-600 flex items-center justify-center gap-1.5 transition-colors">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Student Login</span>
              </Link>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
