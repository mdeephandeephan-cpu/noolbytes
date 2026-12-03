'use client';

import React, { useState } from 'react';
import { X, Video, User, Phone, Mail, CheckCircle2, Calendar, Clock, Sparkles, Send, Gift } from 'lucide-react';
import { sendWorkshopEmails } from '../services/emailService';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

export default function RegisterWorkshopModal({ isOpen, onClose, event, onRegistrationComplete }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedPass, setSubmittedPass] = useState(null);
  const { showToast } = useToast();

  if (!isOpen || !event) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !email.trim()) {
      showToast('Please fill out all required fields (Name, Phone & Email).', 'error');
      return;
    }

    setSubmitting(true);

    const meetingLink = event.link || 'https://meet.google.com/noolbytes-python';

    try {
      // 1. Save workshop registration in MySQL database
      const regRes = await api.registerWorkshop({
        eventId: event.id,
        eventTitle: event.title,
        studentName: name.trim(),
        studentEmail: email.trim(),
        studentPhone: phone.trim()
      });

      if (regRes && regRes.success === false) {
        setSubmitting(false);
        showToast(regRes.message || 'Could not record workshop registration. Please try again.', 'error');
        return;
      }

      // 2. Dispatch Dual Email Notifications (To Student + To Admin noolbytes.in@gmail.com)
      await sendWorkshopEmails({
        studentName: name.trim(),
        phone: phone.trim(),
        studentEmail: email.trim(),
        workshopTitle: event.title,
        date: event.date || 'Every Sunday',
        time: event.time || '10:00 AM - 1:00 PM IST',
        meetingLink: meetingLink
      });

      const passData = {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        event: event,
        meetingLink: meetingLink
      };

      setSubmittedPass(passData);

      if (onRegistrationComplete) {
        onRegistrationComplete(event.id, passData);
      }

      showToast(`Registered for ${event.title}! Confirmation sent to ${email} & noolbytes.in@gmail.com.`, 'success');
    } catch (err) {
      showToast('Failed to complete workshop registration. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetModal = () => {
    setName('');
    setPhone('');
    setEmail('');
    setSubmittedPass(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Bar */}
        <div className="bg-slate-900 text-white p-5 px-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-orange-500" />
            <span className="font-extrabold text-sm tracking-wide text-white">WORKSHOP REGISTRATION PASS</span>
          </div>

          <button
            type="button"
            aria-label="Close registration modal"
            onClick={handleResetModal}
            className="p-1 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Workshop Details Summary Card */}
          <div className={`p-4 sm:p-5 rounded-2xl border ${event.isFreeSunday ? 'bg-orange-50/80 border-orange-300 ring-2 ring-orange-200' : 'bg-slate-50 border-slate-200'} space-y-2 relative`}>
            {event.isFreeSunday ? (
              <span className="px-3 py-0.5 rounded-full text-[10px] font-black bg-gradient-to-r from-orange-500 to-amber-500 text-white inline-flex items-center gap-1">
                <Gift className="w-3 h-3" /> 100% FREE WEEKLY SUNDAY WORKSHOP
              </span>
            ) : (
              <span className="text-[10px] font-extrabold uppercase text-orange-600 tracking-wider block">Live Online Workshop</span>
            )}

            <h3 className="text-base sm:text-lg font-black text-slate-900">{event.title}</h3>

            <div className="text-xs text-slate-600 space-y-1 font-medium pt-1 border-t border-slate-200/60">
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                <span className="font-bold text-slate-800">{event.date} • {event.time}</span>
              </div>
              <div className="flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Instructor: <strong>{event.speaker || 'M.DEEPHAN'}</strong></span>
              </div>
            </div>
          </div>

          {/* CONFIRMATION SCREEN (IF ALREADY SUBMITTED) */}
          {submittedPass ? (
            <div className="space-y-6 text-center py-2 animate-in fade-in">
              <div className="w-16 h-16 rounded-full bg-emerald-50 border-2 border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h3 className="text-2xl font-black text-slate-900">Registration Confirmed!</h3>
                <p className="text-slate-600 text-xs sm:text-sm font-medium leading-relaxed max-w-sm mx-auto">
                  Thank you, <strong>{submittedPass.name}</strong>! Your workshop pass details have been sent to your email (<strong>{submittedPass.email}</strong>) and logged with the NOOLBYTES team.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-2 text-xs font-mono text-left border border-slate-800">
                <div className="text-orange-400 font-bold flex items-center justify-between border-b border-slate-800 pb-2">
                  <span>LIVE MEETING PASS</span>
                  <span className="text-[10px] text-emerald-400">✓ ACTIVE</span>
                </div>
                <div className="text-slate-300">Name: <strong className="text-white">{submittedPass.name}</strong></div>
                <div className="text-slate-300">Phone: <strong className="text-white">{submittedPass.phone}</strong></div>
                <div className="text-slate-300">Email: <strong className="text-white">{submittedPass.email}</strong></div>
                <div className="pt-1 text-slate-400 text-[11px]">Admin Email Dispatched: <strong>noolbytes.in@gmail.com</strong></div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <a
                  href={submittedPass.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-extrabold text-xs shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2"
                >
                  <Video className="w-4 h-4" />
                  <span>Join Live Stream Meeting</span>
                </a>

                <button
                  onClick={handleResetModal}
                  className="px-5 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs border border-slate-200"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            /* REGISTRATION FORM */
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                Enter Your Contact Details to Receive Pass & Emails:
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Your Full Name *</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Priya Sundaram"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-xs font-bold text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number (WhatsApp) *</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 97909 48500"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-xs font-mono font-bold text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Student Email Address *</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-xs font-mono font-bold text-slate-900 outline-none"
                  />
                </div>
                <span className="text-[10px] text-slate-400 font-medium block pt-1">
                  * Confirmation emails will be sent to your email and registered with admin at <strong>noolbytes.in@gmail.com</strong>
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-xs rounded-2xl shadow-md shadow-orange-500/25 transition-all flex items-center justify-center gap-2 transform hover:scale-[1.01]"
              >
                {submitting ? (
                  <span>Sending Dual Confirmation Emails...</span>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Complete Workshop Registration</span>
                  </>
                )}
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
