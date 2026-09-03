'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Logo from '../../components/Logo';
import { Lock, Eye, EyeOff, CheckCircle2, XCircle, ArrowRight, KeyRound, AlertCircle, Check } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

function ResetPasswordFormContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { showToast } = useToast();
  const token = searchParams.get('token');

  const [verifying, setVerifying] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [studentEmail, setStudentEmail] = useState('');
  const [tokenError, setTokenError] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Password Policy Checks
  const policyLength = newPassword.length >= 8;
  const policyUpper = /[A-Z]/.test(newPassword);
  const policyLower = /[a-z]/.test(newPassword);
  const policyNumber = /[0-9]/.test(newPassword);
  const policySpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(newPassword);
  const policyMatch = newPassword.length > 0 && newPassword === confirmPassword;

  const isFormValid = policyLength && policyUpper && policyLower && policyNumber && policySpecial && policyMatch;

  useEffect(() => {
    async function verify() {
      if (!token) {
        setTokenError('Missing password reset token in URL.');
        setTokenValid(false);
        setVerifying(false);
        return;
      }

      setVerifying(true);
      const res = await api.verifyResetToken(token);
      setVerifying(false);

      if (res && res.valid) {
        setTokenValid(true);
        setStudentEmail(res.email || '');
      } else {
        setTokenValid(false);
        setTokenError(res?.message || 'This password reset link is invalid or has expired.');
      }
    }
    verify();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!isFormValid) {
      if (!policyMatch) {
        setErrorMessage('Passwords do not match.');
      } else {
        setErrorMessage('Please ensure your password meets all security requirements.');
      }
      return;
    }

    setSubmitting(true);
    const res = await api.resetPassword(token, newPassword);
    setSubmitting(false);

    if (res && res.success) {
      setSuccess(true);
      showToast('Password reset successfully!', 'success');
    } else {
      setErrorMessage(res?.message || 'Password reset failed. Please try again.');
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-white">
      <div className="w-full max-w-md glass-card rounded-3xl p-8 sm:p-10 border border-slate-200 bg-white space-y-6 shadow-xl">
        
        <div className="text-center space-y-2">
          <Logo size="lg" className="justify-center" />
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-bold uppercase tracking-wider border border-orange-200">
            <KeyRound className="w-4 h-4" /> Reset Password
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 pt-1">
            Set New Password
          </h1>
          <p className="text-xs text-slate-600 font-medium">
            {studentEmail ? `Resetting password for: ${studentEmail}` : 'Create a strong, new password for your student account'}
          </p>
        </div>

        {verifying ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-8 h-8 mx-auto border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs font-bold text-slate-600">Verifying password reset token...</p>
          </div>
        ) : !tokenValid ? (
          <div className="space-y-6 text-center py-2 animate-in fade-in">
            <div className="w-14 h-14 mx-auto rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
              <AlertCircle className="w-7 h-7" />
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-bold text-slate-900">Reset Link Invalid</h3>
              <p className="text-xs text-slate-600 font-medium">
                {tokenError || 'This password reset link is invalid or has expired.'}
              </p>
            </div>

            <Link
              href="/forgot-password"
              className="w-full py-3.5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>Request New Reset Link</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : success ? (
          <div className="space-y-6 text-center py-2 animate-in fade-in">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-black text-slate-900">Password Reset Successfully! 🎉</h3>
              <p className="text-xs text-slate-600 font-medium">
                You can now log in to your NOOLBYTES student portal using your new password.
              </p>
            </div>

            <Link
              href="/login"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-extrabold text-xs shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center gap-2"
            >
              <span>Go to Student Login</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 animate-in fade-in">
            
            {errorMessage && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* New Password Field */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">New Password *</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm font-medium text-slate-900 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm New Password Field */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Confirm New Password *</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm font-medium text-slate-900 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Password Policy Indicator Box */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs font-medium">
              <span className="font-bold text-slate-700 uppercase text-[10px] tracking-wider block">
                Password Security Policy Requirements:
              </span>
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                <div className={`flex items-center gap-1.5 ${policyLength ? 'text-emerald-700 font-bold' : 'text-slate-500'}`}>
                  {policyLength ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <span className="w-3.5 h-3.5">•</span>}
                  <span>At least 8 chars</span>
                </div>
                <div className={`flex items-center gap-1.5 ${policyUpper ? 'text-emerald-700 font-bold' : 'text-slate-500'}`}>
                  {policyUpper ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <span className="w-3.5 h-3.5">•</span>}
                  <span>1 Uppercase (A-Z)</span>
                </div>
                <div className={`flex items-center gap-1.5 ${policyLower ? 'text-emerald-700 font-bold' : 'text-slate-500'}`}>
                  {policyLower ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <span className="w-3.5 h-3.5">•</span>}
                  <span>1 Lowercase (a-z)</span>
                </div>
                <div className={`flex items-center gap-1.5 ${policyNumber ? 'text-emerald-700 font-bold' : 'text-slate-500'}`}>
                  {policyNumber ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <span className="w-3.5 h-3.5">•</span>}
                  <span>1 Number (0-9)</span>
                </div>
                <div className={`flex items-center gap-1.5 ${policySpecial ? 'text-emerald-700 font-bold' : 'text-slate-500'}`}>
                  {policySpecial ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <span className="w-3.5 h-3.5">•</span>}
                  <span>1 Special (@#$%)</span>
                </div>
                <div className={`flex items-center gap-1.5 ${policyMatch ? 'text-emerald-700 font-bold' : 'text-slate-500'}`}>
                  {policyMatch ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <span className="w-3.5 h-3.5">•</span>}
                  <span>Passwords match</span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || !isFormValid}
              className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 disabled:opacity-50 text-white font-bold text-sm rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer transform active:scale-98"
            >
              <span>{submitting ? 'Updating Password...' : 'Reset Password & Save'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

      </div>
    </div>
  );
}

export default function ResetPassword() {
  return (
    <Suspense fallback={
      <div className="min-h-[85vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <ResetPasswordFormContent />
    </Suspense>
  );
}
