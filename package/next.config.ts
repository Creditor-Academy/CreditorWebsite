import type { NextConfig } from "next";

/** Browsers revalidate; a CDN may store the HTML for an hour and serve stale for a day. */
const PUBLIC_HTML_CACHE_CONTROL =
  "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400";

function cacheableHtml(source: string) {
  return {
    source,
    headers: [
      {
        key: "Cache-Control",
        value: PUBLIC_HTML_CACHE_CONTROL,
      },
    ],
  };
}

/**
 * Static marketing HTML only. /services/:path* is narrowed so it does not
 * cover /services/tradeline-exchange/checkout/[id] (dynamic) or
 * /services/tradeline-exchange/my-account (reads the email query).
 */
const CACHEABLE_HTML_SOURCES = [
  "/",
  "/Blogs",
  "/Blogs/:slug",
  "/about-us",
  "/contact-us",
  "/services",
  "/services/:path((?!tradeline-exchange/checkout/|tradeline-exchange/my-account$).*)",
  "/masterclass-membership",
  "/membership",
  "/master-class",
  "/bootcamp",
  "/become-private/:path*",
  "/operate-private/:path*",
  "/financial-freedom/:path*",
  "/privacy-policy",
  "/terms-and-conditions",
  "/return-refund",
];

const nextConfig: NextConfig = {
  // Allow explicit dev origins to avoid future cross-origin warnings for /_next/*
  allowedDevOrigins: ["localhost:3000", "127.0.0.1:3000"],
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Strip console.* calls in production to reduce JS execution time
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
  // Performance optimizations
  compress: true,
  productionBrowserSourceMaps: false,
  // Webpack optimizations for better code splitting
  webpack: (config: any, { isServer, dev }: any) => {
    config.module.rules.push({
      test: /\.(mp4|webm|ogg)$/i,
      type: "asset/resource",
      generator: {
        filename: "static/media/[name].[contenthash][ext]",
      },
    });

    if (!isServer && !dev) {
      // Optimize chunk splitting to reduce initial bundle size in production only
      config.optimization = {
        ...config.optimization,
        splitChunks: {
          chunks: 'all',
          cacheGroups: {
            default: false,
            vendors: false,
            // Separate framework chunks
            framework: {
              name: 'framework',
              chunks: 'all',
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 40,
              enforce: true,
            },
            // Separate large libraries
            lib: {
              test: /[\\/]node_modules[\\/]/,
              name(module: any) {
                const packageName = module.context.match(/[\\/]node_modules[\\/](.*?)([\\/]|$)/)?.[1];
                return packageName ? `npm.${packageName.replace('@', '')}` : null;
              },
              priority: 30,
              minChunks: 1,
              reuseExistingChunk: true,
            },
          },
        },
      };
    }
    
    // Ensure react-intersection-observer resolves correctly
    try {
      config.resolve.alias = {
        ...config.resolve.alias,
        'react-intersection-observer': require.resolve('react-intersection-observer'),
      };
    } catch (e) {
      // If require.resolve fails, webpack will use default resolution
      console.warn('Could not resolve react-intersection-observer alias:', e);
    }
    
    return config;
  },
  images: {
    // Enable Next.js image optimization for better performance
    unoptimized: false,
    // Image formats to use (WebP is preferred for better compression)
    formats: ['image/webp', 'image/avif'],
    qualities: [85, 90, 100],
    // Device sizes for responsive images
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    // Image sizes for different breakpoints
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // Increased cache TTL for better performance (1 year for static assets)
    minimumCacheTTL: 31536000,
    // Cloudflare CDN configuration (if using Cloudflare)
    // The images will be served through Cloudflare automatically when deployed
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "plus.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "source.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  async redirects() {
    return [
      // www → apex. Next strips the port before comparing Host.
      // Query string is preserved because the destination has no query of its own.
      // /blog and /blogs are NOT redirected here: redirects() are case-insensitive
      // (path-to-regexp sensitive:false), so /blogs would also match /Blogs and loop.
      {
        source: "/",
        has: [
          {
            type: "host",
            value: "www.creditoracademy.com",
          },
        ],
        destination: "https://creditoracademy.com/",
        statusCode: 301,
      },
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "www.creditoracademy.com",
          },
        ],
        destination: "https://creditoracademy.com/:path*",
        statusCode: 301,
      },
      {
        source: "/about",
        destination: "/about-us",
        permanent: true,
      },
      {
        source: "/contact",
        destination: "/contact-us",
        permanent: true,
      },
      {
        source: "/services_page",
        destination: "/services",
        permanent: true,
      },
      {
        source: "/services_page/:path*",
        destination: "/services/:path*",
        permanent: true,
      },
      {
        source: "/become",
        destination: "/services/course-cataloges/become-private",
        permanent: true,
      },
      {
        source: "/operate",
        destination: "/services/course-cataloges/operate-private",
        permanent: true,
      },
      {
        source: "/private",
        destination: "/services/course-cataloges/financial-freedom",
        permanent: true,
      },
      {
        source: "/projects",
        destination: "/masterclass-membership",
        permanent: true,
      },
      {
        source: "/projects/BecomeSov",
        destination: "/services/course-cataloges/become-private",
        permanent: true,
      },
      {
        source: "/projects/BusinessCredit",
        destination: "/services/course-cataloges/financial-freedom",
        permanent: true,
      },
      {
        source: "/projects/OperatePrivate",
        destination: "/services/course-cataloges/operate-private",
        permanent: true,
      },
      {
        source: "/masterclass-membership/BecomeSov",
        destination: "/services/course-cataloges/become-private",
        permanent: true,
      },
      {
        source: "/masterclass-membership/BusinessCredit",
        destination: "/services/course-cataloges/financial-freedom",
        permanent: true,
      },
      {
        source: "/masterclass-membership/OperatePrivate",
        destination: "/services/course-cataloges/operate-private",
        permanent: true,
      },
      {
        source: "/projects-wonder/BecomeSov",
        destination: "/services/course-cataloges/become-private",
        permanent: true,
      },
      {
        source: "/projects-wonder/BusinessCredit",
        destination: "/services/course-cataloges/financial-freedom",
        permanent: true,
      },
      {
        source: "/projects-wonder/OperatePrivate",
        destination: "/services/course-cataloges/operate-private",
        permanent: true,
      },
    ];
  },
  // Add headers for better caching and performance
  async headers() {
    return [
      {
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/video/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value:
              process.env.NODE_ENV === 'production'
                ? 'public, max-age=31536000, immutable'
                : 'no-cache, no-store, must-revalidate',
          },
        ],
      },
      ...CACHEABLE_HTML_SOURCES.map(cacheableHtml),
    ];
  },
  env: {
    NEXT_PUBLIC_API_BASE_URL:
      //process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://testbackend-hcoy.onrender.com/api",
      process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://api.lmsathena.com/api",
    NEXT_PUBLIC_WEBINAR_ID: process.env.NEXT_PUBLIC_WEBINAR_ID ?? "87368197441",
    NEXT_PUBLIC_WEBINAR_ID_MIDNIGHT: process.env.NEXT_PUBLIC_WEBINAR_ID_MIDNIGHT ?? "82324432526",
    NEXT_PUBLIC_WEBINAR_ID_MORNING: process.env.NEXT_PUBLIC_WEBINAR_ID_MORNING ?? "87368197441",
    NEXT_PUBLIC_WEBINAR_ID_AFTERNOON: process.env.NEXT_PUBLIC_WEBINAR_ID_AFTERNOON ?? "82295769330",
    NEXT_PUBLIC_WEBINAR_ID_EVENING: process.env.NEXT_PUBLIC_WEBINAR_ID_EVENING ?? "81081355013",
  },
};

export default nextConfig;
