'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useModal } from '../../context/ModalContext';
import Logo from '../../components/Logo';
import { Lock, Mail, User, ArrowRight, GraduationCap, AlertCircle, UserCheck, UserPlus, Eye, EyeOff, Loader2 } from 'lucide-react';
import { MOCK_STUDENTS_DB } from '../../services/api';

function LoginFormContent() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('priya@example.com');
  const [password, setPassword] = useState('student123');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  const { user, loginStudent, registerStudent } = useAuth();
  const { showToast } = useToast();
  const { openEnrollModal, openAssessmentModal } = useModal();
  const router = useRouter();
  const searchParams = useSearchParams();

  const redirectPath = searchParams.get('redirect');
  const action = searchParams.get('action');
  const courseParam = searchParams.get('course');

  // Check if student is already logged in
  const [alreadyLoggedIn, setAlreadyLoggedIn] = useState(false);

  useEffect(() => {
    let currentUser = user;
    if (!currentUser && typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('noolbytes_user');
        if (saved) currentUser = JSON.parse(saved);
      } catch (e) {}
    }

    if (currentUser) {
      setAlreadyLoggedIn(true);
      // Immediately navigate back to requested target or dashboard
      const targetBase = redirectPath || (currentUser.role === 'admin' ? '/admin/dashboard' : '/student/dashboard');
      const targetUrl = action
        ? `${targetBase}${targetBase.includes('?') ? '&' : '?'}action=${encodeURIComponent(action)}&course=${encodeURIComponent(courseParam || '')}`
        : targetBase;

      router.replace(targetUrl);

      if (action === 'enroll') {
        setTimeout(() => {
          openEnrollModal(courseParam || 'Python Programming');
        }, 300);
      } else if (action === 'test') {
        setTimeout(() => {
          openAssessmentModal({ title: courseParam || 'Python Programming' });
        }, 300);
      }
    }
  }, [user, redirectPath, action, courseParam, router, openEnrollModal, openAssessmentModal]);

  const handlePostAuthAction = (userObj) => {
    const targetBase = redirectPath || (userObj?.role === 'admin' ? '/admin/dashboard' : '/student/dashboard');
    const targetUrl = action
      ? `${targetBase}${targetBase.includes('?') ? '&' : '?'}action=${encodeURIComponent(action)}&course=${encodeURIComponent(courseParam || '')}`
      : targetBase;

    router.replace(targetUrl);

    if (action === 'enroll') {
      setTimeout(() => {
        openEnrollModal(courseParam || 'Python Programming');
      }, 300);
    } else if (action === 'test') {
      setTimeout(() => {
        openAssessmentModal({ title: courseParam || 'Python Programming' });
      }, 300);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSubmitting(true);

    if (isRegister) {
      if (!name.trim()) {
        setErrorMessage('Please enter your full name.');
        setSubmitting(false);
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage('Password and Confirm Password do not match.');
        setSubmitting(false);
        return;
      }
      const res = await registerStudent(name.trim(), email, password);
      setSubmitting(false);

      if (res.success) {
        showToast(`Account created successfully! Welcome to NOOLBYTES, ${res.user?.name}! 🎉`, 'success');
        handlePostAuthAction(res.user);
      } else {
        setErrorMessage(res.message || 'Account creation failed. Please try again.');
      }
    } else {
      const res = await loginStudent(email, password);
      setSubmitting(false);

      if (res.success) {
        showToast(`Welcome back, ${res.user?.name || 'Student'}!`, 'success');
        handlePostAuthAction(res.user);
      } else {
        setErrorMessage(res.message || 'Invalid email address or password.');
      }
    }
  };

  const handleSelectDemoAccount = (demoEmail) => {
    setIsRegister(false);
    setEmail(demoEmail);
    setPassword('student123');
    setErrorMessage('');
  };

  // If already logged in, show a friendly redirection card instead of a redundant login form
  if (alreadyLoggedIn) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-white">
        <div className="w-full max-w-md glass-card rounded-3xl p-8 sm:p-10 border border-slate-200 bg-white space-y-6 shadow-xl text-center animate-in fade-in">
          <Logo size="lg" className="justify-center" />
          <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mx-auto">
            <UserCheck className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-xl font-extrabold text-slate-900">
              Welcome back, {user?.name || 'Student'}!
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              {action === 'enroll'
                ? `You are already logged in. Redirecting to enroll in ${courseParam || 'your course'}...`
                : action === 'test'
                ? `You are already logged in. Redirecting to your test for ${courseParam || 'your course'}...`
                : 'You are already logged in. Redirecting to your student dashboard...'}
            </p>
          </div>
          <div className="pt-2 flex items-center justify-center gap-2 text-xs font-bold text-orange-600">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Redirecting now...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-white">
      <div className="w-full max-w-md glass-card rounded-3xl p-8 sm:p-10 border border-slate-200 bg-white space-y-6 shadow-xl">
        
        <div className="text-center space-y-2">
          <Logo size="lg" className="justify-center" />
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-bold uppercase tracking-wider border border-orange-200">
            <GraduationCap className="w-4 h-4" /> Student Portal Access
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 pt-1">
            {isRegister ? 'Create Your Student Account' : 'Sign In to Your Account'}
          </h1>
          <p className="text-xs text-slate-600 font-medium">
            {isRegister ? 'Register to start learning and tracking your credentials' : 'Access personalized course progress, assignments, and credentials'}
          </p>
        </div>

        {/* Action Alert Banner when Redirected */}
        {action && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              {action === 'enroll' ? `Please login to enroll in ${courseParam || 'a course'}.` : `Please login to attend the test for ${courseParam || 'the course'}.`}
            </span>
          </div>
        )}

        {/* Tab Switcher: Sign In vs Create Account */}
        <div className="flex rounded-2xl bg-slate-100 p-1 border border-slate-200">
          <button
            type="button"
            onClick={() => { setIsRegister(false); setErrorMessage(''); }}
            className={`flex-1 py-2 text-xs font-extrabold rounded-xl transition-all cursor-pointer ${
              !isRegister
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setIsRegister(true); setErrorMessage(''); setName(''); }}
            className={`flex-1 py-2 text-xs font-extrabold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              isRegister
                ? 'bg-orange-500 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Create Account</span>
          </button>
        </div>

        {/* Inline Error Message */}
        {errorMessage && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Full Name field (Only in Create Account mode) */}
          {isRegister && (
            <div className="animate-in fade-in">
              <label className="block text-xs font-bold text-slate-700 mb-1">Student Full Name *</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => { setName(e.target.value); setErrorMessage(''); }}
                  placeholder="e.g. Priya Sundaram"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm font-medium text-slate-900 placeholder-slate-400 outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => { setEmail(e.target.value); setErrorMessage(''); }}
                placeholder="student@example.com"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm font-medium text-slate-900 placeholder-slate-400 outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700">Password *</label>
              {!isRegister && (
                <Link href="/forgot-password" className="text-xs font-bold text-orange-600 hover:underline">
                  Forgot Password?
                </Link>
              )}
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => { setPassword(e.target.value); setErrorMessage(''); }}
                placeholder="••••••••"
                className="w-full pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm text-slate-900 outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {isRegister && (
            <div className="animate-in fade-in">
              <label className="block text-xs font-bold text-slate-700 mb-1">Confirm Password *</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); setErrorMessage(''); }}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm text-slate-900 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold text-sm rounded-2xl shadow-md shadow-orange-500/20 transition-all flex items-center justify-center gap-2 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
          >
            <span>
              {submitting
                ? (isRegister ? 'Creating Account...' : 'Authenticating...')
                : (isRegister ? 'Register Student Account' : 'Sign In to Student Portal')}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* 1-Click Demo Accounts Quick Selector */}
        {!isRegister && (
          <div className="p-4 rounded-2xl bg-orange-50/60 border border-orange-200 text-xs text-slate-700 space-y-2.5 font-medium">
            <div className="flex items-center justify-between">
              <span className="font-bold text-orange-700 uppercase tracking-wider text-[10px] flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5 text-orange-600" /> Quick Demo Student Accounts:
              </span>
              <span className="text-[10px] font-mono text-slate-400">Pass: student123</span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {MOCK_STUDENTS_DB.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSelectDemoAccount(s.email)}
                  className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold text-left transition-all cursor-pointer ${
                    email === s.email
                      ? 'bg-orange-500 text-white border-orange-600 shadow-sm'
                      : 'bg-white text-slate-800 border-slate-200 hover:bg-orange-100/50'
                  }`}
                >
                  <div className="truncate">{s.name}</div>
                  <div className={`text-[9px] font-mono truncate font-normal ${email === s.email ? 'text-orange-100' : 'text-slate-500'}`}>{s.email}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="pt-2 text-center border-t border-slate-100 text-xs">
          <p className="text-slate-600 font-medium">
            Are you an administrator?{' '}
            <Link href="/admin/login" className="text-orange-600 font-bold hover:underline">
              Admin Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Login() {
  return (
    <Suspense fallback={
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <LoginFormContent />
    </Suspense>
  );
}
