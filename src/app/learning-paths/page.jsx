'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { LEARNING_PATHS } from '../../data/mockData';
import { Clock, ArrowRight, BookOpen } from 'lucide-react';

export default function LearningPaths({ onOpenEnroll }) {
  const router = useRouter();

  const getCourseDetailsForPath = (pathId) => {
    switch (pathId) {
      case 'python-developer':
        return { slug: 'python-programming', title: 'Python Programming' };
      case 'ai-engineer':
        return { slug: 'ai-machine-learning', title: 'AI & Machine Learning Engineering' };
      case 'full-stack-developer':
        return { slug: 'full-stack-development', title: 'Full Stack Web Development' };
      default:
        return { slug: 'python-programming', title: 'Python Programming' };
    }
  };

  const handleStartPath = (pathId) => {
    const courseDetails = getCourseDetailsForPath(pathId);
    router.push(`/courses/${courseDetails.slug}`);
  };

  const handleQuickEnroll = (pathId) => {
    const courseDetails = getCourseDetailsForPath(pathId);
    if (onOpenEnroll) {
      onOpenEnroll(courseDetails.title);
    } else {
      router.push(`/courses/${courseDetails.slug}`);
    }
  };

  return (
    <div className="space-y-16 pb-20 pt-8">
      <section className="max-w-4xl mx-auto px-4 text-center space-y-4">
        <span className="px-4 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-bold uppercase tracking-wider border border-orange-200">
          Career Roadmaps
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
          Structured <span className="inline-block"><span className="text-[#FF6B00]">Learning</span><span className="bg-gradient-to-r from-[#FF6B00] via-[#0088FF] to-[#0284C7] bg-clip-text text-transparent"> Paths</span></span>
        </h1>
        <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed font-medium">
          Clear, step-by-step technical roadmaps designed to take you from foundational syntax to industry job readiness.
        </p>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {LEARNING_PATHS.map((path) => {
          const courseDetails = getCourseDetailsForPath(path.id);
          return (
            <div key={path.id} className="glass-card rounded-3xl p-8 sm:p-12 border border-slate-200 space-y-8 bg-white shadow-xl">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
                <div className="space-y-2">
                  <span className="text-xs font-extrabold text-orange-600 uppercase tracking-widest">{path.role}</span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{path.title}</h2>
                  <p className="text-slate-600 text-sm max-w-2xl font-normal">{path.description}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-bold px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-orange-500" /> {path.duration}
                  </span>
                  
                  <button
                    onClick={() => handleStartPath(path.id)}
                    className="px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-orange-500/20 transition-all flex items-center gap-2 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                  >
                    <span>Start Path</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handleQuickEnroll(path.id)}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 text-orange-400" />
                    <span>Apply / Enroll</span>
                  </button>
                </div>
              </div>

              {/* Step-by-Step Interactive Node Tree */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Step-by-Step Curriculum Roadmap</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  {path.roadmap.map((step) => (
                    <div
                      key={step.step}
                      onClick={() => handleStartPath(path.id)}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 relative group hover:border-orange-400 hover:bg-orange-50/40 transition-all shadow-sm cursor-pointer"
                    >
                      <span className="text-[10px] font-bold text-orange-600 font-mono">0{step.step}.</span>
                      <h4 className="text-xs font-bold text-slate-900 group-hover:text-orange-600 transition-colors">{step.title}</h4>
                      <p className="text-[11px] text-slate-600 leading-tight font-normal">{step.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Skills & Technologies */}
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="text-xs font-bold text-slate-500 mr-2 self-center">Technologies:</span>
                {path.technologies.map((tech) => (
                  <span key={tech} className="px-3 py-1 rounded-xl bg-slate-100 text-xs font-mono font-bold text-slate-700 border border-slate-200">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
