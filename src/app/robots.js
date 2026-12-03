const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.noolbytes.com';

export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/api/', '/student/']
      }
    ],
    sitemap: `${BASE_URL}/sitemap.xml`
  };
}
