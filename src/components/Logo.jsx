import React from 'react';
import Link from 'next/link';

export default function Logo({ size = 'md', showText = true, className = '', href = '/' }) {
  // Dimensions
  const sizes = {
    sm: { icon: 'h-7 w-7', text: 'text-lg' },
    md: { icon: 'h-9 w-9', text: 'text-2xl' },
    lg: { icon: 'h-12 w-12', text: 'text-3xl' },
    xl: { icon: 'h-16 w-16', text: 'text-4xl' },
  };

  const currentSize = sizes[size] || sizes.md;

  return (
    <Link href={href} aria-label="NOOLBYTES" className={`inline-flex items-center gap-2.5 group cursor-pointer ${className}`}>
      {/* SVG Icon representing the Logo: Book Scroll + Circuit Tree + </> Code */}
      <div className={`relative flex items-center justify-center ${currentSize.icon}`}>
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
          {/* Scroll / Book Body (Knowledge - Nool) */}
          <path
            d="M15 70 C 15 50, 30 40, 50 45 C 70 40, 85 50, 85 70 C 85 75, 70 65, 50 70 C 30 65, 15 75, 15 70 Z"
            fill="url(#scrollGradient)"
            stroke="#D97706"
            strokeWidth="2"
          />
          {/* Book Roll Left Wood */}
          <rect x="8" y="25" width="10" height="50" rx="3" fill="#B45309" stroke="#78350F" strokeWidth="2" />
          <path d="M13 25 V75" stroke="#FDE68A" strokeWidth="1" strokeDasharray="2 2" />

          {/* Book Left Page */}
          <path d="M18 30 Q 34 22 50 28 V 68 Q 34 62 18 70 Z" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
          
          {/* Orange Ribbon Bookmark */}
          <path d="M30 25 V45 L35 40 L40 45 V26" fill="#F97316" />

          {/* Book Right Page (Digital Transformation) */}
          <path d="M50 28 Q 66 22 82 30 V 70 Q 66 62 50 68 Z" fill="#F0F9FF" stroke="#0284C7" strokeWidth="1.5" />

          {/* Circuit Nodes & Tree (Technology - Bytes) */}
          <path d="M60 48 H72 V32 H78" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
          <circle cx="78" cy="32" r="3" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.5" />
          
          <path d="M65 52 V36 H75" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="75" cy="36" r="2.5" fill="#38BDF8" />

          {/* Code Symbol </> inside Circuit */}
          <path d="M58 42 L54 46 L58 50" stroke="#0369A1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M63 51 L67 41" stroke="#F97316" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M70 42 L74 46 L70 50" stroke="#0369A1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Floating Digital Pixel Bytes */}
          <rect x="76" y="24" width="4" height="4" fill="#F97316" />
          <rect x="82" y="28" width="4" height="4" fill="#0284C7" />
          <rect x="78" y="44" width="5" height="5" fill="#F59E0B" />
          <rect x="84" y="40" width="4" height="4" fill="#38BDF8" />

          {/* Gradients */}
          <defs>
            <linearGradient id="scrollGradient" x1="15" y1="40" x2="85" y2="75" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#78350F" />
              <stop offset="50%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#0369A1" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Brand Typography matching uploaded logo: Nool (Orange) + bytes (Blue) */}
      {showText && (
        <span aria-hidden="true" className={`font-bold tracking-tight ${currentSize.text} leading-none flex items-center`}>
          <span className="text-[#F97316] font-extrabold group-hover:text-[#FB923C] transition-colors">Nool</span>
          <span className="text-[#0284C7] font-bold group-hover:text-[#38BDF8] transition-colors">bytes</span>
        </span>
      )}
    </Link>
  );
}
