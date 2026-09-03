'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '../../../services/api';
import { Calendar, User, ArrowLeft, Clock, Share2, BookOpen } from 'lucide-react';

export default function BlogPostDetails() {
  const params = useParams();
  const id = params?.id;
  const [post, setPost] = useState(null);

  useEffect(() => {
    async function load() {
      if (id) {
        const posts = await api.getBlogPosts();
        const found = posts.find((p) => p.id === id || String(p.id) === String(id));
        setPost(found || posts[0]);
      }
    }
    load();
  }, [id]);

  if (!post) {
    return <div className="py-20 text-center text-slate-500 font-medium">Loading blog article...</div>;
  }

  return (
    <div className="space-y-12 pb-20 pt-8 max-w-4xl mx-auto px-4">
      <Link
        href="/blog"
        className="inline-flex items-center gap-2 text-xs font-bold text-orange-600 hover:text-orange-700 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Knowledge Hub</span>
      </Link>

      <div className="space-y-6">
        <span className="px-3.5 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-bold uppercase border border-orange-200">
          {post.category}
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 leading-tight">
          {post.title}
        </h1>

        <div className="flex items-center gap-6 text-xs text-slate-500 font-medium pb-6 border-b border-slate-200">
          <span className="flex items-center gap-1.5"><User className="w-4 h-4 text-orange-500" /> {post.author}</span>
          <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-sky-600" /> {post.date}</span>
          <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-emerald-600" /> {post.readTime}</span>
        </div>
      </div>

      <div className="h-96 rounded-3xl overflow-hidden shadow-xl border border-slate-200">
        <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
      </div>

      <div className="prose prose-slate max-w-none text-slate-700 text-base leading-relaxed space-y-6 font-normal">
        <p className="text-lg font-bold text-slate-900 leading-relaxed border-l-4 border-orange-500 pl-4 py-1">
          {post.excerpt}
        </p>

        <p>
          Software development and artificial intelligence are rapidly evolving. Mastering key architectural concepts and hands-on implementation practices ensures developers remain competitive in modern tech organizations.
        </p>

        <h3 className="text-2xl font-bold text-slate-900 pt-4">Key Takeaways & Architecture Guidelines</h3>
        <ul className="list-disc list-inside space-y-2 text-slate-700 pl-2">
          <li>Focus on clean code architecture and modular software design.</li>
          <li>Implement automated unit tests and continuous deployment pipelines.</li>
          <li>Optimize data structures and query complexity for production workloads.</li>
        </ul>

        <p className="pt-4">
          At NOOLBYTES, we combine foundational computer science theory with live code exercises and capstone projects to accelerate technical mastery.
        </p>
      </div>
    </div>
  );
}
