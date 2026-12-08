'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Filter, Clock, BookOpen, Star, ArrowRight, Award, Zap, Sparkles, CheckCircle2 } from 'lucide-react';
import { COURSES } from '../../data/mockData';
import { api } from '../../services/api';
import { useModal } from '../../context/ModalContext';
import { useAuth } from '../../context/AuthContext';
import SkillAssessmentModal from '../../components/SkillAssessmentModal';

export default function Courses() {
  const { enrollInCourse, openAssessmentModal } = useModal();
  const { user } = useAuth();
  const [coursesList, setCoursesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [unlockedDiscounts, setUnlockedDiscounts] = useState({});

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    setLoading(true);
    try {
      const data = await api.getCourses();
      if (data && data.length > 0) {
        setCoursesList(data);
      } else {
        setCoursesList(COURSES);
      }
    } catch (err) {
      setCoursesList(COURSES);
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = coursesList.filter((course) => {
    const title = course.title || '';
    const desc = course.shortDescription || '';
    const tech = Array.isArray(course.technologies) ? course.technologies : [];

    const matchesSearch = title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      desc.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tech.some((t) => typeof t === 'string' && t.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesLevel = selectedLevel === 'All' || (course.level && course.level.includes(selectedLevel));

    return matchesSearch && matchesLevel;
  });

  return (
    <div className="space-y-10 pb-20 pt-8">
      {/* Page Header */}
      <section className="max-w-4xl mx-auto px-4 text-center space-y-4">
        <span className="px-4 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-bold uppercase tracking-wider border border-orange-200">
          Practical Technology Training
        </span>
        <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight">
          Explore NOOLBYTES <span className="inline-block"><span className="text-[#FF6B00]">Cour</span><span className="bg-gradient-to-r from-[#FF6B00] via-[#0088FF] to-[#0284C7] bg-clip-text text-transparent">ses</span></span>
        </h1>
        <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed font-medium">
          Industry-oriented technology programs designed to transform beginners into skilled software developers and AI engineers.
        </p>
      </section>

      {/* SINGLE TOP BANNER FOR TEST-TO-UNLOCK DISCOUNTED FEE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-6 rounded-3xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 border border-orange-400/40 relative overflow-hidden">
          <div className="flex items-center gap-4 z-10">
            <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl text-amber-200 shrink-0">
              <Zap className="w-7 h-7 animate-pulse" />
            </div>
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-extrabold uppercase tracking-wider">
                <Sparkles className="w-3 h-3 text-amber-200" /> TEST-TO-UNLOCK SCHOLARSHIP DISCOUNT
              </div>
              <h2 className="text-lg sm:text-xl font-black">Take a 15-Min Assessment &amp; Unlock Up to 40% OFF!</h2>
              <p className="text-xs sm:text-sm font-medium text-orange-100 max-w-2xl">
                Test your baseline skills to reveal your custom discounted course fee, or choose to enroll directly anytime.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 z-10 w-full md:w-auto">
            <button
              type="button"
              onClick={() => openAssessmentModal(coursesList[0] || COURSES[0])}
              className="flex-1 md:flex-none px-5 py-3 rounded-2xl bg-white text-orange-600 hover:bg-orange-50 font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2 transform hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-orange-500" />
              <span>Take Assessment</span>
            </button>
          </div>
        </div>
      </section>

      {/* Search & Filter Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-card rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-sm bg-white flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Search Input */}
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Python, Java, AI, React, SQL..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-orange-500 focus:bg-white transition-colors font-medium"
            />
          </div>

          {/* Level Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <span className="text-xs text-slate-500 font-bold mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-slate-400" /> Level:
            </span>
            {['All', 'Beginner', 'Intermediate', 'Advanced'].map((level) => (
              <button
                key={level}
                onClick={() => setSelectedLevel(level)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  selectedLevel === level
                    ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Course Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="py-20 text-center space-y-3">
            <div className="w-8 h-8 mx-auto border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs font-bold text-slate-600">Loading live course catalog from database...</p>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="text-center py-16 space-y-4">
            <p className="text-slate-600 text-lg font-medium">No courses found matching your criteria.</p>
            <button
              onClick={() => { setSearchTerm(''); setSelectedLevel('All'); }}
              className="px-4 py-2 bg-slate-100 text-orange-600 font-bold text-xs rounded-xl hover:bg-orange-50 border border-slate-200"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCourses.map((course) => {
              const unlocked = unlockedDiscounts[course.id];
              const techList = Array.isArray(course.technologies) ? course.technologies : [];
              const isEnrolled = (user?.enrolledCourses || []).some(c => c.title === course.title || c.id === (course.slug || course.id));
              return (
                <div
                  key={course.id}
                  className="glass-card glass-card-hover rounded-3xl p-6 flex flex-col justify-between border border-slate-200 bg-white space-y-6 shadow-sm hover:shadow-xl transition-all duration-300 relative group"
                >
                  <div className="space-y-4">
                    
                    {/* Level & Duration Badges */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-orange-50 text-orange-600 border border-orange-200">
                        {course.level || 'Beginner'}
                      </span>
                      <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" /> {course.duration || '10 Weeks'}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-slate-900 hover:text-orange-600 transition-colors">
                      {course.title}
                    </h3>

                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed line-clamp-3 font-normal">
                      {course.shortDescription}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {techList.map((t, idx) => (
                        <span key={idx} className="px-2.5 py-1 rounded-lg bg-slate-100 text-[11px] font-mono font-semibold text-slate-700 border border-slate-200">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* FOOTER ACTION AREA WITH BOTH TAKE TEST & ENROLL NOW BUTTONS */}
                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    
                    {/* Status / Discount Sub-Header */}
                    <div className="flex items-center justify-between">
                      {unlocked ? (
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-600">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>{unlocked.discountPercent}% Discount Unlocked: <strong className="text-emerald-700 font-black">{unlocked.finalPrice}</strong></span>
                        </div>
                      ) : (
                        <span className="text-xs font-extrabold text-orange-600 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Up to 40% OFF Available
                        </span>
                      )}
                    </div>

                    {/* Action Buttons: Details | Take Test | Enroll Now */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      <Link
                        href={`/courses/${course.slug || course.id}`}
                        className="py-2.5 px-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors text-center flex items-center justify-center"
                      >
                        Details
                      </Link>

                      <button
                        type="button"
                        onClick={() => openAssessmentModal(course)}
                        className="py-2.5 px-2 rounded-xl text-xs font-extrabold text-white bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 transition-all shadow-sm flex items-center justify-center gap-1 cursor-pointer"
                        title="Take 15-min assessment to unlock up to 40% discount"
                      >
                        <Zap className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                        <span className="truncate">Take Test</span>
                      </button>

                      {isEnrolled ? (
                        <Link
                          href="/student/dashboard"
                          className="col-span-2 sm:col-span-1 py-2.5 px-2 rounded-xl text-xs font-black text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors shadow-sm flex items-center justify-center gap-1 text-center"
                          title="You are enrolled in this course — Go to Dashboard"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span className="truncate">Enrolled</span>
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => enrollInCourse(course, unlocked || null)}
                          className="col-span-2 sm:col-span-1 py-2.5 px-2 rounded-xl text-xs font-extrabold text-white bg-slate-900 hover:bg-slate-800 transition-colors shadow-sm flex items-center justify-center gap-1 cursor-pointer"
                          title="View course details and pay online to enroll"
                        >
                          <span className="truncate">Enroll Now</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
