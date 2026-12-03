import React from 'react';
import Link from 'next/link';
import Logo from './Logo';
import { Instagram, Linkedin, Github, Youtube, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0F172A] border-t border-slate-800 text-slate-300 text-sm pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 pb-12 border-b border-slate-800">
          
          {/* Brand Col (2 Span) */}
          <div className="lg:col-span-2 space-y-4">
            <Logo size="lg" />
            <p className="text-white font-bold text-base mt-2">
              Knowledge × Technology
            </p>
            <p className="text-slate-400 leading-relaxed text-sm pr-4">
              NOOLBYTES is a modern technology education startup focused on practical programming, Artificial Intelligence, Data Science, and full-stack software development through hands-on learning and real-world projects.
            </p>

            <div className="space-y-2 pt-2 text-xs text-slate-400 font-medium">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-orange-400 shrink-0" />
                <a href="mailto:noolbytes.in@gmail.com" className="hover:text-white transition-colors">
                  noolbytes.in@gmail.com
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-sky-400 shrink-0" />
                <a href="tel:+919790948500" className="hover:text-white transition-colors">
                  +91 97909 48500
                </a>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>NOOLBYTES, Kovur</span>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <a
                href="https://instagram.com/noolbytes"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-orange-500 hover:text-white border border-slate-700 flex items-center justify-center transition-all"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com/company/noolbytes"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-sky-500 hover:text-white border border-slate-700 flex items-center justify-center transition-all"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="https://github.com/noolbytes"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700 flex items-center justify-center transition-all"
                aria-label="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="https://youtube.com/@noolbytes"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-red-500 hover:text-white border border-slate-700 flex items-center justify-center transition-all"
                aria-label="YouTube"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Company */}
          <div className="space-y-3">
            <h3 className="text-white font-bold text-base tracking-wide">Company</h3>
            <ul className="space-y-2">
              <li><Link href="/about" className="hover:text-orange-400 transition-colors">About Us</Link></li>
              <li><Link href="/about#story" className="hover:text-orange-400 transition-colors">Team & Mentors</Link></li>
              <li><Link href="/careers" className="hover:text-orange-400 transition-colors">Careers</Link></li>
              <li><Link href="/contact" className="hover:text-orange-400 transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Learn */}
          <div className="space-y-3">
            <h3 className="text-white font-bold text-base tracking-wide">Learn</h3>
            <ul className="space-y-2">
              <li><Link href="/courses" className="hover:text-orange-400 transition-colors">Courses</Link></li>
              <li><Link href="/learning-paths" className="hover:text-orange-400 transition-colors">Learning Paths</Link></li>
              <li><Link href="/blog" className="hover:text-orange-400 transition-colors">Knowledge Hub</Link></li>
              <li><Link href="/certifications" className="hover:text-orange-400 transition-colors">Certifications</Link></li>
              <li><Link href="/verify-certificate" className="hover:text-orange-400 transition-colors">Verify Certificate</Link></li>
            </ul>
          </div>

          {/* Community & Business */}
          <div className="space-y-3">
            <h3 className="text-white font-bold text-base tracking-wide">Business & Campuses</h3>
            <ul className="space-y-2">
              <li><Link href="/college-training" className="hover:text-orange-400 transition-colors">College Training</Link></li>
              <li><Link href="/corporate-training" className="hover:text-orange-400 transition-colors">Corporate Training</Link></li>
              <li><Link href="/events" className="hover:text-orange-400 transition-colors">Online Workshops</Link></li>
              <li><Link href="/workshops" className="hover:text-orange-400 transition-colors">Technical Tracks</Link></li>
              <li><Link href="/testimonials" className="hover:text-orange-400 transition-colors">Student Stories</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div className="space-y-3">
            <h3 className="text-white font-bold text-base tracking-wide">Legal Policies</h3>
            <ul className="space-y-2">
              <li><Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms-and-conditions" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
              <li><Link href="/refund-policy" className="hover:text-white transition-colors">Refund Policy</Link></li>
              <li><Link href="/cookie-policy" className="hover:text-white transition-colors">Cookie Policy</Link></li>
              <li><Link href="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 NOOLBYTES. All rights reserved. Learn. Build. Innovate.</p>
          <div className="flex items-center gap-6">
            <Link href="/admin/login" className="hover:text-white transition-colors font-semibold">Admin Portal</Link>
            <Link href="/login" className="hover:text-white transition-colors font-semibold">Student Portal</Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
