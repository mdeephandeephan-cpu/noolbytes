'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { api } from '../../../services/api';
import { Calendar, User, ArrowLeft, Clock } from 'lucide-react';

function renderInlineBold(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={idx} className="font-bold text-slate-900">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

function renderMarkdownBlocks(content = '') {
  const lines = content
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  return lines.map((line, idx) => {
    if (line.startsWith('### ')) {
      return (
        <h2 key={idx} className="text-2xl font-bold text-slate-900 pt-4">
          {line.replace(/^###\s+/, '')}
        </h2>
      );
    }
    if (line.startsWith('- ')) {
      return (
        <div key={idx} className="flex items-start gap-2.5 pl-2 text-slate-700">
          <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2 shrink-0" />
          <span>{renderInlineBold(line.replace(/^-+\s+/, ''))}</span>
        </div>
      );
    }
    return <p key={idx}>{renderInlineBold(line)}</p>;
  });
}

export default function BlogPostDetails() {
  const params = useParams();
  const id = params?.id;
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (id) {
        const posts = await api.getBlogPosts();
        const found = posts.find((p) => p.id === id || String(p.id) === String(id));
        setPost(found || null);
      }
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) {
    return <div className="py-20 text-center text-slate-500 font-medium">Loading blog article...</div>;
  }

  if (!post) {
    return (
      <div className="py-20 px-4 text-center max-w-xl mx-auto space-y-5">
        <h1 className="text-3xl font-black text-slate-900">Article Not Found</h1>
        <p className="text-slate-600 text-sm font-medium">
          The requested Knowledge Hub article could not be found.
        </p>
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-orange-500 text-white text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Knowledge Hub</span>
        </Link>
      </div>
    );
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

        <div className="flex flex-wrap items-center gap-6 text-xs text-slate-500 font-medium pb-6 border-b border-slate-200">
          <span className="flex items-center gap-1.5"><User className="w-4 h-4 text-orange-500" /> {post.author}</span>
          <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-sky-600" /> {post.date}</span>
          <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-emerald-600" /> {post.readTime}</span>
        </div>
      </div>

      <div className="h-64 sm:h-96 rounded-3xl overflow-hidden shadow-xl border border-slate-200 relative">
        <Image
          src={post.image}
          alt={post.title}
          fill
          sizes="(max-width: 896px) 100vw, 896px"
          className="object-cover"
          priority
        />
      </div>

      <div className="prose prose-slate max-w-none text-slate-700 text-base leading-relaxed space-y-5 font-normal">
        {(post.summary || post.excerpt) && (
          <p className="text-lg font-bold text-slate-900 leading-relaxed border-l-4 border-orange-500 pl-4 py-1">
            {post.summary || post.excerpt}
          </p>
        )}

        {renderMarkdownBlocks(post.content || '')}
      </div>
    </div>
  );
}
