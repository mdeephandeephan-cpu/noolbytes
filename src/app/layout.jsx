import './globals.css';
import { Inter, Fira_Code } from 'next/font/google';
import Providers from '../components/Providers';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap'
});

const firaCode = Fira_Code({
  subsets: ['latin'],
  variable: '--font-fira-code',
  display: 'swap'
});

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://www.noolbytes.com'),
  title: {
    default: 'NOOLBYTES — Knowledge × Technology | Learn Programming, AI & Data Science',
    template: '%s | NOOLBYTES'
  },
  description:
    'NOOLBYTES is a modern technology education platform offering practical programming, AI, Data Science, and Full Stack development with 15-MCQ skill assessments and verified credentials.',
  openGraph: {
    type: 'website',
    siteName: 'NOOLBYTES',
    title: 'NOOLBYTES — Knowledge × Technology | Learn Programming, AI & Data Science',
    description:
      'Practical programming, AI, Data Science, and Full Stack development with real-world projects and verified digital certificates.',
    url: 'https://www.noolbytes.com'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NOOLBYTES — Knowledge × Technology',
    description:
      'Master Python, Java, AI, Data Science & Full Stack Development through hands-on training.'
  },
  alternates: {
    canonical: '/'
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${firaCode.variable}`}>
      <body className="bg-white text-slate-900 antialiased bg-global-pattern font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
