import './globals.css';
import Providers from '../components/Providers';

export const metadata = {
  title: 'NOOLBYTES — Knowledge × Technology | Learn Programming, AI & Data Science',
  description: 'NOOLBYTES is a modern technology education platform offering practical programming, AI, Data Science, and Full Stack development with 15-MCQ skill assessments and verified credentials.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body className="bg-white text-slate-900 antialiased bg-global-pattern">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
