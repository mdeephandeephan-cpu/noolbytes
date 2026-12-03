'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Award, ShieldCheck, Search, ArrowRight, CheckCircle2, FileCheck, Lock, Sparkles, BookOpen } from 'lucide-react';

export default function Certifications() {
  const [certId, setCertId] = useState('');
  const router = useRouter();

  const handleSearch = (e) => {
    e.preventDefault();
    if (certId.trim()) {
      router.push(`/verify-certificate?id=${encodeURIComponent(certId.trim())}`);
    }
  };

  const tracks = [
    {
      title: 'Python Programming Master Credential',
      level: 'Beginner to Advanced',
      code: 'TRACK-PY',
      desc: 'Validates core Python 3 syntax, Object-Oriented Programming (OOP), Data Structures, File I/O, and Git workflows.',
      skills: ['Python 3', 'OOP Concepts', 'Data Structures', 'Git & GitHub', 'Capstone Building']
    },
    {
      title: 'Java Enterprise Developer Credential',
      level: 'Intermediate',
      code: 'TRACK-JAVA',
      desc: 'Validates Java 17 Architecture, Collections Framework, Multithreading, JDBC SQL connectivity, and Maven builds.',
      skills: ['Java 17', 'Collections', 'JDBC Database', 'Maven Build', 'Design Patterns']
    },
    {
      title: 'Data Science & Analytics Credential',
      level: 'Intermediate to Professional',
      code: 'TRACK-DS',
      desc: 'Validates Python data wrangling (Pandas, NumPy), data visualization (Matplotlib, Seaborn), SQL analytics, and EDA.',
      skills: ['NumPy & Pandas', 'Data Visualization', 'SQL Analytics', 'Statistics', 'EDA']
    },
    {
      title: 'AI & Machine Learning Specialist',
      level: 'Advanced Specialist',
      code: 'TRACK-AIML',
      desc: 'Validates Supervised/Unsupervised ML models, Neural Networks, TensorFlow/Keras, OpenCV computer vision, and API deployment.',
      skills: ['Scikit-Learn', 'TensorFlow', 'Neural Networks', 'Computer Vision', 'Model Deployment']
    },
    {
      title: 'Full Stack Web Development Credential',
      level: 'Professional Full Stack',
      code: 'TRACK-FSWD',
      desc: 'Validates frontend React.js component architecture, Tailwind CSS, Node/Express REST APIs, and PostgreSQL database integration.',
      skills: ['React.js', 'Node.js & Express', 'PostgreSQL', 'Tailwind CSS', 'REST APIs']
    },
    {
      title: 'SQL & Database Engineering Credential',
      level: 'Core Skill',
      code: 'TRACK-SQL',
      desc: 'Validates relational database design, complex SQL joins, indexing, stored procedures, triggers, and execution optimization.',
      skills: ['PostgreSQL & MySQL', 'Complex Joins', 'Database Indexing', 'Stored Procedures', 'Normalization']
    }
  ];

  return (
    <div className="space-y-16 pb-20 pt-8 bg-white min-h-[85vh]">
      
      {/* SECTION 1: HEADER & DIRECT VERIFICATION SEARCH */}
      <section className="max-w-4xl mx-auto px-4 text-center space-y-6">
        <span className="px-4 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-extrabold uppercase tracking-wider border border-orange-200 inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-orange-500" /> OFFICIAL VERIFIABLE CREDENTIALS
        </span>

        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
          NOOLBYTES Official <span className="inline-block"><span className="text-[#FF6B00]">Certifi</span><span className="bg-gradient-to-r from-[#FF6B00] via-[#0088FF] to-[#0284C7] bg-clip-text text-transparent">cations</span></span>
        </h1>

        <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed font-medium">
          Earn industry-recognized, QR-verifiable certificates upon successful completion of hands-on technical training and capstone projects.
        </p>

        {/* Quick Search Verification Input Bar */}
        <form onSubmit={handleSearch} className="max-w-xl mx-auto glass-card rounded-2xl p-2 border border-slate-200 shadow-xl bg-white flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="relative flex-grow">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              required
              value={certId}
              onChange={(e) => setCertId(e.target.value)}
              placeholder="Certificate ID (NB-2026-00125)"
              className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-xl text-xs font-mono font-bold text-slate-900 placeholder:normal-case uppercase outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <span>Verify Credential</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>
      </section>

      {/* SECTION 2: OFFICIAL CERTIFICATION TRACKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-3xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Available Certificate Tracks
          </h2>
          <p className="text-slate-600 text-sm font-medium">
            Explore our standardized credential modules awarded upon successful practical evaluation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tracks.map((track) => (
            <div
              key={track.code}
              className="glass-card glass-card-hover rounded-3xl p-6 border border-slate-200 bg-white flex flex-col justify-between space-y-6 shadow-sm hover:shadow-xl hover:border-orange-300 transition-all"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <span className="text-[10px] font-mono font-extrabold text-orange-600 px-2.5 py-1 rounded-full bg-orange-50 border border-orange-200">
                    {track.code}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">{track.level}</span>
                </div>

                <h3 className="text-lg font-extrabold text-slate-900 leading-snug">
                  {track.title}
                </h3>

                <p className="text-slate-600 text-xs leading-relaxed font-normal">
                  {track.desc}
                </p>

                <div className="space-y-2 pt-1">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Mastery Evaluation:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {track.skills.map((skill, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-mono font-medium">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Verified Standard
                </span>

                <Link
                  href="/verify-certificate"
                  className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors flex items-center gap-1"
                >
                  <span>Verification Portal</span>
                  <ArrowRight className="w-3.5 h-3.5 text-orange-500" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: PRIVACY & ADMIN SECURITY NOTICE */}
      <section className="max-w-5xl mx-auto px-4">
        <div className="p-8 rounded-3xl bg-slate-900 text-white space-y-4 shadow-2xl relative overflow-hidden">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 relative z-10">
            <div className="space-y-2 text-center sm:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 text-orange-400 text-xs font-mono font-bold">
                <Lock className="w-3.5 h-3.5" /> CREDENTIAL SECURITY & PRIVACY
              </div>
              <h3 className="text-xl font-extrabold text-white">Looking for a specific student certificate?</h3>
              <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
                Individual student certificate records are protected and managed securely through the Admin Control Panel and Student Dashboard. Use the Verification Portal to validate any official Certificate ID.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link
                href="/verify-certificate"
                className="px-5 py-3 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
              >
                <FileCheck className="w-4 h-4" />
                <span>Verify a Certificate ID</span>
              </Link>
              <Link
                href="/admin/login"
                className="px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition-all flex items-center justify-center gap-1.5"
              >
                <span>Admin Login</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
