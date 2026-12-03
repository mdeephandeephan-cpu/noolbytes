import { BLOG_POSTS } from '../../../data/mockData';

export async function generateMetadata({ params }) {
  const id = params?.id;
  const post = BLOG_POSTS.find((p) => p.id === id || String(p.id) === String(id));
  if (!post) {
    return {
      title: 'Knowledge Hub Article',
      description: 'Read technical articles and guides on NOOLBYTES.'
    };
  }
  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: `/blog/${post.id}` }
  };
}

export default function BlogDetailLayout({ children }) {
  return children;
}
