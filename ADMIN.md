# Owner publishing studio

## First sign-in

Open /admin/login on your site. Use the 64-character ADMIN_ACCESS_KEY stored in api/.env. Keep it in a password manager. Enter the eight-digit code sent to ADMIN_EMAIL. The form accepts no visitor-supplied recipient. The initial local owner inbox is aspirantfullstack@gmail.com.

Restart the API after changing environment variables. For local development use npm run dev inside api and web in separate terminals. Use http://localhost:3000/admin/login. If a production build is running locally, use HTTPS or switch to dev for local testing. Production cookies require secure transport.

## Production checklist

1. Set ADMIN_EMAIL, ADMIN_ACCESS_KEY, RESEND_API_KEY, RESEND_FROM and MONGODB_URI on Render. Choose a verified email sender. The Resend test sender has recipient restrictions. Use a separate production database. Keep public registration disabled.
2. Generate a fresh random key for production with the following command on a private terminal. Save the value in a password manager and Render's private environment, never in a public build variable, source file or chat.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

3. Set API_URL and SITE_URL on Vercel to the exact HTTPS origins of the Render API and the canonical public website. Use origins without paths. Redirect alternate hostnames to the canonical website before signing in. The POST origin check rejects other domains. Keep the owner's credentials off Vercel.
4. Refresh dependencies in both directories. Build and deploy the API and web app. Verify sign-in, draft preview and sign-out. Confirm a logged-out browser cannot open /admin. Use a test draft before publishing. Configure MongoDB backups if the content matters to you.

## Writing and editing

- Choose New post. Development belongs to the software track. Polity, Geography, History and Economics belong to general studies.
- Write a title, readable URL slug, short summary and at least one paragraph. Use the toolbar for headings, lists, emphasis, quotes, inline code, code blocks and tables. Click inside a table to change its rows or columns. The editor supports up to 20 columns and 100 rows per table. Use the video button to paste a YouTube watch, Shorts or share URL. Preview uses the same renderer as the public post. Earlier text-only posts open as paragraphs.
- Save draft stores a private entry. Publish makes it visible at /lessons/your-slug and in the library. Changing the slug changes the public link. There are no automatic redirects for previous slugs.
- Use Edit then Update live post to edit an existing publication. Unpublish to draft removes the current publication. Unsaved edits are local to the tab. The in-app back control asks before discarding them. Save a draft before refreshing, leaving the page or closing the tab. If a session expires, sign in in a separate tab on the same origin, then retry the save. Stale versions are rejected.
- Previous versions stores up to ten snapshots. Load a snapshot, review it in preview, return to Edit, and save. Loading alone does not change public content.
- Search title, subject or slug. Filter by published, drafts or trash. Trash hides an entry and reserves its slug. Restore brings it back as a draft. Delete forever permanently removes the entry and its history.
- The site caches public lesson reads by URL until a studio write invalidates the library tag or the hosting cache evicts an entry. Use the studio for all changes. Direct database and external REST writes bypass the website’s cache invalidation. Private post queries are deduplicated within the mounted dashboard, cleared after changes or logout and never shared between visitors. Authentication is checked on server requests. Never publish private information. Prior page copies may persist in open tabs, search results or external caches.

## Security and recovery

The access key and email code are both required. Codes expire after five minutes, allow five guesses, and can be redeemed once. Sign-in requests are throttled. The Express limits are per instance and can be shared by visitors behind one proxy. Monitor limits and use shared rate limiting for multi-instance hosting.

The browser gets an HTTP-only, SameSite Strict cookie. The server stores keyed digests in MongoDB. Sessions expire after 30 minutes without authenticated API activity or eight hours overall. Typing locally does not renew a session. Sign out everywhere revokes active sessions and pending codes. To recover a lost key or respond to suspected exposure, generate a new key, replace ADMIN_ACCESS_KEY and restart all API instances. This invalidates prior credentials. Protect the owner inbox and hosting accounts with MFA.

The API uses /api/v1/admin/login and /verify for authentication. /session, /logout, /posts and /posts/:id are protected by bearer sessions. The Next.js server handles cookies, so browser JavaScript never needs the session token. The panel is single-owner. No separate public signup or password-reset endpoint exists.

## Tests

Run npm run test:admin inside api after npm install. It builds the API, creates an empty temporary MongoDB database and mocks email delivery. The first run may download a MongoDB test binary. The test does not use MONGODB_URI or send email.

## Cloudinary images

Run npm install inside web to install the Tiptap packages. Configure these variables in api/.env locally and Render's API service in production. Keep the secret on the backend.

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

The aliases MY_CLOUDNARY_NAME, CLOUDNARY_API_KEY and CLOUDNARY_API_SECRET are also supported. Restart the API. Choose Upload image, select a JPEG, PNG or WebP up to 4 MB, and enter descriptive alt text. The backend signs the upload to Cloudinary. No unsigned preset is needed. Uploaded files are publicly addressable immediately, even for drafts. Removing a block, discarding a draft or deleting a post does not delete its Cloudinary asset. Check that no post or revision needs an asset before deleting it in Cloudinary.

## Troubleshooting sign-in

Run only one API on port 4000. If a previous watch session exited, close it with Ctrl+C and run npm run dev once from api. Confirm /health responds before visiting /admin/login. Use just the 64-character lowercase hexadecimal value of ADMIN_ACCESS_KEY, not the variable name, email password, or Resend key. Restart the API after editing .env. If the key matches but email fails, check the Resend sender and recipient configuration. Never send your key or email code in chat.

## Managing the gallery and channels

Open /admin and select Projects, YouTube or Instagram. Add a title, optional description and the public link. Project entries also support technologies and an optional HTTPS demo. Use Save draft, Publish, Edit or Unpublish to control visibility. Remove hides a gallery entry from both the studio and website. Only lesson posts have revision history and trash recovery.

YouTube accepts public watch, share, live and Shorts links. Instagram accepts post and Reel URLs. These tabs curate content on your website. They do not upload media to social accounts. Platform privacy settings can block embeds, so each entry includes a direct link.

For an empty database, run npm run seed:projects in api before opening the gallery. The seed inserts missing keys only. It never overwrites existing edits or restores removed entries. The original set has 12 projects, 10 with HTTPS demos. All four tabs have a direct publish control for drafts.
