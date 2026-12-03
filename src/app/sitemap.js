import { COURSES } from '../data/mockData';

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.noolbytes.com';

export default function sitemap() {
  const staticRoutes = [
    '',
    '/courses',
    '/learning-paths',
    '/about',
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

  return [...staticRoutes, ...courseRoutes];
}
