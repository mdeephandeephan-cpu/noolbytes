'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import {
  Code,
  Terminal,
  Cpu,
  Brain,
  Rocket,
  CheckCircle2,
  Users,
  BookOpen,
  Award,
  ArrowRight,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Star,
  Layers,
  Zap,
  PenTool,
  Check,
  FolderGit2,
  Briefcase
} from 'lucide-react';
import { COURSES, PROJECTS, TESTIMONIALS, STATS } from '../data/mockData';
import { api } from '../services/api';
import { useModal } from '../context/ModalContext';
import WriteReviewModal from '../components/WriteReviewModal';
import SkillAssessmentModal from '../components/SkillAssessmentModal';

export default function Home({ onOpenEnroll }) {
  const router = useRouter();
  const { user } = useAuth();
  const { openEnrollModal, openAssessmentModal } = useModal();

  // If authenticated admin accidentally navigates back to Home page, safely redirect to /admin/dashboard
  useEffect(() => {
    let isAdmin = false;
    if (user && user.role === 'admin') {
      isAdmin = true;
    } else if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('noolbytes_user');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && parsed.role === 'admin') isAdmin = true;
        }
      } catch (e) {}
    }

    if (isAdmin) {
      router.replace('/admin/dashboard');
    }
  }, [user, router]);
  const [activePipelineStep, setActivePipelineStep] = useState(2);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [isWriteReviewOpen, setIsWriteReviewOpen] = useState(false);
  const [reviewsList, setReviewsList] = useState(TESTIMONIALS);

  const [activeAssessmentCourse, setActiveAssessmentCourse] = useState(null);
  const [unlockedDiscounts, setUnlockedDiscounts] = useState({});

  // Active step highlight for From Syntax to Success
  const [activeJourneyStep, setActiveJourneyStep] = useState(0);

  // Fetch approved reviews from API
  const loadApprovedReviews = async () => {
    try {
      const data = await api.getTestimonials();
      if (data && data.length > 0) {
        setReviewsList(data);
      }
    } catch (err) {
      console.warn('Failed to load dynamic reviews:', err);
    }
  };

  useEffect(() => {
    loadApprovedReviews();
  }, []);

  const pipeline = [
    { name: 'Python', icon: Terminal, color: 'text-amber-600 border-amber-300 bg-amber-50 shadow-amber-200' },
    { name: 'Data', icon: Layers, color: 'text-sky-600 border-sky-300 bg-sky-50 shadow-sky-200' },
    { name: 'AI', icon: Brain, color: 'text-orange-600 border-orange-400 bg-orange-50 shadow-orange-200' },
    { name: 'Build', icon: Code, color: 'text-emerald-600 border-emerald-300 bg-emerald-50 shadow-emerald-200' },
    { name: 'Innovate', icon: Rocket, color: 'text-cyan-600 border-cyan-300 bg-cyan-50 shadow-cyan-200' },
  ];

  // Auto-stepping interactive pipeline loop animation
  useEffect(() => {
    const timer = setInterval(() => {
      setActivePipelineStep((prev) => (prev + 1) % pipeline.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [pipeline.length]);

  // Testimonials Auto Slide loop animation
  useEffect(() => {
    if (reviewsList.length === 0) return;
    const timer = setInterval(() => {
      setTestimonialIndex((prev) => (prev + 1) % reviewsList.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [reviewsList.length]);

  // Auto loop through journey steps
  useEffect(() => {
    const journeyTimer = setInterval(() => {
      setActiveJourneyStep((prev) => (prev + 1) % 5);
    }, 3500);
    return () => clearInterval(journeyTimer);
  }, []);

  // Dynamic Overall Rating Calculation
  const avgRating = reviewsList.length > 0
    ? (reviewsList.reduce((acc, curr) => acc + (Number(curr.rating) || 5), 0) / reviewsList.length).toFixed(1)
    : '4.9';
  const totalReviewsCount = 100 + reviewsList.length;

  const journeySteps = [
    { key: 'SYNTAX', label: 'Syntax & Fundamentals', desc: 'Master clean coding practices, logic building, data types & control flow from day one.', icon: Code, badge: 'Step 01' },
    { key: 'LEARN', label: 'Core Engineering', desc: 'Understand Object-Oriented Programming (OOP), data structures, algorithms & database architecture.', icon: Cpu, badge: 'Step 02' },
    { key: 'BUILD', label: 'Real Projects', desc: 'Construct responsive web applications, REST APIs, machine learning models & real software systems.', icon: Terminal, badge: 'Step 03' },
    { key: 'PORTFOLIO', label: 'GitHub Portfolio', desc: 'Package verified capstone projects into a professional GitHub portfolio to showcase your skills.', icon: FolderGit2, badge: 'Step 04' },
    { key: 'CAREER', label: 'Industry Ready 🚀', desc: 'Ace technical interviews, resume building, mock assessments & job readiness.', icon: Briefcase, badge: 'Step 05' }
  ];

  const aiRoadmapNodes = [
    'Python', 'NumPy', 'Pandas', 'Matplotlib', 'SQL', 'Statistics',
    'Machine Learning', 'Scikit-learn', 'Deep Learning', 'TensorFlow', 'Keras', 'AI Projects'
  ];

  const handleScholarshipUnlocked = (courseObj, scoreResult) => {
    setUnlockedDiscounts(prev => ({
      ...prev,
      [courseObj.id]: scoreResult
    }));
  };

  const handleEnrollClick = (courseTitle = 'Python Programming') => {
    if (onOpenEnroll) {
      onOpenEnroll(courseTitle);
    } else {
      openEnrollModal(courseTitle);
    }
  };

  return (
    <div className="space-y-24 pb-20 overflow-x-hidden">
      
      {/* HERO SECTION WITH HANGING SIGN SWINGING ANIMATION */}
      <section className="relative pt-6 lg:pt-12 pb-12 overflow-hidden">
        
        {/* Animated Radial Pulse Glow Background */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[750px] h-[450px] bg-gradient-to-b from-orange-200/50 via-sky-100/30 to-transparent blur-[140px] rounded-full pointer-events-none animate-pulse-glow"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto space-y-6">
            
            {/* REALISTIC PHYSICALLY SUSPENDED HANGING SIGN */}
            <div className="flex flex-col items-center justify-center relative pt-2 z-20">
              
              {/* Swinging Parent Assembly */}
              <div className="relative inline-flex flex-col items-center animate-hanging-sign">
                
                {/* SVG Ropes Connected From Top Ceiling Pins to Sign Corners */}
                <svg
                  className="w-56 sm:w-80 h-10 sm:h-12 overflow-visible pointer-events-none"
                  viewBox="0 0 300 48"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  {/* Top Ceiling Anchor Pins */}
                  <circle cx="50" cy="2" r="3.5" fill="#0F172A" />
                  <circle cx="250" cy="2" r="3.5" fill="#0F172A" />

                  {/* Left Flexible Curved Rope */}
                  <path
                    d="M 50 2 C 55 20, 62 36, 68 46"
                    stroke="#FF6B00"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    className="drop-shadow-sm"
                  />

                  {/* Right Flexible Curved Rope */}
                  <path
                    d="M 250 2 C 245 20, 238 36, 232 46"
                    stroke="#FF6B00"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    className="drop-shadow-sm"
                  />

                  {/* Sign Corner Anchor Rings */}
                  <circle cx="68" cy="46" r="3.5" fill="#FFFFFF" stroke="#FF6B00" strokeWidth="2" />
                  <circle cx="232" cy="46" r="3.5" fill="#FFFFFF" stroke="#FF6B00" strokeWidth="2" />
                </svg>

                {/* Banner Design */}
                <div className="inline-flex items-center gap-2 px-5 sm:px-6 py-2 rounded-full bg-orange-50/90 border border-orange-200 text-orange-600 text-xs sm:text-sm font-bold uppercase tracking-wider shadow-md backdrop-blur-md -mt-1 relative">
                  <Sparkles className="w-3.5 h-3.5 text-orange-500 animate-spin" style={{ animationDuration: '6s' }} />
                  <span>NOOLBYTES = KNOWLEDGE × TECHNOLOGY</span>
                </div>

              </div>

            </div>

            {/* Entrance Animated Headline with Shimmer Text */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-[#0B132A] tracking-tight leading-[1.1] animate-fade-in-up">
              Build Your Future With{' '}
              <span className="inline-block">
                <span className="text-[#FF6B00]">Tech</span>
                <span className="animate-shimmer-text">nology</span>
              </span>
            </h1>

            {/* Animated Subheading */}
            <p className="text-xl sm:text-2xl font-bold text-[#FF6B00] tracking-wide animate-fade-in-up" style={{ animationDelay: '150ms' }}>
              Learn. Build. Innovate.
            </p>

            {/* Animated Supporting Text */}
            <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed font-medium animate-fade-in-up" style={{ animationDelay: '250ms' }}>
              Master programming, AI, Data Science, and modern technologies through practical learning, real-world projects, and industry-oriented training.
            </p>

            {/* Animated CTA Buttons */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up" style={{ animationDelay: '350ms' }}>
              <Link
                href="/courses"
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl text-base font-bold text-white bg-gradient-to-r from-[#FF6B00] to-[#EA580C] hover:from-orange-600 hover:to-amber-700 shadow-xl shadow-orange-500/25 hover:shadow-orange-500/35 transition-all transform hover:-translate-y-1 active:translate-y-0 flex items-center justify-center gap-2 group"
              >
                <span>Explore Courses</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              
              <button
                onClick={() => handleEnrollClick('Python Programming')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl text-base font-bold text-slate-800 bg-white hover:bg-slate-50 border border-slate-200 shadow-sm transition-all transform hover:-translate-y-1 active:translate-y-0 flex items-center justify-center gap-2 group cursor-pointer"
              >
                <span>Join NOOLBYTES</span>
                <Zap className="w-4 h-4 text-orange-500 group-hover:rotate-12 transition-transform" />
              </button>
            </div>
          </div>

          {/* ANIMATED PRACTICAL PIPELINE COMPONENT */}
          <div className="mt-16 max-w-5xl mx-auto animate-fade-in-up" style={{ animationDelay: '450ms' }}>
            <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xl relative overflow-hidden bg-white hover:shadow-2xl transition-all duration-500">
              
              <div className="text-xs font-bold text-slate-500 uppercase tracking-widest text-center mb-6 flex items-center justify-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                <span>NOOLBYTES INTERACTIVE PRACTICAL PIPELINE</span>
              </div>

              {/* Pipeline Step Nodes */}
              <div className="grid grid-cols-5 gap-2 sm:gap-4 relative z-10">
                {pipeline.map((step, idx) => {
                  const Icon = step.icon;
                  const isActive = activePipelineStep === idx;
                  return (
                    <button
                      key={step.name}
                      onClick={() => setActivePipelineStep(idx)}
                      className={`flex flex-col items-center p-3 sm:p-5 rounded-2xl border transition-all duration-500 ${
                        isActive
                          ? `${step.color} shadow-xl scale-105 font-bold ring-2 ring-orange-400 -translate-y-1`
                          : 'bg-slate-50 border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-800'
                      }`}
                    >
                      <Icon className={`w-6 h-6 sm:w-8 sm:h-8 mb-2 transition-transform duration-300 ${isActive ? 'animate-bounce' : ''}`} />
                      <span className="text-xs sm:text-sm font-bold">{step.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Animated Progress Bar */}
              <div className="w-full bg-slate-100 h-1.5 rounded-full mt-6 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-orange-500 via-amber-400 to-sky-500 h-full rounded-full transition-all duration-700"
                  style={{ width: `${((activePipelineStep + 1) / pipeline.length) * 100}%` }}
                ></div>
              </div>

              {/* Terminal Code Output Bar */}
              <div className="mt-4 p-4 rounded-2xl bg-slate-900 border border-slate-800 text-xs sm:text-sm font-mono text-slate-200 flex items-center justify-between shadow-inner">
                <div className="flex items-center gap-2">
                  <span className="text-orange-400 font-bold">$</span>
                  <span>noolbytes run --stage=<strong className="text-orange-400">{pipeline[activePipelineStep].name.toLowerCase()}</strong></span>
                  <span className="w-2 h-4 bg-orange-400 animate-pulse"></span>
                </div>
                <span className="text-emerald-400 font-bold hidden sm:flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Stage {activePipelineStep + 1} Active
                </span>
              </div>
            </div>
          </div>

        </div>
      </section>


      {/* BRAND INTRODUCTION SECTION */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-card glass-card-hover rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-xl bg-gradient-to-r from-orange-50/40 via-white to-sky-50/40">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-100 border border-orange-200 text-orange-700 text-xs font-bold uppercase">
                <span>Our Philosophy</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                Knowledge Meets Technology
              </h2>
              <p className="text-slate-600 text-base leading-relaxed">
                "NOOLBYTES brings together the timeless power of knowledge with the limitless possibilities of technology. From programming fundamentals to Artificial Intelligence, we help learners transform knowledge into practical skills."
              </p>
              
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="p-4 rounded-2xl bg-white border border-orange-200 shadow-sm hover:border-orange-400 transition-colors">
                  <span className="text-2xl font-black text-gradient-nool block">NOOL</span>
                  <span className="text-xs text-slate-500 uppercase tracking-wider font-bold">Knowledge, Books & Heritage</span>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-sky-200 shadow-sm hover:border-sky-400 transition-colors">
                  <span className="text-2xl font-black text-gradient-bytes block">BYTES</span>
                  <span className="text-xs text-slate-500 uppercase tracking-wider font-bold">Technology & Programming</span>
                </div>
              </div>
            </div>

            {/* Visual Formula Card */}
            <div className="flex flex-col items-center justify-center p-8 rounded-3xl bg-slate-900 text-center space-y-6 shadow-2xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-sky-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="text-xs text-slate-400 font-mono uppercase tracking-widest">
                Core Formula
              </div>
              <div className="text-3xl sm:text-5xl font-black tracking-tight text-white flex items-center justify-center gap-4">
                <span className="text-gradient-nool">NOOL</span>
                <span className="text-orange-400 animate-pulse">×</span>
                <span className="text-gradient-bytes">BYTES</span>
              </div>
              <div className="w-full h-px bg-slate-800"></div>
              <p className="text-sm font-bold text-slate-200">
                Knowledge + Technology = <span className="text-orange-400 font-extrabold">Innovation</span>
              </p>
            </div>

          </div>
        </div>
      </section>


      {/* FROM SYNTAX TO SUCCESS SECTION (PREMIUM MODERN JOURNEY PIPELINE) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* SECTION TITLE & SUBTITLE */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-100 text-orange-700 border border-orange-200 text-xs font-extrabold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5 text-orange-600" />
            <span>LEARNING ARCHITECTURE</span>
          </div>

          <h2 className="text-4xl sm:text-6xl font-black text-slate-900 tracking-tight">
            FROM{' '}
            <span className="bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 bg-clip-text text-transparent animate-pulse">
              SYNTAX
            </span>{' '}
            TO{' '}
            <span className="bg-gradient-to-r from-[#FF6B00] via-[#0088FF] to-[#0284C7] bg-clip-text text-transparent">
              SUCCESS
            </span>
          </h2>

          <p className="text-slate-600 text-base sm:text-xl font-semibold leading-relaxed">
            Learn the fundamentals. Build real projects. Become industry-ready.
          </p>
        </div>

        {/* 5-STEP JOURNEY PIPELINE CARDS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {journeySteps.map((step, idx) => {
            const Icon = step.icon;
            const isActive = activeJourneyStep === idx;
            return (
              <div
                key={step.key}
                onClick={() => setActiveJourneyStep(idx)}
                className={`glass-card glass-card-hover rounded-3xl p-6 border flex flex-col justify-between space-y-4 shadow-sm transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'border-orange-500 bg-orange-50/40 shadow-xl ring-2 ring-orange-400/50 transform -translate-y-1'
                    : 'border-slate-200 bg-white hover:border-orange-300'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                      isActive ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-600'
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {step.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-extrabold text-slate-900">{step.label}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{step.desc}</p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] font-extrabold text-orange-600 uppercase font-mono">{step.key}</span>
                  {isActive && <CheckCircle2 className="w-4 h-4 text-orange-600" />}
                </div>
              </div>
            );
          })}
        </div>

      </section>




      {/* AI & DATA SCIENCE ROADMAP NODES WITH PULSE CONNECTOR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-card rounded-3xl p-8 sm:p-12 border border-slate-200 bg-gradient-to-b from-white to-orange-50/30 shadow-xl">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
            <span className="px-3.5 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-bold uppercase border border-orange-200">
              Interactive Path
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">AI & Data Science Learning Roadmap</h2>
            <p className="text-slate-600 text-sm sm:text-base">
              Follow our structured skill flow from basic Python fundamentals up to training advanced Deep Learning models and AI capstones.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
            {aiRoadmapNodes.map((node, index) => (
              <div key={node} className="flex flex-col items-center">
                <div className="w-full p-4 rounded-2xl bg-white border border-slate-200 hover:border-orange-500 hover:bg-orange-50/60 text-center transition-all shadow-sm group transform hover:-translate-y-1">
                  <span className="text-[10px] font-bold text-orange-600 font-mono block mb-1">STEP 0{index + 1}</span>
                  <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-orange-600">{node}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/learning-paths"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm transition-all shadow-md transform hover:-translate-y-0.5"
            >
              <span>Explore All Career Learning Paths</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>


      {/* WHAT OUR STUDENTS SAY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12" id="testimonials">
        
        {/* Header & Rating Summary */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold shadow-sm">
              <div className="flex items-center gap-1 text-amber-500">
                <Star className="w-3.5 h-3.5 fill-current" />
                <Star className="w-3.5 h-3.5 fill-current" />
                <Star className="w-3.5 h-3.5 fill-current" />
                <Star className="w-3.5 h-3.5 fill-current" />
                <Star className="w-3.5 h-3.5 fill-current" />
              </div>
              <span className="font-extrabold text-slate-900">{avgRating} / 5 ⭐</span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-700 font-semibold">Based on {totalReviewsCount}+ Student Reviews</span>
            </div>

            <button
              onClick={() => setIsWriteReviewOpen(true)}
              className="px-4 py-1.5 rounded-full bg-orange-500 hover:bg-orange-600 text-white text-xs font-extrabold shadow-sm transition-all flex items-center gap-1.5 transform hover:scale-105 active:scale-95 cursor-pointer"
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>✍️ Write a Review</span>
            </button>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
            What Our Students Say
          </h2>
          <p className="text-slate-600 text-base sm:text-lg font-medium leading-relaxed">
            Real experiences and honest feedback from the Noolbytes learning community.
          </p>
        </div>

        {/* Carousel Slider Viewport with Navigation */}
        <div className="relative">
          
          {/* Navigation Arrows */}
          <div className="flex items-center justify-between absolute -top-14 right-0 gap-2">
            <button
              onClick={() => setTestimonialIndex((prev) => (prev === 0 ? reviewsList.length - 1 : prev - 1))}
              className="w-10 h-10 rounded-2xl bg-white border border-slate-200 text-slate-700 hover:text-orange-600 hover:border-orange-300 shadow-sm flex items-center justify-center transition-all active:scale-95 cursor-pointer"
              aria-label="Previous reviews"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setTestimonialIndex((prev) => (prev + 1) % reviewsList.length)}
              className="w-10 h-10 rounded-2xl bg-white border border-slate-200 text-slate-700 hover:text-orange-600 hover:border-orange-300 shadow-sm flex items-center justify-center transition-all active:scale-95 cursor-pointer"
              aria-label="Next reviews"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Responsive Cards Grid Slider */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((offset) => {
              if (reviewsList.length === 0) return null;
              const item = reviewsList[(testimonialIndex + offset) % reviewsList.length];
              return (
                <div
                  key={(item.id || offset) + '-' + offset}
                  className="glass-card glass-card-hover rounded-3xl p-8 border border-slate-200/90 bg-white flex flex-col justify-between space-y-6 shadow-sm hover:shadow-xl hover:border-orange-300 transition-all duration-300"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      {/* Star Rating */}
                      <div className="flex items-center gap-1 text-amber-400">
                        {[...Array(Number(item.rating) || 5)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-current" />
                        ))}
                      </div>

                      {/* Verified Student Badge */}
                      {item.verified !== false && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold uppercase">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Verified Student</span>
                        </span>
                      )}
                    </div>

                    {/* Review Text */}
                    <p className="text-slate-700 text-sm leading-relaxed font-medium italic">
                      "{item.testimonial}"
                    </p>
                  </div>

                  {/* Author Profile Footer */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'}
                        alt={item.name}
                        className="w-12 h-12 rounded-full object-cover ring-2 ring-orange-400/40 shadow-sm shrink-0"
                      />
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{item.name}</h4>
                        <p className="text-xs text-orange-600 font-bold">{item.course}</p>
                      </div>
                    </div>

                    {item.date && (
                      <span className="text-[10px] text-slate-400 font-mono font-medium">{item.date}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Dots / Indicators */}
          <div className="flex items-center justify-center gap-2 pt-8">
            {reviewsList.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setTestimonialIndex(idx)}
                className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                  testimonialIndex === idx ? 'bg-orange-500 w-8' : 'bg-slate-300 hover:bg-slate-400 w-2.5'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        {/* SECTION BOTTOM CALL TO ACTION */}
        <div className="rounded-3xl p-10 sm:p-14 border-2 border-orange-400/40 text-center space-y-6 relative overflow-hidden bg-gradient-to-r from-[#FF6B00] via-[#EA580C] to-[#D97706] text-white shadow-2xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 blur-3xl rounded-full pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-black/10 blur-3xl rounded-full pointer-events-none"></div>

          <div className="space-y-3 relative z-10">
            <h3 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              Ready to start your learning journey?
            </h3>
            <p className="text-orange-100 text-base sm:text-lg max-w-2xl mx-auto font-medium">
              Join Noolbytes and turn your knowledge into real-world skills.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
            <Link
              href="/courses"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl text-base font-extrabold text-slate-900 bg-white hover:bg-orange-50 shadow-xl transition-all transform hover:-translate-y-1 active:translate-y-0 flex items-center justify-center gap-2"
            >
              <span>Explore Courses</span>
              <ArrowRight className="w-5 h-5 text-orange-600" />
            </Link>
            
            <button
              onClick={() => handleEnrollClick('Python Programming')}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl text-base font-extrabold text-white bg-slate-900/80 hover:bg-slate-900 border border-slate-700 shadow-xl transition-all transform hover:-translate-y-1 active:translate-y-0 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-orange-400" />
              <span>Join Noolbytes</span>
            </button>
          </div>
        </div>

      </section>

      {/* Write a Review Modal */}
      <WriteReviewModal
        isOpen={isWriteReviewOpen}
        onClose={() => setIsWriteReviewOpen(false)}
        onReviewSubmitted={loadApprovedReviews}
      />

    </div>
  );
}
