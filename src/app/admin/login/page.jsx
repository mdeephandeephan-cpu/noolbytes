'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import Logo from '../../../components/Logo';
import { Shield, Lock, Mail, ArrowRight, Eye, EyeOff, AlertCircle } from 'lucide-react';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { user, mounted, loginAdmin, logout } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const [alreadyLoggedIn, setAlreadyLoggedIn] = useState(false);

  // Check if already authenticated as admin
  React.useEffect(() => {
    let currentUser = user;
    if (!currentUser && typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('noolbytes_user');
        if (saved) currentUser = JSON.parse(saved);
      } catch (e) {}
    }
    if (currentUser && currentUser.role === 'admin') {
      setAlreadyLoggedIn(true);
    }
  }, [user]);

  const handleSignOutAndSwitch = () => {
    logout();
    setAlreadyLoggedIn(false);
    setEmail('');
    setPassword('');
    setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSubmitting(true);
    const res = await loginAdmin(email, password);
    setSubmitting(false);

    if (res.success) {
      showToast('Logged in successfully to Admin Console!', 'success');
      router.push('/admin/dashboard');
    } else {
      const msg = res.message || 'Invalid email address or password.';
      setErrorMessage(msg);
      showToast(msg, 'error');
    }
  };

  if (alreadyLoggedIn) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12 bg-white">
        <div className="w-full max-w-md glass-card rounded-3xl p-8 sm:p-10 border border-slate-200 bg-white space-y-6 shadow-xl text-center animate-in fade-in">
          <Logo size="lg" className="justify-center" />
          <div className="w-14 h-14 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-orange-400 mx-auto shadow-md">
            <Shield className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-xl font-extrabold text-slate-900">
              Admin Session Active
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              You are currently authenticated as <strong className="text-slate-700">{user?.email || 'Administrator'}</strong>
            </p>
          </div>
          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={() => router.push('/admin/dashboard')}
              className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Go to Admin Dashboard</span>
              <ArrowRight className="w-4 h-4 text-orange-400" />
            </button>
            <button
              type="button"
              onClick={handleSignOutAndSwitch}
              className="w-full py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              Sign Out & Switch Account / View Login Form
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12 bg-white">
      <div className="w-full max-w-md glass-card rounded-3xl p-8 sm:p-10 border border-slate-200 bg-white space-y-6 shadow-xl">
        <div className="text-center space-y-2">
          <Logo size="lg" className="justify-center" />
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 text-orange-400 text-xs font-bold uppercase tracking-wider">
            <Shield className="w-4 h-4" /> Admin Console Login
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 pt-2">Platform Administration</h1>
          <p className="text-xs text-slate-600 font-medium">Manage student rosters, course tracks, certificate generation, and reviews</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMessage && (
            <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Admin Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => { setEmail(e.target.value); if (errorMessage) setErrorMessage(''); }}
                placeholder="admin@noolbytes.com"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm font-medium text-slate-900 placeholder-slate-400 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Admin Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); if (errorMessage) setErrorMessage(''); }}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm text-slate-900 outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <span>{submitting ? 'Authenticating...' : 'Sign In to Admin Panel'}</span>
            <ArrowRight className="w-4 h-4 text-orange-400" />
          </button>
        </form>

        <div className="pt-2 text-center border-t border-slate-100 text-xs">
          <p className="text-slate-600 font-medium">
            Student looking for courses?{' '}
            <Link href="/login" className="text-orange-600 font-bold hover:underline">
              Student Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
