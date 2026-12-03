'use client';

import React from 'react';
import { X, Printer, CheckCircle2, Award, Phone, Globe, Mail, ArrowLeft } from 'lucide-react';
import Logo from './Logo';

export default function AdminCertificateModal({ isOpen, onClose, certificate }) {
  React.useEffect(() => {
    if (!isOpen) return;

    // Trap browser back button while modal is open so it closes modal instead of navigating out
    window.history.pushState({ modal: 'certificate-preview' }, '', window.location.href);

    const handleModalPop = () => {
      onClose();
    };

    window.addEventListener('popstate', handleModalPop);
    return () => {
      window.removeEventListener('popstate', handleModalPop);
      if (window.history.state?.modal === 'certificate-preview') {
        window.history.back();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen || !certificate) return null;

  const handlePrint = () => {
    window.print();
  };

  const certId = certificate.id || certificate.certificateId || 'NB-2026-00101';
  const studentName = certificate.student || certificate.student_name || certificate.studentName || 'Student Name';
  const courseName = certificate.course || certificate.course_name || certificate.courseName || 'Python Programming';
  const batchName = certificate.batch || '2026-B1';
  const issueDate = certificate.date || certificate.issue_date || certificate.issueDate || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const grade = certificate.grade || 'Distinction (90%+)';

  const getCourseTechnologies = (cName = '') => {
    const name = cName.toLowerCase();
    if (name.includes('python')) {
      return [
        'Python 3 Programming & Core Syntax',
        'Object-Oriented Programming (OOP) Concepts',
        'Data Structures & Algorithms',
        'Git & Version Control Workflow',
        'File I/O & Exception Handling',
        'Capstone Projects & GitHub Portfolio'
      ];
    }
    if (name.includes('java')) {
      return [
        'Java 17 Core Architecture',
        'Collections Framework (List, Set, Map)',
        'JDBC Database Connectivity',
        'Maven Build Automation',
        'OOP Principles & Design Patterns',
        'Multithreading & Concurrency'
      ];
    }
    if (name.includes('sql') || name.includes('database')) {
      return [
        'PostgreSQL Relational Architecture',
        'Advanced SQL Joins & Aggregations',
        'Database Indexing & Optimization',
        'Stored Procedures & Functions',
        'Data Modeling & Normalization',
        'Database Security & Backup'
      ];
    }
    if (name.includes('data science')) {
      return [
        'Python & NumPy Array Computing',
        'Pandas Data Wrangling & Manipulation',
        'Matplotlib & Seaborn Data Visualization',
        'SQL for Data Analytics',
        'Applied Descriptive Statistics',
        'Exploratory Data Analysis (EDA)'
      ];
    }
    if (name.includes('ai') || name.includes('machine learning')) {
      return [
        'Python AI & Math Foundations',
        'Scikit-Learn Machine Learning Models',
        'TensorFlow & Keras Deep Learning',
        'Computer Vision with OpenCV',
        'Neural Network Architecture',
        'Model Deployment & REST API'
      ];
    }
    return [
      'HTML5 and CSS3 Fundamentals',
      'JavaScript ES6+ & DOM Manipulation',
      'Responsive Web Design & Tailwind CSS',
      'React.js Component Architecture',
      'Node.js & Express REST APIs',
      'PostgreSQL Database Integration'
    ];
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md overflow-y-auto print:p-0 print:bg-white print:static">
      
      {/* Print Specific CSS Block */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #printable-certificate-area, #printable-certificate-area * {
            visibility: visible !important;
          }
          #printable-certificate-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
            border: none !important;
          }
          @page {
            size: A4 portrait;
            margin: 0mm;
          }
        }
      `}</style>

      {/* Modal Card Wrapper */}
      <div className="relative w-full max-w-4xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden my-8 print:shadow-none print:border-none print:m-0 print:w-full">
        
        {/* Admin Action Control Header (Hidden when Printing) */}
        <div className="p-4 px-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 print:hidden">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-orange-400">
            <Award className="w-4 h-4 text-orange-500" />
            <span>ADMIN CERTIFICATE PREVIEW — ID: {certId}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border border-slate-700"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-orange-400" />
              <span>Back to Admin Dashboard</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold shadow-md shadow-orange-500/20 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print A4 / Download PDF</span>
            </button>

            <button
              type="button"
              aria-label="Close certificate preview"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="Close Preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* PRINTABLE A4 CERTIFICATE DOCUMENT CONTAINER */}
        <div id="printable-certificate-area" className="bg-white rounded-3xl overflow-hidden shadow-2xl font-sans text-slate-800 border border-slate-200 print:border-none print:shadow-none print:rounded-none">
          
          {/* Dark Navy Top Header Bar */}
          <div className="bg-[#0B132B] text-white px-8 py-5 flex items-center justify-between border-b-4 border-[#FF6B00]">
            <div className="flex items-center gap-3">
              <Logo size="md" />
              <div>
                <span className="font-black text-xl tracking-wide text-white block">NOOLBYTES</span>
                <span className="text-[11px] text-[#FF6B00] font-mono tracking-wider block font-bold">KNOWLEDGE • TECHNOLOGY</span>
              </div>
            </div>
            
            <div className="text-right">
              <span className="text-xs font-mono text-[#FF6B00] font-extrabold block">OFFICIAL CERTIFICATE OF COMPLETION</span>
              <span className="text-[10px] text-[#10B981] font-bold flex items-center justify-end gap-1 pt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> VERIFIED CREDENTIAL
              </span>
            </div>
          </div>

          {/* Document Content Body */}
          <div className="p-8 sm:p-12 space-y-6 relative min-h-[660px] bg-white">
            
            {/* Watermark Background */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
              <span className="text-8xl font-black text-slate-900 tracking-widest uppercase">NOOLBYTES</span>
            </div>

            {/* ID & Date Header Row */}
            <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-600 border-b border-slate-200 pb-3 relative z-10">
              <span className="text-[#FF6B00]">CERTIFICATE ID: {certId}</span>
              <span>Batch: {batchName} • Date: {issueDate}</span>
            </div>

            {/* Centered Heading */}
            <div className="text-center py-2 relative z-10">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 uppercase tracking-wider underline underline-offset-4 decoration-[#FF6B00]">
                TO WHOMSOEVER IT MAY CONCERN
              </h2>
            </div>

            {/* Text Paragraphs */}
            <div className="space-y-4 relative z-10 text-slate-800 leading-relaxed font-medium text-sm">
              <p className="font-bold text-slate-900 text-base">Dear {studentName},</p>

              <p>
                This is to certify that <strong>Mr./Ms. {studentName}</strong> has successfully completed the professional training & internship program at <strong>NOOLBYTES</strong> in <strong>{courseName}</strong> (Batch: <strong>{batchName}</strong>) with an overall performance grade of <strong>{grade}</strong>.
              </p>

              {/* Injected Technologies Bulleted List */}
              <div className="space-y-2 pt-2">
                <h4 className="font-bold text-slate-900 text-base">Technologies Covered:</h4>
                <ul className="list-disc list-inside space-y-1 pl-2 text-xs font-mono text-slate-800">
                  {getCourseTechnologies(courseName).map((tech, idx) => (
                    <li key={idx}>{tech}</li>
                  ))}
                </ul>
              </div>

              {/* Learning Opportunities Section */}
              <div className="space-y-2 pt-2">
                <h4 className="font-bold text-slate-900 text-base">Learning Outcomes & Industry Skills:</h4>
                <ul className="list-disc list-inside space-y-1 pl-2 text-xs text-slate-700 font-normal">
                  <li>Gained practical industry experience and hands-on code development.</li>
                  <li>Developed production-ready projects in <strong>{courseName}</strong>.</li>
                  <li>Demonstrated high technical proficiency, logic building, and problem-solving skills.</li>
                </ul>
              </div>

              <p className="pt-1 text-xs text-slate-600">
                During this training program, we found this student sincere, hardworking, and performance-oriented.
              </p>

              <p className="text-xs text-slate-700">
                We wish <strong>{studentName}</strong> all success for his/her future endeavors and career growth.
              </p>
            </div>

            {/* Signoff & Signature Section */}
            <div className="pt-6 border-t border-slate-200 flex items-end justify-between relative z-10 text-xs">
              <div className="space-y-1">
                <p className="font-medium text-slate-600">Yours Sincerely,</p>
                <p className="font-bold text-slate-900 text-sm">For NOOLBYTES</p>
                <div className="pt-2 font-serif italic text-2xl text-[#0B132B] font-bold tracking-wide">
                  M. DEEPHAN
                </div>
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">LEAD INSTRUCTOR & DIRECTOR</p>
                <p className="text-[10px] italic text-slate-400 font-mono pt-1">"System Generated Certificate — Official Verified Credential"</p>
              </div>

              <div className="text-right space-y-1 font-mono">
                <span className="text-[11px] font-bold text-[#FF6B00] block">ID: {certId}</span>
                <span className="text-[11px] text-[#10B981] font-black uppercase block">
                  GRADE: {grade.toUpperCase()}
                </span>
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
    </div>
  );
}
