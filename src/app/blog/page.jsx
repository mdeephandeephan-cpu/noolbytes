import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { BLOG_POSTS } from '../../data/mockData';
import { Calendar, User, ArrowRight } from 'lucide-react';

export const metadata = {
  title: 'Tech Blog & Knowledge Hub',
  description: 'Technical articles, programming roadmaps, and AI engineering guides by NOOLBYTES instructors.',
  alternates: { canonical: '/blog' }
};

export default function Blog() {
  return (
    <div className="space-y-16 pb-20 pt-8">
      <section className="max-w-4xl mx-auto px-4 text-center space-y-4">
        <span className="px-4 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-bold uppercase tracking-wider border border-orange-200">
          Knowledge Hub
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
          NOOLBYTES <span className="inline-block"><span className="text-[#FF6B00]">Tech</span><span className="bg-gradient-to-r from-[#FF6B00] via-[#0088FF] to-[#0284C7] bg-clip-text text-transparent"> Blog</span></span>
        </h1>
        <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed font-medium">
          Technical articles, tutorial guides, programming benchmarks, and AI industry insights written by instructors and guest developers.
        </p>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="sr-only">Latest Technical Articles</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {BLOG_POSTS.map((post) => (
            <article key={post.id} className="glass-card glass-card-hover rounded-3xl p-6 border border-slate-200 bg-white space-y-6 shadow-sm flex flex-col justify-between">
              <div className="space-y-4">
                <div className="h-48 overflow-hidden rounded-2xl relative">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover"
                  />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-slate-900/80 text-orange-400 backdrop-blur-md">
                    {post.category}
                  </span>
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-500 font-medium">
                  <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-orange-500" /> {post.date}</span>
                  <span className="flex items-center gap-1"><User className="w-3.5 h-3.5 text-sky-600" /> {post.author}</span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 hover:text-orange-600 transition-colors">
                  <Link href={`/blog/${post.id}`}>{post.title}</Link>
                </h3>
                <p className="text-slate-600 text-xs leading-relaxed font-normal line-clamp-3">
                  {post.summary || post.excerpt}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">{post.readTime}</span>
                <Link
                  href={`/blog/${post.id}`}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-orange-600 bg-orange-50 hover:bg-orange-100 transition-colors flex items-center gap-1"
                >
                  <span>Read Article</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
