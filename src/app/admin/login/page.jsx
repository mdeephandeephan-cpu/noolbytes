'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import Logo from '../../../components/Logo';
import { Shield, Lock, Mail, ArrowRight } from 'lucide-react';

export default function AdminLogin() {
  const [email, setEmail] = useState('admin@noolbytes.com');
  const [password, setPassword] = useState('admin123');
  const [submitting, setSubmitting] = useState(false);
  const { user, mounted, loginAdmin } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  // If already authenticated as admin, prevent landing on login and redirect directly to dashboard
  React.useEffect(() => {
    let currentUser = user;
    if (!currentUser && typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('noolbytes_user');
        if (saved) currentUser = JSON.parse(saved);
      } catch (e) {}
    }
    if (currentUser && currentUser.role === 'admin') {
      router.replace('/admin/dashboard');
    }
  }, [user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await loginAdmin(email, password);
    setSubmitting(false);

    if (res.success) {
      showToast('Logged in successfully to Admin Console!', 'success');
      router.push('/admin/dashboard');
    } else {
      showToast(res.message, 'error');
    }
  };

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
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Admin Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm text-slate-900 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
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
