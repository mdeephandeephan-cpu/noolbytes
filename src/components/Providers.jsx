'use client';

import React from 'react';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { ModalProvider } from '../context/ModalContext';
import Navbar from './Navbar';
import Footer from './Footer';
import FloatingWhatsAppButton from './FloatingWhatsAppButton';
import TechBackgroundAnimation from './TechBackgroundAnimation';

export default function Providers({ children }) {
  return (
    <AuthProvider>
      <ToastProvider>
        <ModalProvider>
          <div className="min-h-screen flex flex-col bg-white text-slate-900 selection:bg-orange-500 selection:text-white relative">
            <TechBackgroundAnimation />
            <Navbar />
            <main className="flex-grow">
              {children}
            </main>
            <Footer />
            <FloatingWhatsAppButton />
          </div>
        </ModalProvider>
      </ToastProvider>
    </AuthProvider>
  );
}
