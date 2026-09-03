'use client';

import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[React Error Boundary Captured Error]:', error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center space-y-6 bg-white">
          <div className="w-16 h-16 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shadow-md">
            <AlertTriangle className="w-8 h-8" />
          </div>

          <div className="space-y-2 max-w-2xl mx-auto">
            <h2 className="text-2xl font-black text-slate-900">Something Went Wrong</h2>
            <p className="text-slate-600 text-xs font-mono bg-rose-50 border border-rose-200 p-3 rounded-xl text-rose-700 text-left overflow-x-auto">
              {this.state.error?.toString() || 'Unknown Error'}
            </p>
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                let isAdmin = false;
                if (typeof window !== 'undefined') {
                  try {
                    const saved = localStorage.getItem('noolbytes_user');
                    if (saved) {
                      const u = JSON.parse(saved);
                      if (u && u.role === 'admin') isAdmin = true;
                    }
                  } catch (e) {}
                  if (window.location.pathname.startsWith('/admin')) isAdmin = true;
                }
                window.location.href = isAdmin ? '/admin/dashboard' : '/';
              }}
              className="px-5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center gap-2 transition-all border border-slate-200"
            >
              <Home className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </button>

            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
              className="px-6 py-2.5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-orange-500/20 transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload Page</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
