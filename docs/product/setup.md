# Creditor website: setup

> Farah's product documents folder (reviewed 12 Dec 2026) has no document for this repo. Until one is added, see `overview.md`.

## Local setup

> Derived from the repo's own files (README, package.json, lockfiles, env example, config, CI). Env vars are listed by NAME only: never commit values or paste them into prompts. "(verify)" = inferred, not confirmed by running it.

**Stack:** Next.js 15 (app in `package/`), React 19, Tailwind 4, MongoDB via Mongoose, next-sitemap.

**Prerequisites:** Node.js + npm (not pinned (verify)), a MongoDB database for the membership/registration features.

**Clone and install**
```bash
git clone https://github.com/Creditor-Academy/CreditorWebsite.git && cd CreditorWebsite/package
npm ci
# create .env.local (there is no .env.example; see package/SETUP_GUIDE.md)
```

**Environment variables (names only)**
Names found in code (set only what your task needs):
- Site/API: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_CONTACT_SCRIPT_URL`, `NEXT_PUBLIC_BROKER_FORM_URL`, `NEXT_PUBLIC_PAYMENT_LINK_BASE`
- Database/auth: `MONGODB_URI`, `NEXTAUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`
- Form uploads: `AWS_REGION`, `AWS_S3_BUCKET`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`
- Images: `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
- Email: `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_USER`, `EMAIL_PASSWORD`, `EMAIL_FROM`, `TEAM_EMAILS`, `WEBINAR_TEAM_EMAILS`
- Webinars: `NEXT_PUBLIC_WEBINAR_ID` and `NEXT_PUBLIC_WEBINAR_ID_*` (per time slot), `ZOOM_ACCESS_TOKEN`, `CRON_SECRET`
- Other: `TRADELINE_*` (partner API), `INDEXNOW_*`, `NEXT_PUBLIC_VIDEO_*`

**Services:** A MongoDB instance (local or hosted) for database-backed pages.

**Migrations and seed data:** None (no migration tool); `package/MONGODB_MIGRATION_COMPLETE.md` and `HOW_TO_CHECK_DATABASE.md` describe the data layout.

**Run in dev:** `cd package && npm run dev` (Next.js, port 3000 by default).

**Build, test, lint:** `npm run build` (runs `next-sitemap` after build), `npm start`, `npm run lint`. No tests. Image scripts: `npm run migrate:images` (Cloudinary; do not run without approval).

**Default ports:** 3000 (Next.js default).

**Depends on / used by:** Optional external APIs configured by the env vars above.

**Common pitfalls**
- The app is in `package/`, not the repo root.
- Many one-off `*_SUMMARY.md`/debug docs and `lint_output.txt` are committed; the `SETUP_GUIDE.md` and `DEPLOYMENT_GUIDE.md` are the useful ones.
- Never commit real values for the variables above.


## Delivery workflow: coding → QA → PR → merge

1. Every change starts from a sprint task ID; write a short brief at `docs/ai-tasks/<TASK-CODE>.md` (template in `docs/ai-tasks/TEMPLATE.md`).
2. Work on a branch; never push directly to the default branch.
3. QA: one PR per bug or task, with a screenshot or recording and a preview/retest link; the fix counts only after the retest passes.
4. PR: a reviewer who is not the author; build green. No self-merges.
5. Merge: Team Lead reviews, PM merges. AI tools never merge.

Never put secrets or `.env` contents in code, prompts, docs or PRs.
