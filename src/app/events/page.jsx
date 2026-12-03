'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { EVENTS } from '../../data/mockData';
import { Calendar, Monitor, User, CheckCircle2, Video, Sparkles, Zap, Gift } from 'lucide-react';
import RegisterWorkshopModal from '../../components/RegisterWorkshopModal';

export default function Events({ onOpenEnroll }) {
  const [activeTab, setActiveTab] = useState('Upcoming');
  const [registeredEvents, setRegisteredEvents] = useState([]);
  const [selectedRegisterEvent, setSelectedRegisterEvent] = useState(null);

  const filteredEvents = EVENTS.filter((e) => e.status === activeTab);

  const handleOpenRegisterModal = (event) => {
    setSelectedRegisterEvent(event);
  };

  const handleRegistrationCompleted = (eventId) => {
    if (!registeredEvents.includes(eventId)) {
      setRegisteredEvents([...registeredEvents, eventId]);
    }
  };

  return (
    <div className="space-y-12 pb-20 pt-8 bg-white">
      
      {/* Header */}
      <section className="max-w-4xl mx-auto px-4 text-center space-y-4">
        <span className="px-4 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-bold uppercase tracking-wider border border-orange-200 inline-flex items-center gap-1.5">
          <Video className="w-3.5 h-3.5 text-orange-500" /> Interactive Remote Workshops
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
          Online <span className="inline-block"><span className="text-[#FF6B00]">Work</span><span className="bg-gradient-to-r from-[#FF6B00] via-[#0088FF] to-[#0284C7] bg-clip-text text-transparent">shops</span></span>
        </h1>
        <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed font-medium">
          Join live interactive online workshops, hands-on coding labs, and mentor-guided technical sessions from anywhere.
        </p>
      </section>

      {/* WEEKLY SUNDAY FREE PYTHON WORKSHOP PROMINENT HIGHLIGHT BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl p-8 sm:p-10 border-2 border-orange-400/40 bg-gradient-to-r from-[#FF6B00] via-[#EA580C] to-[#D97706] text-white shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-extrabold uppercase tracking-wider border border-white/30">
              <Gift className="w-4 h-4 text-amber-200" />
              <span>100% FREE WEEKLY WORKSHOP</span>
            </div>
            
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              Free Live Python Online Workshop Every Sunday!
            </h2>
            
            <p className="text-orange-100 text-sm sm:text-base font-medium leading-relaxed">
              Every Sunday at <strong>10:00 AM IST</strong>, NOOLBYTES conducts a <strong>Free Live Python Workshop</strong>. Learn programming fundamentals, logic building, and live code examples hosted by Lead Instructor <strong>M. DEEPHAN</strong>.
            </p>
          </div>

          <div className="shrink-0 flex flex-col items-center sm:items-end gap-3">
            <div className="px-4 py-2 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-center">
              <span className="text-xs font-mono text-amber-200 font-extrabold block">RECURRING SCHEDULE</span>
              <span className="text-lg font-bold text-white block">Every Sunday @ 10 AM</span>
            </div>
            
            <button
              type="button"
              onClick={() => handleOpenRegisterModal(EVENTS[0])}
              className="px-8 py-4 rounded-2xl bg-white hover:bg-orange-50 text-slate-900 font-extrabold text-sm shadow-xl transition-all transform hover:-translate-y-1 active:translate-y-0 flex items-center gap-2 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-orange-500" />
              <span>Register Free Sunday Seat</span>
            </button>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="flex justify-center gap-4 border-b border-slate-200 pb-4">
          {['Upcoming', 'Past'].map((tab) => (
            <button
              type="button"
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                activeTab === tab
                  ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              {tab} Online Workshops
            </button>
          ))}
        </div>
      </section>

      {/* Online Workshops Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredEvents.map((event) => {
            const isRegistered = registeredEvents.includes(event.id);
            return (
              <div key={event.id} className={`glass-card rounded-3xl overflow-hidden border bg-white flex flex-col justify-between shadow-sm relative ${event.isFreeSunday ? 'border-2 border-orange-400 ring-2 ring-orange-200' : 'border-slate-200'}`}>
                <div className="space-y-4">
                  <div className="h-52 overflow-hidden relative">
                    <Image
                      src={event.image}
                      alt={event.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover"
                    />
                    
                    {event.isFreeSunday ? (
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-black bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg flex items-center gap-1.5">
                        <Gift className="w-3.5 h-3.5" /> FREE SUNDAY WORKSHOP
                      </span>
                    ) : (
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-slate-900/90 text-orange-400 border border-slate-700 backdrop-blur-md flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                        Online Workshop
                      </span>
                    )}

                    <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-black bg-slate-900 text-white border border-slate-700">
                      {event.price}
                    </span>
                  </div>

                  <div className="p-6 space-y-4">
                    <h3 className="text-2xl font-bold text-slate-900">{event.title}</h3>
                    <p className="text-slate-600 text-sm leading-relaxed font-normal">{event.description}</p>

                    <div className="space-y-2 pt-2 text-xs text-slate-600 border-t border-slate-100 font-medium">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-orange-500" />
                        <span className="font-bold text-slate-900">{event.date} • {event.time}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Monitor className="w-4 h-4 text-sky-600" />
                        <span className="font-bold text-slate-800">{event.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-emerald-600" />
                        <span>Instructor: {event.speaker}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-0">
                  {event.status === 'Upcoming' ? (
                    <button
                      onClick={() => handleOpenRegisterModal(event)}
                      className={`w-full py-3 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                        isRegistered
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 font-extrabold'
                          : event.isFreeSunday
                          ? 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-lg shadow-orange-500/25'
                          : 'bg-orange-500 hover:bg-orange-600 text-white shadow-md shadow-orange-500/20'
                      }`}
                    >
                      {isRegistered ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>✓ Registered — Pass Active</span>
                        </>
                      ) : event.isFreeSunday ? (
                        <span>Register Free Sunday Python Workshop</span>
                      ) : (
                        <span>Register For Live Workshop</span>
                      )}
                    </button>
                  ) : (
                    <div className="py-2.5 text-center text-xs font-bold text-slate-600 bg-slate-100 rounded-2xl border border-slate-200">
                      Workshop Concluded (Video Recording in Student Portal)
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* REGISTRATION MODAL */}
      <RegisterWorkshopModal
        isOpen={Boolean(selectedRegisterEvent)}
        onClose={() => setSelectedRegisterEvent(null)}
        event={selectedRegisterEvent}
        onRegistrationComplete={handleRegistrationCompleted}
      />
    </div>
  );
}
