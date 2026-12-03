'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, CheckCircle2, Award, Printer, AlertCircle, Phone, Globe, Mail } from 'lucide-react';
import { api } from '../../services/api';
import Logo from '../../components/Logo';

function VerifyCertificateContent() {
  const searchParams = useSearchParams();
  const queryId = searchParams?.get('id');

  const [certId, setCertId] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [certFormat, setCertFormat] = useState('corporate');

  const runVerification = async (idToVerify) => {
    if (!idToVerify || !idToVerify.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await api.verifyCertificate(idToVerify);
      setResult(res);
    } catch (err) {
      setResult({ valid: false, message: 'Server error during certificate verification.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (queryId) {
      setCertId(queryId);
      runVerification(queryId);
    }
  }, [queryId]);

  const handleVerify = (e) => {
    e.preventDefault();
    runVerification(certId);
  };

  const handlePrint = () => {
    window.print();
  };

  const getCourseTechnologies = (courseName = '') => {
    if (courseName.toLowerCase().includes('python')) {
      return [
        'HTML5 and CSS3 Fundamentals',
        'Python 3 Programming & Core Syntax',
        'Object-Oriented Programming (OOP) Concepts',
        'File Handling & Modular Code Architecture',
        'Data Analysis with Pandas & NumPy',
        'Application Deployment & Git Workflow'
      ];
    }
    if (courseName.toLowerCase().includes('ai') || courseName.toLowerCase().includes('machine learning')) {
      return [
        'Python Programming for Data Science',
        'NumPy and Pandas Data Preprocessing',
        'Supervised & Unsupervised Machine Learning',
        'Scikit-learn Model Evaluation',
        'Deep Learning Framework (TensorFlow/Keras)',
        'Model Deployment & API Endpoints'
      ];
    }
    return [
      'HTML5 and CSS3 Fundamentals',
      'JavaScript ES6+ Programming',
      'Responsive Web Design & Tailwind CSS',
      'React.js Component Architecture',
      'Node.js & Express REST APIs',
      'SQL & Database Deployment'
    ];
  };

  return (
    <div className="space-y-12 pb-20 pt-8 bg-white min-h-[75vh]">
      
      {/* Page Header */}
      <section className="max-w-4xl mx-auto px-4 text-center space-y-4 print:hidden">
        <span className="px-4 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-bold uppercase tracking-wider border border-orange-200 inline-flex items-center gap-1.5">
          <Award className="w-3.5 h-3.5 text-orange-500" /> Credential Validation Portal
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
          Verify NOOLBYTES <span className="inline-block"><span className="text-[#FF6B00]">Certifi</span><span className="bg-gradient-to-r from-[#FF6B00] via-[#0088FF] to-[#0284C7] bg-clip-text text-transparent">cate</span></span>
        </h1>
        <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed font-medium">
          Enter an official Certificate ID (e.g., <code className="font-mono text-orange-600 font-bold bg-orange-50 px-2 py-0.5 rounded border border-orange-200 whitespace-nowrap">NB-2026-00125</code>) to instantly validate student credential authenticity.
        </p>
      </section>

      {/* Search Input Box */}
      <section className="max-w-2xl mx-auto px-4 print:hidden">
        <h2 className="sr-only">Certificate Lookup</h2>
        <form onSubmit={handleVerify} className="glass-card rounded-3xl p-3 border border-slate-200 shadow-lg bg-white flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-grow">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              required
              value={certId}
              onChange={(e) => setCertId(e.target.value)}
              placeholder="Certificate ID (e.g. NB-2026-00125)"
              className="w-full pl-11 pr-3 py-3 bg-slate-50 border border-slate-200 focus:border-orange-500 rounded-2xl text-xs sm:text-sm font-mono font-bold text-slate-900 placeholder:normal-case placeholder-slate-400 outline-none uppercase"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3.5 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold text-sm rounded-2xl shadow-md shadow-orange-500/20 transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            <span>{loading ? 'Verifying...' : 'Verify Now'}</span>
          </button>
        </form>

        <div className="mt-3 text-center text-xs text-slate-500">
          <span>Try sample Certificate ID: </span>
          <button
            type="button"
            onClick={() => { setCertId('NB-2026-00125'); runVerification('NB-2026-00125'); }}
            className="text-orange-600 font-mono font-bold hover:underline cursor-pointer"
          >
            NB-2026-00125
          </button>
        </div>
      </section>

      {/* VERIFICATION RESULT RENDERING */}
      {result && (
        <section className="max-w-4xl mx-auto px-4 animate-in fade-in">
          {result.valid ? (
            <div className="space-y-6">
              
              {/* Validation Success Badge Header */}
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm print:hidden">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-emerald-900">VERIFIED OFFICIAL NOOLBYTES CREDENTIAL</h3>
                    <p className="text-xs text-emerald-700 font-medium">This certificate is authentic, active, and officially registered in our database.</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrint}
                    className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800 transition-colors flex items-center gap-1.5 shadow-md"
                  >
                    <Printer className="w-4 h-4 text-orange-400" />
                    <span>Print PDF</span>
                  </button>
                </div>
              </div>

              {/* OFFICIAL NOOLBYTES CORPORATE LETTER TEMPLATE */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden relative font-sans text-slate-800 text-sm">
                
                {/* Dark Navy Top Header Bar */}
                <div className="bg-[#0B132B] text-white px-8 py-5 flex items-center justify-between border-b-4 border-[#FF6B00] relative">
                  <div className="flex items-center gap-3">
                    <Logo size="md" />
                    <div>
                      <span className="font-black text-xl tracking-wide text-white block">NOOLBYTES</span>
                      <span className="text-[11px] text-[#FF6B00] font-mono tracking-wider block font-bold">KNOWLEDGE • TECHNOLOGY</span>
                    </div>
                  </div>
                  <div className="hidden sm:block text-right">
                    <span className="text-xs font-mono text-[#FF6B00] font-extrabold block">OFFICIAL CERTIFICATE OF COMPLETION</span>
                    <span className="text-[10px] text-[#10B981] font-bold flex items-center justify-end gap-1 pt-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5" /> VERIFIED CREDENTIAL
                    </span>
                  </div>
                </div>

                {/* Document Body */}
                <div className="p-8 sm:p-12 space-y-6 relative min-h-[660px] flex flex-col justify-between bg-white">
                  
                  {/* Watermark */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
                    <span className="text-8xl font-black text-slate-900 tracking-widest uppercase">NOOLBYTES</span>
                  </div>

                  {/* ID & Date Header Row */}
                  <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-600 border-b border-slate-200 pb-3 relative z-10">
                    <span className="text-[#FF6B00]">CERTIFICATE ID: {result.certificate.certificateId}</span>
                    <span>Date: {result.certificate.issueDate || '04/04/2026'}</span>
                  </div>

                  {/* Centered Heading */}
                  <div className="text-center py-2 relative z-10">
                    <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 uppercase tracking-wider underline underline-offset-4 decoration-[#FF6B00]">
                      TO WHOMSOEVER IT MAY CONCERN
                    </h2>
                  </div>

                  {/* Content */}
                  <div className="space-y-4 relative z-10 text-slate-800 leading-relaxed font-medium text-sm">
                    <p className="font-bold text-slate-900 text-base">Dear {result.certificate.studentName},</p>

                    <p>
                      This is to certify that <strong>Mr./Ms. {result.certificate.studentName}</strong> successfully completed the <strong>NOOLBYTES</strong> training &amp; internship program in <strong>{result.certificate.courseName}</strong> ({result.certificate.duration || '10 Weeks'}), issued on <strong>{result.certificate.issueDate || '2026'}</strong>.
                    </p>

                    {/* Technologies (Bulleted List Format) */}
                    <div className="space-y-2 pt-2">
                      <h3 className="font-bold text-slate-900 text-base">Technologies</h3>
                      <ul className="list-disc list-inside space-y-1 pl-2 text-xs font-mono text-slate-800">
                        {getCourseTechnologies(result.certificate.courseName).map((tech, tIdx) => (
                          <li key={tIdx}>{tech}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Learning Opportunities */}
                    <div className="space-y-2 pt-2">
                      <h3 className="font-bold text-slate-900 text-base">Learning Opportunities:</h3>
                      <p className="text-xs text-slate-600">This program provided the learner with the opportunity to:</p>
                      <ul className="list-disc list-inside space-y-1 pl-2 text-xs text-slate-700 font-normal">
                        <li>Gain practical industry experience and insights into the software industry.</li>
                        <li>Develop practical skills related to <strong>{result.certificate.courseName}</strong>.</li>
                        <li>Work in a collaborative environment and expand their professional network.</li>
                      </ul>
                    </div>

                    <p className="pt-1 text-xs text-slate-600">
                      During this program, we found the learner to be sincere, hardworking, and performance-oriented.
                    </p>

                    <p className="text-xs text-slate-700">
                      We wish <strong>{result.certificate.studentName}</strong> every success in all future endeavors.
                    </p>
                  </div>

                  {/* Signoff Section */}
                  <div className="pt-6 border-t border-slate-200 flex items-end justify-between relative z-10 text-xs">
                    <div className="space-y-1">
                      <p className="font-medium text-slate-600">Yours Sincerely,</p>
                      <p className="font-bold text-slate-900 text-sm">For NOOLBYTES</p>
                      <div className="pt-2 font-serif italic text-2xl text-[#0B132B] font-bold tracking-wide">
                        M. DEEPHAN
                      </div>
                      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">LEAD INSTRUCTOR &amp; DIRECTOR</p>
                      <p className="text-[10px] italic text-slate-400 font-mono pt-1">&ldquo;System-generated credential — digitally verified by NOOLBYTES.&rdquo;</p>
                    </div>

                    <div className="text-right space-y-1 font-mono">
                      <span className="text-[11px] font-bold text-[#FF6B00] block">ID: {result.certificate.certificateId}</span>
                      <span className="text-[11px] text-[#10B981] font-black uppercase block">GRADE: {result.certificate.grade || 'EXCELLENCE'}</span>
                    </div>
                  </div>

                </div>

                {/* Dark Navy Bottom Footer Bar */}
                <div className="bg-[#0B132B] text-slate-300 px-8 py-4 border-t border-slate-800 text-xs font-mono flex flex-col sm:flex-row items-center justify-between gap-3">
                  <span className="text-[#FF6B00] font-bold">NOOLBYTES, Kovur • KNOWLEDGE × TECHNOLOGY</span>
                  <div className="flex items-center gap-5 text-xs">
                    <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-[#FF6B00]" /> +91 97909 48500</span>
                    <span className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-[#FF6B00]" /> www.noolbytes.com</span>
                    <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-[#FF6B00]" /> noolbytes.in@gmail.com</span>
                  </div>
                </div>

              </div>

            </div>
          ) : (
            <div className="p-8 rounded-3xl bg-rose-50 border border-rose-200 text-center space-y-4 shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-rose-900">Certificate Not Found</h3>
              <p className="text-rose-700 text-sm max-w-md mx-auto">{result.message}</p>
            </div>
          )}
        </section>
      )}

    </div>
  );
}

export default function CertificateVerification() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-slate-500 font-medium">Loading verification portal...</div>}>
      <VerifyCertificateContent />
    </Suspense>
  );
}
