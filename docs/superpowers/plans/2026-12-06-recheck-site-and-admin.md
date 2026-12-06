# Recheck of the site and the admin: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix what the audits found (security, admin organization, accessibility, dead code) without changing how the public site looks, except where a fix is the point.

**Architecture:** Small edits in place; no new files apart from tests. Every change is checked by `node test-logic.js`, `node tools/build.js --check`, and a computed-style snapshot of the site and the admin taken before and after (`scratchpad/styles-snap.js`): every element's computed style must be identical except on the elements a task means to change.

**Tech Stack:** Plain JS (no build), Cloudflare Pages Functions, Playwright for checks.

**Spec:** the owner's request (6 December 2026): "recheck both front end and back end. Back end need to be organized. Reduce the code without visual impact. Use UI/UX skills for consistency. Also improve the security." Audits: ponytail-audit, impeccable audit and detector, OWASP web-security-review, ui-consistency.

## Global Constraints

- Brand rules in `CLAUDE.md` stay as they are (lowercase "edventure", colours, WCAG 2.2 AA, no claims).
- "Do not lose the image quality": no photo, `sizes` or hero change.
- The admin keeps its plain words, help boxes ("open until dismissed") and the `ask()` dialog.
- Never widen `functions/api/gh/`.
- Ask before pushing to `main` or publishing the previews.

## Review Focus

- A path to `/api/gh/` that is encoded so it climbs out of the repository (`%2e%2e`, `%252e`) must get 403.
- The drafts preview on `content-drafts.<project>.pages.dev` must still show inside the admin's preview frame after the new frame rules.
- A blocking error on another screen of `site.json` must still show on the screen being edited (only warnings are filtered per screen).
- Placeholders must keep a lighter look than typed text while meeting 4.5:1.
- Removing CSS must not change any element's computed style on the site or the admin.

---

### Task 1: GitHub proxy checks the final address

**Files:** Modify `functions/api/gh/[[path]].js`; Test: `test-logic.js`

- [ ] Test `ghProxyPath`: `repos/o/n/contents/x` allowed; `repos/o/n/%2e%2e/%2e%2e/user`, `repos/o/n/%252e%252e/x`, `repos/o/n/..%2fx`, `repos/O/N/x` (case) and `repos/o/name-other/x` handled as below.
- [ ] Export `target(api, repo, parts, search) -> URL | null` from the function file: build the URL, then require `url.pathname.toLowerCase().startsWith('/repos/' + repo.toLowerCase() + '/')` and no `%` left in any part. Return null otherwise (403).
- [ ] Run `node test-logic.js`: pass.

### Task 2: Host headers

**Files:** Modify `tools/dist.js`, `functions/api/weather.js`, `.gitignore`; Test: `test-logic.js` (reads `dist/_headers` after `node tools/dist.js`)

- [ ] `/*` gets `Strict-Transport-Security: max-age=31536000` and `Content-Security-Policy: frame-ancestors 'self' <project hosts>`; `/admin/*` gets `Cross-Origin-Opener-Policy: same-origin`, and its `img-src`/`frame-src` name the project's own `*.pages.dev` hosts when `CF_PAGES_URL` is known (fallback: today's `https://*.pages.dev`).
- [ ] `weather.js` answers carry `X-Content-Type-Options: nosniff`.
- [ ] `.gitignore`: `.env*`, `.dev.vars`.

### Task 3: Admin notes per screen

**Files:** Modify `admin/admin.js` (`issuesForEditor`)

- [ ] On screens that edit `site.json` (Home page, Settings, Marketing and SEO, Booking form), warnings show only for that screen's area; errors show on all of them.

### Task 4: Admin layout fixes

**Files:** Modify `admin/admin.js` (Planning tools, `NAV_GROUPS`), `admin/admin.css`, `docs/admin-guide.md`

- [ ] Planning tools: one row per tool ("Tool 1" heading, name narrow, description wide), like the checklist items.
- [ ] Menu: Photos moves into "Website content"; the one-item "Pictures" group goes.

### Task 5: Accessibility and dead CSS

**Files:** Modify `styles.css`

- [ ] `::placeholder{color:var(--muted);opacity:1}` (4.5:1 on fields).
- [ ] Privacy notice and the Compare note: lines at most about 70 characters (`max-width:68ch`), `text-wrap:pretty`.
- [ ] Delete the unused `.gallery-all` and `.gallery-note` rules; fold `.gallery:not(.gallery-all)` into `.gallery`.
- [ ] Computed-style snapshot: identical except placeholders, the privacy text and the Compare note.

### Task 6: Verify and record

- [ ] `node test-logic.js`, `node tools/build.js --check`, `node tools/dist.js`, demo build, admin screens with no console errors.
- [ ] `docs/PROJECT-CONTEXT.md` decision 46; `CLAUDE.md` where a rule changed. Commit to the work branch.
