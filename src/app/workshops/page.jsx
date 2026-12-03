'use client';

import React, { useState } from 'react';
import { CheckCircle2, Video, Calendar, User, Gift } from 'lucide-react';
import RegisterWorkshopModal from '../../components/RegisterWorkshopModal';
import { EVENTS } from '../../data/mockData';

export default function Workshops({ onOpenEnroll }) {
  const [selectedRegisterEvent, setSelectedRegisterEvent] = useState(null);

  const workshopTracks = [
    {
      id: 'weekly-sunday-python-free-workshop',
      title: 'Weekly Free Python Programming Online Workshop',
      duration: 'Every Sunday (10 AM - 1 PM IST)',
      date: 'Every Sunday (Weekly)',
      time: '10:00 AM - 1:00 PM IST',
      speaker: 'M. DEEPHAN',
      isFreeSunday: true,
      price: 'FREE',
      link: 'https://meet.google.com/noolbytes-python',
      topics: ['Python Syntax & Variables', 'OOP Patterns & Classes', 'Control Flow & Logic', 'Live Coding Exercises'],
      badge: '100% Free Sunday Workshop'
    },
    {
      id: 'fullstack-web-workshop',
      title: 'Full Stack React & Node Sprint',
      duration: '4-Day Weekend Sprint (20 Hours)',
      date: 'April 05, 2026',
      time: '11:00 AM - 5:00 PM IST',
      speaker: 'K. Vignesh',
      price: '₹499',
      link: 'https://meet.google.com/noolbytes-fullstack',
      topics: ['React Component State', 'Express REST APIs', 'PostgreSQL Queries', 'Live App Deployment'],
      badge: 'Web Engineering'
    },
    {
      id: 'datascience-sql-workshop',
      title: 'Practical Machine Learning & SQL Lab',
      duration: '3-Day Intensive (18 Hours)',
      date: 'April 18, 2026',
      time: '2:00 PM - 6:00 PM IST',
      speaker: 'S. Meenakshi',
      price: '₹499',
      link: 'https://meet.google.com/noolbytes-datascience',
      topics: ['NumPy & Pandas', 'Scikit-Learn Classifiers', 'Model Evaluation', 'Deploying ML Endpoint'],
      badge: 'AI & Data Science'
    }
  ];

  return (
    <div className="space-y-16 pb-20 pt-8 bg-white">
      <section className="max-w-4xl mx-auto px-4 text-center space-y-4">
        <span className="px-4 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-bold uppercase tracking-wider border border-orange-200 inline-flex items-center gap-1.5">
          <Video className="w-3.5 h-3.5 text-orange-500" /> Hands-On Intensive Bootcamps
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
          NOOLBYTES Practical <span className="inline-block"><span className="text-[#FF6B00]">Work</span><span className="bg-gradient-to-r from-[#FF6B00] via-[#0088FF] to-[#0284C7] bg-clip-text text-transparent">shops</span></span>
        </h1>
        <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed font-medium">
          Short, high-impact technical bootcamps designed to build tangible coding skills and project outputs in days.
        </p>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {workshopTracks.map((ws) => (
            <div key={ws.title} className="glass-card glass-card-hover rounded-3xl p-8 border border-slate-200 bg-white flex flex-col justify-between space-y-6 shadow-sm">
              <div className="space-y-4">
                <span className={`text-xs font-bold px-3 py-1 rounded-full border ${ws.isFreeSunday ? 'bg-orange-50 text-orange-600 border-orange-200' : 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                  {ws.badge}
                </span>
                <h3 className="text-2xl font-bold text-slate-900">{ws.title}</h3>
                <p className="text-xs font-bold text-slate-500">{ws.duration}</p>
                
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  {ws.topics.map((top) => (
                    <div key={top} className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{top}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setSelectedRegisterEvent(ws)}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 font-extrabold text-xs text-white transition-all shadow-md shadow-orange-500/20"
              >
                {ws.isFreeSunday ? 'Register Free Sunday Seat' : 'Register For Workshop'}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* REGISTRATION MODAL */}
      <RegisterWorkshopModal
        isOpen={Boolean(selectedRegisterEvent)}
        onClose={() => setSelectedRegisterEvent(null)}
        event={selectedRegisterEvent}
      />
    </div>
  );
}
