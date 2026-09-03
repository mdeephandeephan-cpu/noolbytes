'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { X, Send, CheckCircle, GraduationCap, Mail, MessageCircle, ExternalLink, Award, Sparkles } from 'lucide-react';
import { sendRealEmail } from '../services/emailService';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function EnrollModal({ isOpen, onClose, defaultCourse = 'Python Programming', scholarshipData = null }) {
  const { showToast } = useToast();
  const { user, addEnrolledCourse } = useAuth();
  const router = useRouter();

  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '',
    organization: '',
    course: defaultCourse,
    experienceLevel: 'Beginner',
    preferredMode: 'Live Online',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);

  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      fullName: user?.name || prev.fullName,
      email: user?.email || prev.email,
      course: defaultCourse || prev.course
    }));
  }, [defaultCourse, user]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFinishAndNavigate = () => {
    setSubmittedResult(null);
    onClose();
    router.push('/student/dashboard');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const scholarshipInfo = scholarshipData
        ? `\n[SCHOLARSHIP UNLOCKED]: ${scholarshipData.discountPercent}% Discount applied (${scholarshipData.tierName}) | Assessment Score: ${scholarshipData.score}/${scholarshipData.total} | Final Price: ${scholarshipData.finalPrice}`
        : '';

      // 1. Save enrollment in MySQL database
      await api.submitEnrollment({
        studentName: formData.fullName,
        studentEmail: formData.email,
        studentPhone: formData.phone,
        courseTitle: formData.course,
        discountApplied: scholarshipData ? `${scholarshipData.discountPercent}% OFF` : 'None',
        finalPrice: scholarshipData ? scholarshipData.finalPrice : 'Base Fee'
      });

      // 2. Add course to student account session if logged in
      if (addEnrolledCourse) {
        addEnrolledCourse(formData.course, scholarshipData);
      }

      // 3. Dispatch email to noolbytes.in@gmail.com
      const emailResult = await sendRealEmail({
        formType: scholarshipData ? 'Scholarship Course Enrollment' : 'Course Enrollment Application',
        name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        course: formData.course,
        collegeOrCompany: formData.organization || 'N/A',
        subject: `Enrollment Request: ${formData.course} (${formData.fullName}) ${scholarshipData ? `[${scholarshipData.discountPercent}% OFF]` : ''}`,
        message: `Learning Mode: ${formData.preferredMode}\nExperience: ${formData.experienceLevel}${scholarshipInfo}\nMessage: ${formData.message}`
      });

      setSubmittedResult(emailResult);
      showToast('Enrollment application saved! Redirecting to student dashboard...', 'success');
    } catch (err) {
      showToast('Error submitting application. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-white border border-slate-200 rounded-3xl shadow-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
        <button
          onClick={handleFinishAndNavigate}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-800 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {submittedResult ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900">Enrolled Successfully!</h3>
            <p className="text-slate-600 max-w-md mx-auto text-xs sm:text-sm leading-relaxed font-medium">
              Your enrollment application for <strong>{formData.course}</strong> has been saved and dispatched to <strong>noolbytes.in@gmail.com</strong>.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <a
                href={submittedResult.mailtoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 px-4 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md flex items-center justify-center gap-2"
              >
                <Mail className="w-4 h-4" />
                <span>Open Email App to Send</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              
              <a
                href={`https://wa.me/919790948500?text=Hi%20NOOLBYTES,%20I%20am%20${encodeURIComponent(formData.fullName)}%20enrolling%20in%20${encodeURIComponent(formData.course)}${scholarshipData ? `%20with%20${scholarshipData.discountPercent}%25%20Scholarship%20Discount%20(${scholarshipData.finalPrice})` : ''}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send via WhatsApp</span>
              </a>
            </div>

            <button
              onClick={handleFinishAndNavigate}
              className="mt-4 w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-2xl transition-all text-xs shadow-md"
            >
              Go to My Courses in Student Dashboard 🚀
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* SCHOLARSHIP DISCOUNT UNLOCKED BANNER */}
            {scholarshipData && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 border border-orange-200 flex items-center justify-between text-xs font-bold shadow-sm">
                <div className="flex items-center gap-2.5 text-orange-900">
                  <div className="p-2 rounded-xl bg-orange-500 text-white">
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold text-orange-600 uppercase block tracking-wider">
                      Scholarship Applied ({scholarshipData.score}/{scholarshipData.total} Correct)
                    </span>
                    <span className="text-sm font-black">{scholarshipData.discountPercent}% OFF Unlocked Fee: <span className="text-orange-600 font-black text-base">{scholarshipData.finalPrice}</span></span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-orange-500 text-white text-[10px] font-extrabold uppercase">
                  UNLOCKED
                </span>
              </div>
            )}

            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="p-3 bg-orange-50 border border-orange-200 rounded-2xl text-orange-600">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">Apply & Enroll in NOOLBYTES Course</h3>
                <p className="text-xs text-slate-500 font-medium">Saves to student account & notifies noolbytes.in@gmail.com</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  required
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="e.g. M. Deephan"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm font-medium text-slate-900 placeholder-slate-400 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="your.email@gmail.com"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm font-medium text-slate-900 placeholder-slate-400 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 97909 48500"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm font-medium text-slate-900 placeholder-slate-400 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">College / Organization</label>
                <input
                  type="text"
                  name="organization"
                  value={formData.organization}
                  onChange={handleChange}
                  placeholder="e.g. Anna University / Kovur"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm font-medium text-slate-900 placeholder-slate-400 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Target Course *</label>
                <select
                  name="course"
                  value={formData.course}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm font-medium text-slate-900 outline-none"
                >
                  <option value="Python Programming">Python Programming</option>
                  <option value="Java Programming">Java Programming</option>
                  <option value="Data Science Masterclass">Data Science Masterclass</option>
                  <option value="AI & Machine Learning Engineering">AI & Machine Learning Engineering</option>
                  <option value="Full Stack Web Development">Full Stack Web Development</option>
                  <option value="SQL & Database Engineering">SQL & Database Engineering</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Experience Level</label>
                <select
                  name="experienceLevel"
                  value={formData.experienceLevel}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm font-medium text-slate-900 outline-none"
                >
                  <option value="Beginner">Beginner (No prior coding)</option>
                  <option value="Intermediate">Intermediate (Know basics)</option>
                  <option value="Advanced">Advanced (Looking to specialize)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Learning Mode</label>
              <div className="flex gap-4 pt-1">
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="preferredMode"
                    value="Live Online"
                    checked={formData.preferredMode === 'Live Online'}
                    onChange={handleChange}
                    className="accent-orange-500"
                  />
                  <span>Live Interactive Online</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="preferredMode"
                    value="College / On-Campus Workshop"
                    checked={formData.preferredMode === 'College / On-Campus Workshop'}
                    onChange={handleChange}
                    className="accent-orange-500"
                  />
                  <span>Campus / Workshop</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Additional Message / Questions</label>
              <textarea
                name="message"
                rows="3"
                value={formData.message}
                onChange={handleChange}
                placeholder="Any specific goals or questions for our academic mentors?"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-sm font-medium text-slate-900 placeholder-slate-400 outline-none resize-none"
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold text-sm rounded-2xl shadow-md shadow-orange-500/20 transition-all flex items-center justify-center gap-2"
            >
              {submitting ? (
                <span>Enrolling & Registering Course...</span>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Submit & Go to My Courses</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
