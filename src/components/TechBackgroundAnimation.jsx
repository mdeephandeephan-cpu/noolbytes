'use client';

import React from 'react';

export default function TechBackgroundAnimation() {
  const bgElements = [
    // 1010 Bytes Numbers
    { text: '1010', top: '8%', left: '4%', size: 'text-2xl sm:text-3xl', color: 'text-orange-500/20', delay: '0s', duration: '14s' },
    { text: '</>', top: '15%', left: '88%', size: 'text-3xl sm:text-4xl', color: 'text-amber-500/25', delay: '2s', duration: '16s' },
    { text: '101010', top: '28%', left: '12%', size: 'text-xl sm:text-2xl', color: 'text-sky-500/20', delay: '1s', duration: '18s' },
    { text: '</>', top: '42%', left: '6%', size: 'text-4xl sm:text-5xl', color: 'text-orange-600/25', delay: '4s', duration: '15s' },
    { text: '{ }', top: '22%', left: '75%', size: 'text-3xl', color: 'text-slate-400/20', delay: '3s', duration: '17s' },
    { text: '1010', top: '54%', left: '92%', size: 'text-3xl sm:text-4xl', color: 'text-orange-500/25', delay: '5s', duration: '13s' },
    { text: '=>', top: '65%', left: '10%', size: 'text-2xl', color: 'text-amber-500/20', delay: '2s', duration: '19s' },
    { text: '</>', top: '78%', left: '82%', size: 'text-3xl sm:text-4xl', color: 'text-orange-500/30', delay: '0.5s', duration: '14s' },
    { text: '010101', top: '84%', left: '18%', size: 'text-2xl', color: 'text-sky-600/20', delay: '3.5s', duration: '16s' },
    { text: '1010', top: '38%', left: '50%', size: 'text-xl sm:text-2xl', color: 'text-orange-400/15', delay: '1.5s', duration: '20s' },
    { text: '[ ]', top: '72%', left: '48%', size: 'text-2xl', color: 'text-slate-500/15', delay: '4.5s', duration: '15s' },
    { text: '</>', top: '92%', left: '60%', size: 'text-3xl', color: 'text-orange-500/25', delay: '2.5s', duration: '17s' },
    { text: '1010', top: '96%', left: '8%', size: 'text-2xl sm:text-3xl', color: 'text-amber-600/20', delay: '1s', duration: '13s' }
  ];

  return (
    <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none">
      {bgElements.map((elem, idx) => (
        <span
          key={idx}
          className={`absolute font-mono font-black tracking-widest ${elem.size} ${elem.color} animate-tech-float`}
          style={{
            top: elem.top,
            left: elem.left,
            animationDelay: elem.delay,
            animationDuration: elem.duration
          }}
        >
          {elem.text}
        </span>
      ))}
    </div>
  );
}
