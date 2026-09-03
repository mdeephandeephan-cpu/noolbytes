'use client';

import React, { useState } from 'react';
import { Briefcase, Cpu, Zap, CheckCircle2, Send } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function CorporateTraining() {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    designation: 'Engineering Lead',
    trainingRequirement: 'Full Stack & Microservices Upskilling',
    teamSize: '10 - 25 Developers',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await api.submitCorporateTraining(formData);
    setSubmitting(false);

    if (res && res.success) {
      showToast('Your Corporate Training request has been submitted & saved to database!', 'success');
      setFormData({
        name: '',
        email: '',
        phone: '',
        company: '',
        designation: 'Engineering Lead',
        trainingRequirement: 'Full Stack & Microservices Upskilling',
        teamSize: '10 - 25 Developers',
        message: ''
      });
    } else {
      showToast(res?.message || 'Failed to submit corporate request.', 'error');
    }
  };

  return (
    <div className="space-y-16 pb-20 pt-8">
      <section className="max-w-4xl mx-auto px-4 text-center space-y-4">
        <span className="px-4 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-bold uppercase tracking-wider border border-orange-200">
          Enterprise Upskilling
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
          Corporate <span className="inline-block"><span className="text-[#FF6B00]">Training</span><span className="bg-gradient-to-r from-[#FF6B00] via-[#0088FF] to-[#0284C7] bg-clip-text text-transparent"> & Solutions</span></span>
        </h1>
        <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed font-medium">
          Customized technical training programs for software teams, upskilling developers in modern frameworks, AI, and Cloud Architecture.
        </p>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              title: 'Full Stack & Cloud Architecture',
              desc: 'Train engineering teams on microservices, React, Node.js, and containerized cloud deployment.',
              icon: Briefcase
            },
            {
              title: 'AI & Data Engineering Upskilling',
              desc: 'Practical modules on Python array computing, Machine Learning models, and LLM REST integration.',
              icon: Cpu
            },
            {
              title: 'Custom Technical Bootcamps',
              desc: 'Tailored technology workshops structured around your organization’s tech stack and internal tools.',
              icon: Zap
            }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="glass-card rounded-3xl p-8 border border-slate-200 bg-white space-y-4 shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center border border-orange-200">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">{item.title}</h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-medium">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Corporate Training Form */}
      <section className="max-w-4xl mx-auto px-4">
        <div className="glass-card rounded-3xl p-8 sm:p-10 border border-slate-200 bg-white space-y-8 shadow-xl">
          <div className="text-center space-y-2 border-b border-slate-100 pb-6">
            <h3 className="text-2xl font-black text-slate-900">Request Corporate Training Program</h3>
            <p className="text-xs text-slate-500 font-medium">Submit your enterprise training requirements and our solutions director will connect with you.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Your Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Ramesh V"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Corporate Email Address *</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="name@company.com"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 97909 48500"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Company / Organization *</label>
                <input
                  type="text"
                  required
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  placeholder="e.g. TCS / Cognizant / Tech Startup"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Designation</label>
                <input
                  type="text"
                  value={formData.designation}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                  placeholder="Engineering Lead / HR Manager"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Training Requirement</label>
                <input
                  type="text"
                  value={formData.trainingRequirement}
                  onChange={(e) => setFormData({ ...formData, trainingRequirement: e.target.value })}
                  placeholder="React, Microservices, Python AI"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Team Size</label>
                <select
                  value={formData.teamSize}
                  onChange={(e) => setFormData({ ...formData, teamSize: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none focus:border-orange-500"
                >
                  <option value="1 - 5 Developers">1 - 5 Developers</option>
                  <option value="5 - 10 Developers">5 - 10 Developers</option>
                  <option value="10 - 25 Developers">10 - 25 Developers</option>
                  <option value="25 - 50 Developers">25 - 50 Developers</option>
                  <option value="50+ Enterprise Team">50+ Enterprise Team</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Message & Specific Requirements</label>
              <textarea
                rows={3}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Preferred training duration, schedule, or tech stack details..."
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 outline-none focus:border-orange-500"
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-extrabold text-xs rounded-2xl shadow-md shadow-orange-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Submitting Request...' : 'Submit Corporate Training Inquiry'}</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
