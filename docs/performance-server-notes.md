# Creditor slow pages — server items

For Ankit and Amaan (hosting). Ahrefs flags "Slow page" from its crawler's time to first byte and load time of the HTML.

1. Measure from the server first: `curl -s -o /dev/null -w "ttfb=%{time_starttransfer} total=%{time_total}\n" http://127.0.0.1:3000/Blogs` (port of `next start`). If this is under 0.15 s the app is fine and the delay is network/proxy; if it is higher, the node process or nginx is the bottleneck.
2. Put a CDN in front of creditoracademy.com (Cloudflare free plan is enough): proxy the DNS record, then add a Cache Rule "Cache eligibility: eligible, Edge TTL: respect origin headers" for /, /Blogs*, /about-us, /services*, /masterclass-membership and the course pages; bypass /api/*, /webinar*, /signup*, /forgot-password*. Turn on Brotli, HTTP/3, Always Use HTTPS. This cuts the connection + TLS time Ahrefs sees on every page.
3. If no CDN: add nginx `proxy_cache` for GET HTML (key host+uri, 10 min, `proxy_cache_use_stale updating error timeout`), `proxy_http_version 1.1; proxy_set_header Connection "";` with `keepalive 32;` on the upstream, and `ssl_session_cache shared:SSL:10m; ssl_session_timeout 1d; ssl_stapling on;`.
4. Compression: live already serves gzip over h2; enable brotli (nginx `brotli on; brotli_comp_level 5; brotli_types text/html text/css application/javascript application/json image/svg+xml;` or Cloudflare). Make sure `gzip_types` includes application/json and image/svg+xml.
5. Static asset caching: `/_next/static/*` immutable 1 year; `/images/*` and `/video/*` 30 days (not "immutable" unless file names are hashed); serve /favicon.ico with a long cache.
6. Run `next start` under pm2 in cluster mode (`pm2 start npm --name creditor -i max -- start`) so one slow request does not block others, and make sure the deploy is atomic (build in a new folder, then switch) so visitors do not hit a half-built site.
7. Set NEXTAUTH_SECRET in the production environment: /api/auth/* currently answers 500 on every page, which wastes a request per visit and lowers Best Practices.
8. Ahrefs project settings: add a free PageSpeed Insights API key under Site Audit > Core Web Vitals so Ahrefs reports LCP/INP/CLS instead of the generic Slow page warning, and lower the crawl speed if the server is shared. Re-crawl after the CDN is on.

## Origin header set by this repo

Static marketing HTML from `package/next.config.ts` sends:

`Cache-Control: public, max-age=0, s-maxage=3600, stale-while-revalidate=86400`

A CDN rule with "Edge TTL: respect origin headers" will store those pages for one hour. That header is not set on `/api/*`, `/webinar*`, `/signup`, `/forgot-password`, `/services/tradeline-exchange/my-account`, or `/services/tradeline-exchange/checkout/[id]`. Other static pages still use Next.js' own `s-maxage=31536000`, so the CDN bypass list in item 2 is still required.
