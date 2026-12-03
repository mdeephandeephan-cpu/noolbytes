'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import { api } from '../../../services/api';
import { 
  BookOpen, 
  Award, 
  Bell, 
  Calendar, 
  User, 
  CheckCircle2, 
  Zap, 
  Clock, 
  Video, 
  FileText, 
  ShieldCheck, 
  LogOut,
  ExternalLink,
  Download,
  Share2,
  Sparkles,
  Search,
  ArrowRight
} from 'lucide-react';

import { useToast } from '../../../context/ToastContext';

export default function StudentDashboard() {
  const { user, mounted, logout } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('courses');
  const [studentBatches, setStudentBatches] = useState([]);

  React.useEffect(() => {
    if (!mounted) return;
    if (!user) {
      showToast('Please login to access your dashboard.', 'error');
      router.replace('/login?redirect=/student/dashboard');
    } else if (user.role === 'admin') {
      router.replace('/admin/dashboard');
    }
  }, [mounted, user, router, showToast]);

  React.useEffect(() => {
    if (user?.email) {
      api.getStudentBatches(user.email)
        .then(data => {
          if (Array.isArray(data)) setStudentBatches(data);
        })
        .catch(err => console.warn('Failed to load student batches:', err));
    }
  }, [user?.email]);

  if (!mounted || !user) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs font-bold text-slate-500">Verifying Student Credentials...</p>
        </div>
      </div>
    );
  }

  // Real User Data from MySQL Database / Session (Strictly no fake mock courses)
  const enrolledCourses = Array.isArray(user?.enrolledCourses) ? user.enrolledCourses : [];
  const certificates = Array.isArray(user?.certificates) ? user.certificates : [];
  const testResults = Array.isArray(user?.assessments) ? user.assessments : [];
  const workshops = Array.isArray(user?.workshops) ? user.workshops : [];
  const activeLiveBatch = studentBatches.find(b => b.gmeetLink && !b.isExpired);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20 pt-6">
      
      {/* Top Banner Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="rounded-3xl p-6 sm:p-10 border-2 border-orange-500/30 bg-gradient-to-r from-slate-900 via-slate-800 to-orange-950 text-white shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
          
          <div className="space-y-2 z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30 text-xs font-bold uppercase tracking-wider">
              <User className="w-3.5 h-3.5" /> Student Learning Portal
            </div>
            
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Welcome back, <span className="text-orange-400">{user?.name || 'Student'}</span>! 👋
            </h1>

            <p className="text-slate-300 text-xs sm:text-sm font-medium max-w-xl">
              Track your active learning paths, access project repositories, review test scores, and download verified credentials.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 z-10">
            <button
              onClick={() => setActiveTab('certificates')}
              className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 backdrop-blur-md transition-all flex items-center gap-2"
            >
              <Award className="w-4 h-4 text-orange-400" />
              <span>{certificates.length} Certificate{certificates.length === 1 ? '' : 's'} Earned</span>
            </button>

            <button
              onClick={handleLogout}
              className="px-4 py-2.5 rounded-2xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold border border-rose-500/30 transition-all flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </section>

      {/* Live Google Meet Session Alert Banner (if student has an active meeting link) */}
      {activeLiveBatch && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
          <div className="rounded-3xl p-5 bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-900 border-2 border-emerald-500/50 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span className="relative flex h-4 w-4 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500"></span>
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono">
                    Live Session Active
                  </span>
                  <h3 className="text-base font-extrabold text-white">{activeLiveBatch.name}</h3>
                </div>
                <p className="text-xs text-emerald-200/90 mt-1">
                  Course Track: <strong>{activeLiveBatch.courseTitle}</strong> • {activeLiveBatch.gmeetExpiresAt ? `Meeting access valid until ${activeLiveBatch.gmeetExpiresAt}` : 'Class is live'}
                </p>
              </div>
            </div>

            <a
              href={activeLiveBatch.gmeetLink.startsWith('http') ? activeLiveBatch.gmeetLink : `https://${activeLiveBatch.gmeetLink}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/30 transition-all shrink-0 cursor-pointer"
            >
              <Video className="w-4 h-4" />
              <span>Join Google Meet Class 🎥</span>
            </a>
          </div>
        </section>
      )}

      {/* Navigation Tabs Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="glass-card rounded-2xl p-2 border border-slate-200 bg-white shadow-sm flex flex-wrap items-center gap-1">
          {[
            { id: 'courses', label: 'My Enrolled Courses', icon: BookOpen },
            { id: 'certificates', label: 'My Credentials', icon: Award },
            { id: 'assessments', label: 'Test & Scholarships', icon: Zap },
            { id: 'workshops', label: `Live Classes & Events${activeLiveBatch ? ' 🟢' : ''}`, icon: Video },
            { id: 'profile', label: 'Account Settings', icon: User },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  isActive
                    ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* MAIN TAB CONTENT AREA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* TAB 1: ENROLLED COURSES */}
        {activeTab === 'courses' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-orange-500" /> Active Course Tracks ({enrolledCourses.length})
              </h2>

              <Link
                href="/courses"
                className="px-4 py-2 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-bold flex items-center gap-1.5 transition-colors border border-orange-200"
              >
                <span>Browse All Courses</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {enrolledCourses.length === 0 ? (
              <div className="glass-card rounded-3xl p-10 border border-slate-200 bg-white text-center space-y-4 shadow-sm">
                <div className="w-14 h-14 mx-auto rounded-full bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600">
                  <BookOpen className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-slate-900">No Enrolled Courses Yet</h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    You have not enrolled in any courses yet. Explore our course catalog, choose your track, and click Enroll Now to start learning!
                  </p>
                </div>
                <Link
                  href="/courses"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold text-xs shadow-md shadow-orange-500/20 transition-all cursor-pointer"
                >
                  <span>Explore Courses & Enroll</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {enrolledCourses.map((c) => (
                  <div key={c.id} className="glass-card rounded-3xl p-6 sm:p-7 border border-slate-200 bg-white shadow-sm hover:shadow-md transition-all flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600 shrink-0">
                      <BookOpen className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 inline-block font-mono">
                        Enrolled Course
                      </span>
                      <h3 className="text-xl sm:text-2xl font-black text-slate-900">{c.title}</h3>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CERTIFICATES & CREDENTIALS */}
        {activeTab === 'certificates' && (
          <div className="space-y-6 animate-in fade-in">
            
            {/* Notice Banner */}
            <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200 text-orange-900 text-xs font-medium flex items-start gap-3 shadow-sm">
              <ShieldCheck className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold block text-sm">NOOLBYTES Admin Issued Credential System</span>
                Official certificate generation, printing, and PDF exports are managed exclusively by NOOLBYTES Administrators. Upon course completion, your credential is assigned a unique verification ID (<code className="px-1.5 py-0.5 rounded bg-white text-orange-700 font-mono font-bold border border-orange-200">NB-2026-XXXXX</code>) which can be verified publicly.
              </div>
            </div>

            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-orange-500" /> Issued Verified Credentials ({certificates.length})
            </h2>

            {certificates.length === 0 ? (
              <div className="glass-card rounded-3xl p-10 border border-slate-200 bg-white text-center space-y-3 shadow-sm">
                <div className="w-14 h-14 mx-auto rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                  <Award className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-slate-900">No Certificates Earned Yet</h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Enroll in a course and complete all curriculum milestones to receive your official verified certificate of completion.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {certificates.map((cert) => (
                  <div key={cert.id} className="glass-card rounded-3xl p-6 border border-slate-200 bg-white space-y-4 shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <span className="text-xs font-mono font-bold text-orange-600">ID: {cert.id}</span>
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        STATUS: {cert.status || 'ISSUED'}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900">{cert.title}</h3>
                    <p className="text-xs text-slate-500">Issued: {cert.issueDate} • Grade: <strong className="text-slate-800">{cert.grade}</strong></p>

                    <div className="pt-2">
                      <Link
                        href={`/verify-certificate?id=${cert.id}`}
                        className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-sm"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-orange-400" />
                        <span>View Public Verification Link</span>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: ASSESSMENTS */}
        {activeTab === 'assessments' && (
          <div className="space-y-6 animate-in fade-in">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Zap className="w-5 h-5 text-orange-500" /> Completed Skill Assessment Scores ({testResults.length})
            </h2>

            {testResults.length === 0 ? (
              <div className="glass-card rounded-3xl p-10 border border-slate-200 bg-white text-center space-y-4 shadow-sm">
                <div className="w-14 h-14 mx-auto rounded-full bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600">
                  <Zap className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-slate-900">No Assessments Taken Yet</h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Take a 15-minute course assessment to test your knowledge and unlock up to 40% scholarship discounts on your course fees!
                  </p>
                </div>
                <Link
                  href="/courses"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                >
                  <span>Browse Courses & Take Assessment</span>
                  <Zap className="w-3.5 h-3.5 text-amber-200" />
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {testResults.map((t, idx) => (
                  <div key={idx} className="glass-card rounded-3xl p-6 border border-slate-200 bg-white space-y-4 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-orange-600 uppercase tracking-wider">{t.track}</span>
                      <span className="text-xs font-mono text-slate-400">{t.date}</span>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-2xl bg-orange-50 border border-orange-200">
                      <div>
                        <span className="text-xs text-slate-600 block font-medium">MCQ Quiz Score</span>
                        <span className="text-xl font-black text-slate-900">{t.score} / {t.total}</span>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-extrabold text-emerald-600 block">{t.discount}</span>
                        <span className="text-sm font-mono font-black text-slate-900">{t.finalPrice}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: LIVE CLASSES, BATCHES & WORKSHOPS */}
        {activeTab === 'workshops' && (
          <div className="space-y-8 animate-in fade-in">
            
            {/* Section A: Assigned Batch Google Meet Classes */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <Video className="w-5 h-5 text-orange-500" /> My Batch Classes & Google Meet Sessions ({studentBatches.length})
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">Live interactive lectures and mentoring sessions conducted on Google Meet for your assigned batches.</p>
                </div>
              </div>

              {studentBatches.length === 0 ? (
                <div className="glass-card rounded-3xl p-8 border border-slate-200 bg-white text-center space-y-3 shadow-sm">
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
                    <Video className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">No Batches Assigned Yet</h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Once an administrator assigns you to a course batch, your scheduled Google Meet live class links and access expiration times will appear here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {studentBatches.map((b) => (
                    <div key={b.id} className="glass-card rounded-3xl p-6 border border-slate-200 bg-white space-y-4 shadow-sm hover:shadow-md transition-all">
                      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono font-black text-indigo-600 px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200">
                              {b.id}
                            </span>
                            <span className="text-[10px] font-bold text-orange-600 px-2 py-0.5 rounded-full bg-orange-50 border border-orange-200">
                              {b.courseTitle}
                            </span>
                          </div>
                          <h3 className="text-lg font-extrabold text-slate-900 pt-1">{b.name}</h3>
                        </div>

                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono">
                          {b.status}
                        </span>
                      </div>

                      <div className="text-xs text-slate-500 font-mono">
                        Schedule: <strong>{b.startDate}</strong> – <strong>{b.endDate}</strong>
                      </div>

                      {/* Google Meet Block */}
                      {b.gmeetLink ? (
                        b.isExpired ? (
                          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 inline-block font-mono">
                              Session Ended / Link Expired
                            </span>
                            <p className="text-xs text-slate-600 pt-1">
                              This meeting link expired on <strong className="text-slate-800">{b.gmeetExpiresAt}</strong>. Please contact your instructor for the next scheduled session.
                            </p>
                          </div>
                        ) : (
                          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950 to-slate-900 text-white space-y-3 shadow-md border border-emerald-500/30">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono">
                                🟢 Live Class Active
                              </span>
                              {b.gmeetExpiresAt && (
                                <span className="text-[10px] text-emerald-300 font-bold">
                                  Valid until: {b.gmeetExpiresAt}
                                </span>
                              )}
                            </div>

                            <a
                              href={b.gmeetLink.startsWith('http') ? b.gmeetLink : `https://${b.gmeetLink}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30 transition-all cursor-pointer"
                            >
                              <Video className="w-4 h-4" />
                              <span>Join Google Meet Session 🎥</span>
                            </a>
                          </div>
                        )
                      ) : (
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500 font-medium">
                          No active Google Meet link configured for this batch yet. Your instructor will email the link before class.
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Section B: Registered Workshop Passes */}
            <div className="space-y-4 pt-4 border-t border-slate-200">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-orange-500" /> Registered Technical Workshops ({workshops.length})
              </h2>

              {workshops.length === 0 ? (
                <div className="glass-card rounded-3xl p-8 border border-slate-200 bg-white text-center space-y-3 shadow-sm">
                  <h3 className="text-base font-bold text-slate-900">No Workshop Passes</h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Register for our upcoming technical webinars to receive free workshop passes.
                  </p>
                  <Link
                    href="/workshops"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md transition-all"
                  >
                    <span>Browse Upcoming Workshops</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {workshops.map((w, idx) => (
                    <div key={idx} className="glass-card rounded-3xl p-6 border border-slate-200 bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                          {w.status}
                        </span>
                        <h3 className="text-lg font-bold text-slate-900 pt-1">{w.title}</h3>
                        <p className="text-xs text-slate-500">{w.schedule} • Lead: {w.instructor}</p>
                      </div>

                      <a
                        href={w.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 transition-colors"
                      >
                        <Video className="w-4 h-4 text-orange-400" />
                        <span>Join Workshop</span>
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 5: PROFILE */}
        {activeTab === 'profile' && (
          <div className="glass-card rounded-3xl p-8 border border-slate-200 bg-white max-w-2xl mx-auto space-y-6 shadow-sm animate-in fade-in">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-4">
              <User className="w-5 h-5 text-orange-500" /> Student Profile Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Student Full Name</span>
                <span className="text-base font-bold text-slate-900">{user?.name}</span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Registered Email</span>
                <span className="text-base font-bold text-slate-900">{user?.email}</span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Account Role</span>
                <span className="text-sm font-bold text-orange-600 uppercase font-mono">{user?.role || 'student'}</span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Member Since</span>
                <span className="text-sm font-bold text-slate-800">{user?.joinedDate || '2026'}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={handleLogout}
                className="px-6 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold transition-colors cursor-pointer"
              >
                Sign Out from Student Portal
              </button>
            </div>
          </div>
        )}

      </section>
    </div>
  );
}
