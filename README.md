# FullStack Aspirant

Use Node 22 LTS or newer. The two apps deploy independently. Existing API lockfiles predate the MongoDB dependencies. Use npm install to refresh them before using npm ci, or omit the stale lockfile from deployment and use npm install --package-lock=false.

## API and database

In api run npm install. Create api/.env locally with MONGODB_URI=mongodb://127.0.0.1:27017/fullstackaspirant or supply an Atlas URI with a database name. Keep credentials out of Git and the frontend. Allow the API host to connect to Atlas and use a database account scoped to this database.

1. Start MongoDB or configure Atlas.
2. Optionally run npm run seed to publish six original examples. Existing slugs are skipped. Run only against the intended database with write access.
3. Run npm run dev. Check http://localhost:4000/api/health. The original /health route also works.
4. For Render use root api, build npm install --include=dev && npm run build, start npm start, health path /api/health. Set MONGODB_URI in Render. PORT is supplied by the host. Set TRUST_PROXY_HOPS=1 only behind exactly one trusted proxy.

The lessons collection uses slug (unique lowercase letters, digits and hyphens), title, topic, summary, body (paragraph strings), createdAt and published. See api/src/samples.ts for examples. Publish only reviewed entries by setting published to true. Manage posts in the [owner publishing studio](ADMIN.md). The public library remains read-only. All writing endpoints require an owner session.

## Web

In web run npm install and npm run dev. Open http://localhost:3000. Use web/.env.local for local overrides. Vercel root is web, Next.js preset. Set API_URL to the Render origin without a trailing slash, for example https://example.onrender.com. It defaults to http://localhost:4000. Run npm run build to check production output.

Use the admin tabs to add existing public YouTube videos, Instagram posts and Reels. Fallback media variables when a channel has no published entries:

- YOUTUBE_VIDEO_ID is the 11-character ID following watch?v=.
- INSTAGRAM_POST_ID is the shortcode after /p/ in a public embeddable post URL.

Redeploy after changing these variables. Without IDs the pages show direct profile links and subject navigation. There is no automatic social feed. Profile links live in web/lib/channels.ts. Replace the supplied artwork in web/public to change branding.

## Public REST API

Use the Render origin directly from mobile and desktop apps. Responses are JSON. All origins can read published lessons. Errors contain an error string.

- GET /api/v1/lesson-index returns public summaries without post bodies. The website filters this list locally using the History API. No new request is needed for an in-page topic change, search or page change. Reopening a route may still request a Next.js document. Writes in the studio invalidate the tagged server cache.
- GET /api/v1/showcase/projects, /api/v1/showcase/youtube and /api/v1/showcase/instagram return public entries under items.
- GET /api/v1/topics returns data as an array of subject names.
- GET /api/v1/lessons?topic=History&q=salt&page=1&limit=9 returns data (slug, topic, title, summary), total, page and limit. Optional filters include literal case-insensitive search (100 characters) and topic (60 characters). Page range 1–9999. Limit range 1–50, default 12.
- GET /api/v1/lessons/salt returns data including body. Missing and unpublished entries return 404.

The in-memory limiter applies per API instance and IP. Next.js server requests can share one IP. For larger deployments use shared rate-limit storage and tune limits for server traffic. Literal search scans fields. Consider a search index for larger collections.

## Contact form

Refresh packages in both apps (npm install). Set RESEND_API_KEY on the Express server only. Set API_URL on Vercel to the HTTPS Render origin before building. The browser posts directly to /api/v1/contact. The origin is public. Never put credentials in API_URL. The default sender is onboarding@resend.dev. For production set RESEND_FROM to a sender on your verified domain. If the default test sender cannot deliver to aspirantfullstack@gmail.com, use that verified sender. Reply-To is the visitor email. Messages are emailed without writing them to MongoDB. HTTP 202 indicates provider acceptance, not confirmed inbox delivery.

## SEO and frontend updates

Set SITE_URL to the public HTTPS website origin before building. The fallback uses VERCEL_PROJECT_PRODUCTION_URL, then localhost for development. Check /robots.txt and /sitemap.xml after deployment. The sitemap includes published lesson URLs and falls back to static routes when the API is offline. See [rich text and Cloudinary setup](ADMIN.md#cloudinary-images) for the editor. Express mounts api/src/routes/index.ts at /api/v1.

## Installed app

The web production build compiles sw.ts into public/sw.js. Use npm run build and npm start to test on localhost, or HTTPS when deployed. The development server does not register a worker. Use the footer install action when supported or the browser's Add to Home Screen option. The animated launch screen appears in standalone mode and respects reduced motion preferences. The operating system may also show its own launch image.

The worker stores the icons and an offline fallback. It never caches admin routes, page content, React Server Component responses or API data. Reading lessons requires connectivity. Increment the shell version in sw.ts after changing precached assets.
