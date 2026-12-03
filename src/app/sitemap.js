import { COURSES, BLOG_POSTS } from '../data/mockData';

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.noolbytes.com';

export default function sitemap() {
  const staticRoutes = [
    '',
    '/courses',
    '/learning-paths',
    '/events',
    '/workshops',
    '/about',
    '/blog',
    '/certifications',
    '/verify-certificate',
    '/college-training',
    '/corporate-training',
    '/careers',
    '/testimonials',
    '/contact',
    '/faq',
    '/privacy-policy',
    '/terms-and-conditions',
    '/refund-policy',
    '/cookie-policy'
  ].map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' || route === '/courses' ? 'weekly' : 'monthly',
    priority: route === '' ? 1.0 : route === '/courses' ? 0.9 : 0.7
  }));

  const courseRoutes = (COURSES || []).map((course) => ({
    url: `${BASE_URL}/courses/${course.slug || course.id}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.85
  }));

  const blogRoutes = (BLOG_POSTS || []).map((post) => ({
    url: `${BASE_URL}/blog/${post.id}`,
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: 0.75
  }));

  return [...staticRoutes, ...courseRoutes, ...blogRoutes];
}
