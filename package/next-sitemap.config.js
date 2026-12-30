const { getBlogsSlugs } = require('./sitemap-helpers');

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://creditoracademy.com';

module.exports = {
  siteUrl,
  generateRobotsTxt: true,
  generateIndexSitemap: false,
  exclude: [
    '/admin/*',
    '/api/*',
    '/signin',
    '/signup',
    '/forgot-password',
    // Admin / post-registration pages: never list them for search engines.
    '/webinar-registration',
    '/pma-submissions',
    '/event-registration',
    '/webinar-recording',
    '/webinar-recording/*',
    '/services/tradeline-exchange/cart',
    '/services/tradeline-exchange/checkout',
    '/services/tradeline-exchange/checkout/*',
    '/services/tradeline-exchange/my-account',
  ],
  additionalPaths: async (config) => {
    const result = [];

    // Get dynamic blog slugs
    try {
      const blogSlugs = getBlogsSlugs().map((slug) => slug.replace(/\.mdx$/, ''));
      blogSlugs.forEach((slug) => {
        result.push({
          loc: `/blog/${slug}`,
          changefreq: 'weekly',
          priority: 0.7,
          lastmod: new Date().toISOString(),
        });
      });
    } catch (error) {
      console.error('Error getting blog slugs:', error);
    }

    return result;
  },
  robotsTxtOptions: {
    policies: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/api/'],
      },
    ],
    additionalSitemaps: [],
  },
};


// Drop redirecting, draft, account and /blog/* alias URLs from the sitemap (see sitemap-cleanup.js).
module.exports = require('./sitemap-cleanup').withSitemapCleanup(module.exports);
