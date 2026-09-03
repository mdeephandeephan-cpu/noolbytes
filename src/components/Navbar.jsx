'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from './Logo';
import { Menu, X, GraduationCap, ChevronDown, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useModal } from '../context/ModalContext';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { user, logout } = useAuth();
  const { openEnrollModal } = useModal();
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close resources dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setResourcesOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close resources dropdown on page route change
  useEffect(() => {
    setResourcesOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  const isAdmin = user && user.role === 'admin';
  const homePath = isAdmin ? '/admin/dashboard' : '/';

  const navLinks = [
    { name: 'Home', path: homePath },
    { name: 'Courses', path: '/courses' },
    { name: 'Learning Paths', path: '/learning-paths' },
    { name: 'Events', path: '/events' },
    { name: 'About', path: '/about' },
  ];

  const resourcesDropdown = [
    { name: 'Knowledge Hub & Blog', path: '/blog' },
    { name: 'Workshops', path: '/workshops' },
    { name: 'Certifications', path: '/certifications' },
    { name: 'Verify Certificate', path: '/verify-certificate' },
    { name: 'College Training', path: '/college-training' },
    { name: 'Corporate Training', path: '/corporate-training' },
    { name: 'Student Testimonials', path: '/testimonials' },
    { name: 'FAQ', path: '/faq' },
    { name: 'Careers', path: '/careers' },
  ];

  const isActive = (path) => pathname === path;

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-md shadow-slate-200/50'
          : 'bg-white/80 backdrop-blur-sm border-b border-slate-100'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Logo size="md" href={homePath} />

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              href={link.path}
              className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
                isActive(link.path)
                  ? 'text-orange-600 bg-orange-50 font-bold border border-orange-200/80 shadow-sm'
                  : 'text-slate-700 hover:text-orange-600 hover:bg-orange-50/60'
              }`}
            >
              {link.name}
            </Link>
          ))}

          {/* Resources Dropdown */}
          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setResourcesOpen(true)}
            onMouseLeave={() => setResourcesOpen(false)}
          >
            <button
              onClick={() => setResourcesOpen(!resourcesOpen)}
              type="button"
              aria-expanded={resourcesOpen}
              className={`px-3.5 py-2 rounded-xl text-sm font-medium flex items-center gap-1 transition-all ${
                resourcesOpen || resourcesDropdown.some((r) => isActive(r.path))
                  ? 'text-orange-600 bg-orange-50 font-bold border border-orange-200/80 shadow-sm'
                  : 'text-slate-700 hover:text-orange-600 hover:bg-orange-50/60'
              }`}
            >
              <span>Resources</span>
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${resourcesOpen ? 'rotate-180 text-orange-500' : ''}`} />
            </button>

            {/* Seamless Dropdown Container */}
            {resourcesOpen && (
              <div className="absolute top-full right-0 w-64 pt-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                <div className="bg-white border border-slate-200 rounded-2xl p-2 shadow-2xl space-y-0.5">
                  {resourcesDropdown.map((item) => (
                    <Link
                      key={item.path}
                      href={item.path}
                      onClick={() => setResourcesOpen(false)}
                      className={`block px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                        isActive(item.path)
                          ? 'bg-orange-50 text-orange-600 font-extrabold'
                          : 'text-slate-700 hover:text-orange-600 hover:bg-orange-50/60'
                      }`}
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Right Action Buttons */}
        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <Link
                href={user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 flex items-center gap-2 transition-all"
              >
                <User className="w-4 h-4 text-orange-500" />
                <span>{user.name || 'Dashboard'}</span>
              </Link>
              <button
                onClick={logout}
                className="text-xs text-slate-500 hover:text-slate-800 underline transition-colors"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:text-orange-600 hover:bg-orange-50 transition-all"
            >
              Login
            </Link>
          )}

          <button
            onClick={() => openEnrollModal('Python Programming')}
            className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 shadow-md shadow-orange-500/20 hover:shadow-orange-500/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2"
          >
            <GraduationCap className="w-4 h-4" />
            <span>Enroll Now</span>
          </button>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="lg:hidden flex items-center gap-2">
          <button
            onClick={() => openEnrollModal('Python Programming')}
            className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 transition-colors shadow-sm"
          >
            Enroll
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-700 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-2 shadow-xl">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              href={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                isActive(link.path)
                  ? 'text-orange-600 bg-orange-50 border border-orange-200'
                  : 'text-slate-700 hover:text-orange-600 hover:bg-orange-50/60'
              }`}
            >
              {link.name}
            </Link>
          ))}

          <div className="pt-2 pb-1 border-t border-slate-200">
            <span className="px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Resources</span>
            <div className="mt-2 grid grid-cols-2 gap-1 px-2">
              {resourcesDropdown.map((item) => (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:text-orange-600 hover:bg-orange-50"
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
            {user ? (
              <Link
                href={user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'}
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 py-2.5 px-4 rounded-xl text-center font-semibold bg-slate-100 text-slate-800 border border-slate-200"
              >
                Dashboard ({user.name})
              </Link>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 py-2.5 px-4 rounded-xl text-center font-semibold bg-slate-100 text-slate-700"
              >
                Login
              </Link>
            )}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                openEnrollModal('Python Programming');
              }}
              className="flex-1 py-2.5 px-4 rounded-xl text-center font-bold text-white bg-orange-500 hover:bg-orange-600 shadow-md"
            >
              Enroll Now
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
