import React from 'react';
import Image from 'next/image';
import { BookOpen, Cpu, Sparkles, Shield, Rocket, Target, Award, CheckCircle2, Mail } from 'lucide-react';

export const metadata = {
  title: 'About Us — The NOOLBYTES Story',
  description: 'Learn how NOOLBYTES bridges foundational knowledge and practical technology through hands-on Python, AI, Data Science, and Full Stack training.',
  alternates: { canonical: '/about' }
};

export default function About() {
  return (
    <div className="space-y-16 pb-20 pt-8 bg-white">
      {/* Header */}
      <section className="max-w-4xl mx-auto px-4 text-center space-y-4">
        <span className="px-4 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-bold uppercase tracking-wider border border-orange-200">
          Our Philosophy
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
          About <span className="inline-block"><span className="text-[#FF6B00]">NOOL</span><span className="bg-gradient-to-r from-[#FF6B00] via-[#0088FF] to-[#0284C7] bg-clip-text text-transparent">BYTES</span></span>
        </h1>
        <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed font-medium">
          Combining the timeless wisdom of knowledge with the cutting-edge power of technology to train the next generation of engineers and innovators.
        </p>
      </section>

      {/* Concept Breakdown */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass-card rounded-3xl p-8 border border-orange-200 bg-white space-y-4 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600 border border-orange-200">
              <BookOpen className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black text-gradient-nool">NOOL — Knowledge & Heritage</h2>
            <p className="text-slate-600 text-sm leading-relaxed font-medium">
              Derived from the traditional root word for books, learning, and wisdom, "NOOL" embodies deep foundational knowledge, analytical thinking, and structured education that stands the test of time.
            </p>
          </div>

          <div className="glass-card rounded-3xl p-8 border border-sky-200 bg-white space-y-4 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 flex items-center justify-center text-sky-600 border border-sky-200">
              <Cpu className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black text-gradient-bytes">BYTES — Technology & Digital Innovation</h2>
            <p className="text-slate-600 text-sm leading-relaxed font-medium">
              Representing digital data, software engineering, artificial intelligence, and computing power, "BYTES" symbolizes modern practical execution and real-world technology building.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-card rounded-3xl p-8 sm:p-12 border border-slate-200 bg-gradient-to-r from-orange-50/40 via-white to-sky-50/40 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-4">
              <h3 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-orange-500" /> Our Mission
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed font-medium">
                To democratize practical computer science and AI education by providing affordable, mentor-guided, hands-on learning pathways that transform students into job-ready software developers and technical leaders.
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                <Shield className="w-5 h-5 text-sky-600" /> Our Vision
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed font-medium">
                To build a premier technology startup and learning ecosystem recognized globally for excellence in practical training, verifiable certifications, open-source projects, and industry innovation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* THE NOOLBYTES STORY (REPLACED THE PEOPLE BEHIND NOOLBYTES) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12" id="story">
        
        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="px-4 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-extrabold uppercase tracking-wider border border-orange-200">
            OUR JOURNEY
          </span>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
            The <span className="text-[#FF6B00]">NOOLBYTES</span> Story
          </h2>
          <p className="text-slate-600 text-base sm:text-lg font-medium leading-relaxed">
            How a passion for technology and traditional knowledge evolved into a modern tech learning ecosystem.
          </p>
        </div>

        {/* Narrative & Founder Spotlight Card */}
        <div className="glass-card rounded-3xl p-8 sm:p-12 border border-slate-200 bg-white shadow-xl space-y-10">
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-center">
            
            {/* Founder Spotlight Card */}
            <div id="team" className="lg:col-span-1 p-8 rounded-3xl bg-gradient-to-b from-orange-50 via-white to-orange-50/40 border-2 border-orange-200 text-center space-y-6 shadow-md relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-orange-200/40 rounded-full blur-xl pointer-events-none"></div>

              <div className="relative inline-block mx-auto">
                <Image
                  src="/images/deephan.jpg"
                  alt="M. DEEPHAN - Founder & Director"
                  width={128}
                  height={128}
                  className="w-32 h-32 rounded-full object-cover mx-auto ring-4 ring-orange-400 shadow-md"
                />
                <span className="absolute bottom-1 right-1 px-2 py-0.5 rounded-full bg-orange-500 text-white text-[10px] font-black uppercase tracking-wider shadow-sm">
                  FOUNDER
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-2xl font-black text-slate-900">M. DEEPHAN</h3>
                <p className="text-xs font-extrabold text-orange-600 uppercase tracking-wider">
                  Lead Instructor & Director
                </p>
              </div>

              <p className="text-slate-600 text-xs leading-relaxed italic font-medium">
                "We founded NOOLBYTES to give every student the opportunity to master real programming and AI skills without getting lost in abstract theory."
              </p>

              <div className="pt-2 flex items-center justify-center gap-3">
                <a
                  href="mailto:noolbytes.in@gmail.com"
                  className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Contact Director</span>
                </a>
              </div>
            </div>

            {/* Story Paragraphs */}
            <div className="lg:col-span-2 space-y-6 text-slate-700 text-sm sm:text-base leading-relaxed font-medium">
              
              <div className="space-y-2">
                <h4 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Rocket className="w-5 h-5 text-orange-500" />
                  Bridging the Knowledge-Technology Gap
                </h4>
                <p>
                  NOOLBYTES began with a simple yet transformative observation in technical education: traditional curricula often focused heavily on theoretical memorization, leaving students struggling to build actual production-ready software when entering the industry.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Target className="w-5 h-5 text-sky-600" />
                  The Meaning Behind the Name
                </h4>
                <p>
                  The name <strong>NOOLBYTES</strong> reflects our dual core identity. <strong>NOOL</strong> (derived from the classical root for books, wisdom, and structured learning) represents foundational knowledge. <strong>BYTES</strong> represents modern software engineering, artificial intelligence, and digital computing. Together, <strong>NOOLBYTES = KNOWLEDGE × TECHNOLOGY</strong>.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Award className="w-5 h-5 text-emerald-600" />
                  From Classroom Labs to Verified Credentials
                </h4>
                <p>
                  Today, NOOLBYTES provides comprehensive training tracks across Python, Java, Data Science, AI & Machine Learning, Full Stack Web Development, and Database Engineering. Every course combines live online interactive masterclasses, hands-on coding labs, custom MySQL database progress tracking, and verifiable QR digital certificates signed by our Lead Instructor.
                </p>
              </div>

            </div>

          </div>

          {/* Key Milestones Grid */}
          <div className="pt-8 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4">
            
            <div className="p-5 rounded-2xl bg-orange-50/60 border border-orange-200 space-y-2">
              <span className="text-2xl font-black text-orange-600 font-mono block">100%</span>
              <h5 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">Practical Learning</h5>
              <p className="text-xs text-slate-600">Every concept is taught through real code & live capstone building.</p>
            </div>

            <div className="p-5 rounded-2xl bg-sky-50/60 border border-sky-200 space-y-2">
              <span className="text-2xl font-black text-sky-600 font-mono block">6+</span>
              <h5 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">Core Tech Tracks</h5>
              <p className="text-xs text-slate-600">Python, Java, AI, Data Science, Full Stack & SQL Engineering.</p>
            </div>

            <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-2">
              <span className="text-2xl font-black text-emerald-600 font-mono block">Verified</span>
              <h5 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">Digital Credentials</h5>
              <p className="text-xs text-slate-600">Official certificate engine with live ID verification & QR codes.</p>
            </div>

          </div>

        </div>

      </section>
    </div>
  );
}
