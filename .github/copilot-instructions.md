# Creditor website – Copilot instructions

## Product context
**Creditor Academy public website.** Next.js marketing and membership website (app in package/), with webinar pages, forms and S3 form uploads.

Users: Public visitors and prospective members.

Key features: Marketing and webinar pages; Membership enrolment and forms; SEO and sitemap.

Connects to: Standalone site.

Current focus: Merge and go live the open site work, including the seasonal theme; Finish remaining design pages; On-page and technical SEO for the webinar pages.

Do not: Public repo: no internal URLs, emails, keys or member data. Webinar forms handle personal data: never log or expose it.

Full context: `docs/product/overview.md`. Vision, features and setup: `docs/product/` (vision.md, features.md, setup.md; pending).


Same stack and rules as AGENTS.md at the repo root (keep them the same in substance).

Stack: Next.js 15 + React 19 + TypeScript 5, Tailwind CSS 4, in `package/`.

Layout:
- App in `package/` (own `package.json`); many root-level debugging/guide `*.md` files are reference only

Commands:
- cd package, then `npm ci`
- Dev: `npm run dev`
- Lint: `npm run lint` (next lint)
- Build: `npm run build` (runs next-sitemap postbuild)

Repo notes:
- PUBLIC repository: no internal details, keys or customer data in code or prompts.
- Do not run `migrate:images` / `update:images` (Cloudinary uploads).

<!-- product-docs:start -->
## Product documents (what we are building)

Read these before any task, and build only what they and the sprint task describe:
- `docs/product/vision.md`: why this product exists and where it fits (TODO: no product document yet)
- `docs/product/features.md`: feature status, scope and what is missing
- `docs/product/setup.md`: local setup (install, env var names, run, test) and the coding → QA → PR → merge workflow
- `docs/product/overview.md`: repo map, Sprint 4 tasks and owners, do-nots

If a request conflicts with these docs or the sprint, stop and ask the Team Lead or PM.
<!-- product-docs:end -->

## Working rules (AI Coding Tools Trial, Sprint 4)
1. Read `docs/ai-tasks/<TASK-CODE>.md` (the one matching the branch name) before editing. If it is missing, create it from `docs/ai-tasks/TEMPLATE.md` and stop for review.
2. Plan in at most 5 steps; implement one step at a time; change only the files listed in the brief; keep diffs small.
3. After each step run the related tests/lint, then update "Current state" and "Next step" in the brief.
4. Never open, edit, print or ask for `.env*` files, API keys, tokens, passwords, OTPs or database URLs. Config comes from environment variables only.
5. Never put customer or learner data in a prompt; use fake sample data.
6. Never push to `main`/`develop`, merge, deploy, or run seed, migration, backfill or payment/charge scripts against shared environments.
7. When I say "checkpoint", stop and update the brief only.
8. When done, list what changed and suggest a commit message: `<TASK-CODE>: <summary>`.
PRs: Team Lead reviews first, then the PM reviews and merges. Link the brief in the PR description.
