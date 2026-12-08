'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { api } from '../../../services/api';
import { useModal } from '../../../context/ModalContext';
import { useAuth } from '../../../context/AuthContext';
import {
  Clock,
  Users,
  CheckCircle2,
  ChevronDown,
  BookOpen,
  Code,
  Sparkles,
  Zap,
  Award,
  ArrowLeft
} from 'lucide-react';

function CourseDetailsContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params?.slug;
  const actionParam = searchParams?.get('action');

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState(false);
  const [openModule, setOpenModule] = useState(0);
  const actionTriggeredRef = useRef(false);

  const { enrollInCourse, openAssessmentModal } = useModal();
  const { user } = useAuth();

  const isEnrolled = (user?.enrolledCourses || []).some(
    (c) => c.title === course?.title || c.id === slug
  );

  useEffect(() => {
    let active = true;
    async function load() {
      if (!slug) {
        setNotFoundError(true);
        setLoading(false);
        return;
      }
      setLoading(true);
      const data = await api.getCourseBySlug(slug);
      if (!active) return;
      if (!data) {
        setCourse(null);
        setNotFoundError(true);
      } else {
        setCourse(data);
        setNotFoundError(false);
      }
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, [slug]);

  // Handle redirect action triggers once after course loads
  useEffect(() => {
    if (!course || actionTriggeredRef.current) return;
    if (actionParam === 'enroll') {
      actionTriggeredRef.current = true;
      const timer = setTimeout(() => {
        enrollInCourse(course);
      }, 200);
      return () => clearTimeout(timer);
    } else if (actionParam === 'test') {
      actionTriggeredRef.current = true;
      const timer = setTimeout(() => {
        openAssessmentModal(course);
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [course, actionParam, enrollInCourse, openAssessmentModal]);

  if (loading) {
    return (
      <div className="py-24 text-center space-y-3">
        <div className="w-8 h-8 mx-auto border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium text-sm">Loading course details...</p>
      </div>
    );
  }

  if (notFoundError || !course) {
    return (
      <div className="py-24 px-4 text-center max-w-xl mx-auto space-y-5">
        <h1 className="text-3xl font-black text-slate-900">Course Not Found</h1>
        <p className="text-slate-600 text-sm font-medium">
          We couldn&apos;t find the requested course track. Browse our full catalog to explore active NOOLBYTES programs.
        </p>
        <Link
          href="/courses"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm shadow-md transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Courses</span>
        </Link>
      </div>
    );
  }

  const curriculumList = Array.isArray(course.curriculum) ? course.curriculum : [];
  const outcomesList = Array.isArray(course.outcomes) ? course.outcomes : [];
  const projectsList = Array.isArray(course.projects) ? course.projects : [];

  return (
    <div className="space-y-16 pb-20 pt-8">
      {/* Course Hero Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-card rounded-3xl p-6 sm:p-12 border border-slate-200 shadow-xl bg-gradient-to-b from-white via-orange-50/20 to-white">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            <div className="lg:col-span-2 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-3.5 py-1 rounded-full bg-orange-100 text-orange-700 border border-orange-200 text-xs font-bold uppercase">
                  {course.level}
                </span>
                <span className="text-xs text-slate-600 flex items-center gap-1 font-semibold">
                  <Clock className="w-4 h-4 text-orange-500" /> {course.duration}
                </span>
                <span className="text-xs text-slate-600 flex items-center gap-1 font-semibold">
                  <Users className="w-4 h-4 text-emerald-600" /> {course.enrolledCount}+ Enrolled
                </span>
                <span className="text-xs text-slate-600 flex items-center gap-1 font-semibold">
                  <Award className="w-4 h-4 text-amber-500" /> Verified Certificate
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                {course.title}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-medium">
                {course.overview || course.shortDescription}
              </p>

              <div className="flex flex-wrap items-center gap-6 pt-2 text-xs font-semibold text-slate-600 border-t border-slate-100">
                <div>
                  <span className="text-slate-400 block uppercase text-[10px] tracking-wider">Lead Instructor</span>
                  <span className="text-slate-900 font-bold text-sm">{course.instructor || 'M. DEEPHAN'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block uppercase text-[10px] tracking-wider">Course Modules</span>
                  <span className="text-slate-900 font-bold text-sm">{curriculumList.length} Comprehensive Modules</span>
                </div>
                <div>
                  <span className="text-slate-400 block uppercase text-[10px] tracking-wider">Batch Schedule</span>
                  <span className="text-slate-900 font-bold text-sm">{course.nextBatch || 'Upcoming Weekend Batch'}</span>
                </div>
              </div>
            </div>

            {/* Sidebar Pricing & Action Card */}
            <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200 bg-white space-y-6 shadow-md text-center">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Standard Program Fee</span>
                <div className="text-3xl sm:text-4xl font-black text-slate-900">{course.price}</div>
                <p className="text-xs text-emerald-600 font-bold">✨ Up to 40% Scholarship Discount Available</p>
              </div>

              <div className="space-y-3">
                {isEnrolled ? (
                  <Link
                    href="/student/dashboard"
                    className="w-full py-3.5 rounded-2xl text-sm font-black text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>Already Enrolled — Go to Dashboard</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => enrollInCourse(course)}
                    className="w-full py-3.5 rounded-2xl text-sm font-extrabold text-white bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 shadow-lg shadow-orange-500/25 transition-all transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    Enroll &amp; Pay Online
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => openAssessmentModal(course)}
                  className="w-full py-3 rounded-2xl text-xs font-bold text-orange-900 bg-orange-50 hover:bg-orange-100 border border-orange-200 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Zap className="w-4 h-4 text-orange-500" />
                  <span>Take Course Quiz</span>
                </button>
              </div>

              <div className="pt-2 text-xs text-slate-600 space-y-2 border-t border-slate-100 text-left font-medium">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0" />
                  <span>Live Interactive Classes & Recordings</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0" />
                  <span>3+ Real-world Capstone Projects</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0" />
                  <span>1-on-1 Mentor Support & Doubt Clearing</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Course Quiz CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 rounded-3xl bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 text-center sm:text-left">
            <span className="px-3 py-1 rounded-full bg-slate-800 text-orange-400 text-xs font-mono font-bold">
              COURSE-SPECIFIC QUIZ ASSESSMENT
            </span>
            <h2 className="text-2xl font-extrabold">Ready to test your {course.title} skills?</h2>
            <p className="text-xs text-slate-400 max-w-xl">
              Complete the course MCQ assessment to evaluate your knowledge and record your score in the student database.
            </p>
          </div>

          <button
            type="button"
            onClick={() => openAssessmentModal(course)}
            className="px-6 py-3.5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs shadow-md transition-all flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Zap className="w-4 h-4 text-amber-200" />
            <span>Start Course Quiz</span>
          </button>
        </div>
      </section>

      {/* Curriculum Accordion */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-3xl font-extrabold text-slate-900">Course Curriculum</h2>
          <p className="text-slate-600 text-sm font-medium">Comprehensive step-by-step module breakdown.</p>
        </div>

        <div className="max-w-4xl mx-auto space-y-4">
          {curriculumList.map((mod, idx) => (
            <div key={idx} className="glass-card rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-sm transition-all">
              <button
                type="button"
                aria-expanded={openModule === idx}
                onClick={() => setOpenModule(openModule === idx ? -1 : idx)}
                className="w-full p-5 flex items-center justify-between text-left font-bold text-slate-900 hover:text-orange-600 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center text-xs font-extrabold font-mono shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-base">{mod.module || mod.title}</span>
                </div>
                <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-200 shrink-0 ${openModule === idx ? 'rotate-180 text-orange-500' : ''}`} />
              </button>

              {openModule === idx && (
                <div className="px-5 pb-5 pt-2 border-t border-slate-100 space-y-3 bg-slate-50/50">
                  {mod.description && <p className="text-xs text-slate-600 font-medium">{mod.description}</p>}
                  <div className="space-y-2">
                    {(mod.lessons || mod.topics || []).map((topic, tIdx) => (
                      <div key={tIdx} className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                        <BookOpen className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                        <span>{topic}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Learning Outcomes & Projects */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass-card rounded-3xl p-8 border border-slate-200 bg-white space-y-6 shadow-sm">
            <h2 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-orange-500" /> What You Will Learn
            </h2>
            <div className="space-y-3">
              {outcomesList.map((outcome, i) => (
                <div key={i} className="flex items-start gap-3 text-sm text-slate-700 font-medium">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{outcome}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-3xl p-8 border border-slate-200 bg-white space-y-6 shadow-sm">
            <h2 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <Code className="w-6 h-6 text-sky-600" /> Real Projects Included
            </h2>
            <div className="space-y-4">
              {projectsList.map((proj, i) => (
                <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-800 text-sm">{proj}</span>
                  <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-orange-100 text-orange-700 border border-orange-200 shrink-0">
                    Capstone {i + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function CourseDetails() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-slate-500 font-medium">Loading course...</div>}>
      <CourseDetailsContent />
    </Suspense>
  );
}
