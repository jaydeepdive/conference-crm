# Conference CRM — Project Briefing for Claude

> Read this whole file before doing anything. It is the complete hand-off from
> the original build sessions (Jul–Oct 2026). Credentials are NOT in this file:
> they are in `LOCAL_SECRETS.md` in this same folder (git-ignored, on Jordan's
> Mac only). If that file is missing, ask Jordan to paste the tokens.
>
> Last updated: 2026-11-02 (handoff verified) · Live version: **v7.14** · ~98 commits on `main`


## ▶ START HERE (new chat / remote session)

**Folder:** `/Users/jordanlutz/Documents/conference-crm-source` (request access
to exactly this folder if you can't see it — not all of Documents).

1. Read this whole file, then `LOCAL_SECRETS.md` (same folder; all tokens).
   Never print tokens back to Jordan or put them in commits/URLs.
2. **Zero setup needed** — the folder is self-sufficient:
   - Push: `git push origin main` just works. `.git/config` uses the
     repo-local helper `scripts/git-cred.sh` (reads GITHUB_TOKEN from env or
     LOCAL_SECRETS.md; answers ONLY for jaydeepdive/conference-crm).
   - SQL/migrations: `scripts/supabase-sql.sh <file.sql>` (token from env or
     LOCAL_SECRETS.md).
   - Deploy check: `scripts/deploy-status.sh [sha]` → waits for Vercel.
   - Typecheck: copy repo to a scratch dir (exclude node_modules/.git/.next),
     `npm ci`, `./node_modules/.bin/tsc --noEmit --skipLibCheck`.
   - Needs outbound internet to github.com, api.github.com, api.supabase.com,
     registry.npmjs.org. If git push fails with "could not read Username",
     run `git config credential.helper '!sh "$(git rev-parse --show-toplevel)/scripts/git-cred.sh"'`.
   - All three scripts were verified working from the folder alone on Nov 2.
3. Jordan is often on his PHONE (Dispatch). Short replies, plain English, no
   code. Work end-to-end: edit → typecheck → commit (bump version) → push →
   deploy-status "success" → verify live → report in 2–6 bullets.
4. The summit is **Nov 22–24, 2026** and is LIVE: attendees have logged in,
   ~220 meetings are booked, meeting/message emails are ON. Treat every change
   as production: no destructive SQL, never send emails yourself, test data
   changes inside a DO-block that ends with `raise exception` (auto-rollback).
5. Past chats are NOT searchable from new sessions — this file +
   docs/HISTORY_SUMMARIES.md ARE the history. §6 = open items, §7 = history.

---

## 0. Owner, tone and HARD RULES (non-negotiable)

**Owner:** Jordan Lutz — jay@thedeepdive.ca — super admin. Business: The Deep
Dive (thedeepdive.ca). Business partner runs abovebeyondsummit.com (and its
Resend account). Jordan is NOT a developer: never ask him to edit code, run
SQL, or use a terminal. Do everything yourself end-to-end (code → commit →
push → migration → verify) and report results in plain language.

Jordan is impatient with half-fixes, generic styling, and being asked to do
things manually. Get it right the first time, verify live, keep replies short.

**Standing rules (quoted verbatim from Jordan):**
1. "this is to ONLY be used for the conference CRM and that you are NOT to
   access any unrelated repos." — GitHub token may ONLY touch
   `jaydeepdive/conference-crm`.
2. "DO NOT SEND ANY EMAILS YET. I NEED A BUTTON TO SEND OUT THESE EMAILS AT
   MY OWN DISCRETION NOT YOURS." and "DO NOT SEND AN INVITE EMAIL. WE ARE
   STILL TESTING". → As of Nov 2 Jordan HAS sent invites himself (76 people)
   and turned the notification switch ON. Still: never send any email
   yourself; emails go out only via his buttons or attendee actions.
3. "google sign in should not be an option for the portal either. we're
   keeping it simple." (attendee portal = email + password only)
4. "Mining Summit 2026" is an INTERNAL name. Anything a client/attendee sees
   must use `conferences.public_name` = **"Above & Beyond Mining Summit"**
   (invoices, emails, SignWell, portal).
5. Impersonation ("View as"/Preview) is a feature but must NEVER be the
   default super-admin view.
6. Never commit secrets. Never put passwords/tokens in URLs. Ask before
   changing persistent third-party config (Supabase auth, DNS) unless Jordan
   just asked for exactly that.
7. Attendee-facing UI must match abovebeyondsummit.com (dark/gold, real logo,
   Cormorant Garamond + Jost), highlight Scottsdale, Arizona. Staff CRM matches
   thedeepdive.ca (Cardo + Bitter, red #C8102E). Must work on phone AND desktop.

---

## 1. The event

- **Above & Beyond Mining Summit** — Nov 22–24, 2026 — Andaz Scottsdale Resort
  & Bungalows, Scottsdale, Arizona.
- **1-on-1 meeting day: Tue Nov 24, 2026.** 14 slots of 25 min + 5 min break:
  08:00–12:00 (8 slots), lunch 12:00–12:30, 12:30–15:30 (6 slots), farewell
  15:45. Table/location per meeting assigned later by admin.
- Companies (presenting miners) ↔ Investors. Meetings are always one company
  + one investor. A company/investor can have several named people.
- JV entities on budget: Canacom Group, Bri-Sim.

---

## 2. Infrastructure

| Thing | Value |
|---|---|
| Repo | github.com/jaydeepdive/conference-crm (branch `main`) |
| Local folder | `/Users/jordanlutz/Documents/conference-crm-source` |
| Hosting | Vercel (Hobby plan — NO cron jobs), auto-deploys every push to `main` (~1–2 min) |
| Prod URL | https://crm.thedeepdive.ca (also conference-crm-rust.vercel.app) |
| Attendee URL | https://crm.abovebeyondsummit.com — portal ONLY (staff pages redirect into the portal) |
| Database/Auth | Supabase project ref **zetiaccmsqamqhldjaps** (https://zetiaccmsqamqhldjaps.supabase.co) |
| Email (attendee + auth) | Resend (partner's account), sender `Above & Beyond Mining Summit <no-reply@abovebeyondsummit.com>`. Key stored in DB table `app_secrets` (key `resend_api_key`) + Supabase SMTP (smtp.resend.com:465 user `resend`). Free plan: 100/day shared with partner. |
| Email (staff invoices/group email) | Gmail OAuth per staff user (`gmail_tokens` table) |
| DNS for abovebeyondsummit.com | Cloudflare (nameservers drew/kay). Email Routing ON (inbound forwarding). Resend DKIM `resend._domainkey` + `send.` MX/SPF present. **NO DMARC record yet** → emails land in junk. Jordan must add TXT `_dmarc` = `v=DMARC1; p=none; rua=mailto:jay@thedeepdive.ca`. Cloudflare Email Sending rejected (paid). |
| e-Signature | SignWell API (templates: Company Participation Agreement, Pricing A / Pricing B) |
| Other integrations | TDD AdsPlatform client lookup, Project Hub (hub.thedeepdive.ca) task sync, Anthropic API for AI email drafts |

### Vercel environment variables (names; values live in Vercel)
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY`, `GOOGLE_CLIENT_ID`,
`GOOGLE_CLIENT_SECRET`, `ADSPLATFORM_LOOKUP_URL`, `ADSPLATFORM_API_KEY`,
`HUB_BASE_URL`, `HUB_API_KEY`, `CRM_API_KEY`, `REGISTRATION_API_KEY`,
`SIGNWELL_API_KEY`, `SIGNWELL_API_APPLICATION_ID`, `SIGNWELL_WEBHOOK_SECRET`
(optional), `CRON_SECRET` (optional), `RESEND_API_KEY` (optional — falls back
to `app_secrets`). Claude has NO Vercel access; avoid needing new env vars —
store server-only secrets in `public.app_secrets` instead.

### Supabase Auth config (as of 2026-10-12)
site_url `https://crm.thedeepdive.ca`; uri_allow_list
`https://crm.thedeepdive.ca/**, https://crm.abovebeyondsummit.com/**,
https://conference-crm-rust.vercel.app/**, crm.thedeepdive.ca/**,
crm.thedeepdive.ca/auth/callback`; custom SMTP = Resend; rate_limit_email_sent
= 50/hr; recovery template links to
`{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next={{ .RedirectTo }}`.
Google OAuth enabled for STAFF login only.

---

## 3. How to work (the automated loop)

All tokens are in `LOCAL_SECRETS.md`. In a fresh sandbox, recreate helpers:

**Push to GitHub (scoped to this repo only):** already configured in
`.git/config` → `scripts/git-cred.sh`. Just `git push origin main`; Vercel
deploys automatically. Check with `scripts/deploy-status.sh`.

**Run a migration / SQL (no dashboard needed):** `scripts/supabase-sql.sh <file.sql>`
(token from env `SUPABASE_ACCESS_TOKEN` or LOCAL_SECRETS.md; POSTs to
`https://api.supabase.com/v1/projects/zetiaccmsqamqhldjaps/database/query`).
Auth config: `GET/PATCH https://api.supabase.com/v1/projects/zetiaccmsqamqhldjaps/config/auth`.
Service-role key: `GET .../v1/projects/zetiaccmsqamqhldjaps/api-keys?reveal=true`.

**Typecheck:** the repo's own `node_modules` may be absent in the connected
folder. Copy to a scratch dir (exclude node_modules/.git/.next), `npm ci`, then
`./node_modules/.bin/tsc --noEmit --skipLibCheck`. Known pre-existing error to
ignore: `src/lib/auth.ts(13,44): error TS18047` (line may shift). No ESLint config → lint does
not block builds.

**Conventions:**
- Bump `src/lib/version.ts` (`APP_VERSION`) on every release; commit message
  `vX.YZ: summary`.
- Migrations: `supabase/migrations/00NN_name.sql`, idempotent (`if not
  exists`), apply via API immediately after writing. Next number: **0050**. NOTE: the session's safety classifier may block live DB writes/deploys — ask Jordan to approve, then proceed. `supabase/unapplied/0039_reject_junk_emails.sql` was NOT applied (Jordan chose code-only fix).
- After `redirect()`/`notFound()` add `throw new Error("unreachable")` for TS
  narrowing.
- Deleting files in the connected folder may need the Cowork delete permission.

---

## 4. Code map (Next.js 15 App Router + TypeScript + Tailwind + Supabase)

Deps: next ^15.5.7, react 19, @supabase/ssr, @supabase/supabase-js,
@react-pdf/renderer **4.9.2 (pinned; package-lock.json is now real & complete — keep it committed)**, googleapis, @anthropic-ai/sdk.

### Theming
Tailwind tokens are CSS variables (`--c-ink/-muted/-line/-utility/-accent`
in `src/app/globals.css`). Default = TDD red theme. Wrapping element
`.ab-admin` re-skins to Above & Beyond (ivory/gold, Cormorant/Jost). A&B
palette: black #0a0a0a, charcoal #141414, card #1a1a1a, gold #c9a24b,
gold-light #e8cf8f, gold-dark #8f6f2a, ivory #f5f0e6, grey #9a9a9a, border
#2a2a2a. Brand assets: `public/brand/logo-transparent.png` (full logo, background removed — use this; logo-official.jpg is the original with baked-in black),
`public/brand/mark.svg`; components in
`src/app/conferences/[slug]/platform/AboveBeyondBrand.tsx`.

### Surfaces
1. **Staff CRM** — `/conferences`, `/conferences/[slug]/(staff)/…` (route
   group with `ConferenceNav` shell): dashboard, companies, investors, budget,
   invoices, emails (compose/templates), tasks (Hub), activity, team,
   duplicates, settings. `/admin` (users, conferences, entities) super admin
   only. `/account` = change own password. `/login`, `/reset-password`.
   Old `(staff)/meetings` and `(staff)/platform-invites` just redirect to the
   admin console.
2. **A&B Admin console** — `/conferences/[slug]/platform/admin` (super admin).
   Tabs: Overview · Meetings · Attendees · Company profiles · Day 1 · Emails ·
   Accounts. Overview (live counts + **Attendee notification emails ON/OFF switch**),
   `/meetings` (schedule grid companies/investors × 14 slots, list view,
   create/edit/cancel, tables, sees blocked slots + do-not-pair),
   `/meetings/auto-match` (greedy matcher `src/lib/match.ts`, review then
   commit), `/attendees` (sync registered leads, Send/Resend invite button,
   **Password** button = set/generate password with no email, Preview =
   impersonate).
3. **Attendee portal** — `/conferences/[slug]/platform` (`(authed)` group).
   Nav: Schedule · Directory · Requests · Messages · Settings.
   Schedule, Directory (other side), Requests (was Inbox), Messages, Meetings/[id]
   (accept/decline/counter/cancel), Settings (names, company attendees,
   blocked slots, do-not-meet list). Public: `/platform/login`,
   `/platform/accept?token=`, `/platform/reset`. Super admin who isn't an
   attendee is redirected to the admin console. Impersonation via cookie
   `platform_impersonate`; yellow banner has "← Back to admin".
4. **Legacy portal** `/portal/*` — older v1 attendee portal, unused; leave.

### Key lib files
`auth.ts` (requireConferenceAccess/Role, default-allow model), `platform.ts`
(resolvePlatformContext, slots, impersonation), `resend.ts` (sendResend,
brandedEmail template — table-based, light, logo band, text part),
`meetingEmails.ts` (notifyMeeting on propose/counter, guarded by switch),
`passwords.ts`, `signwell.ts`, `pdf.ts` (invoice PDF, Roboto base64 fonts in
`public/fonts`), `gmail.ts`, `hub.ts`, `adsplatform.ts`, `match.ts`,
`duplicates.ts`, `types.ts`, `version.ts`.

### Middleware (`src/lib/supabase/middleware.ts`)
Sets `x-pathname`. Public: /login, /auth/*, /api/intake/*,
/api/signwell/webhook, /api/signwell/refresh-all, /api/portal/accept,
/api/platform/accept, /api/platform/invites/preview,
/api/platform/invites/resend, /api/auth/forgot, platform /login and /accept.
Unauth platform → platform login; others → /login.

### Auth / email flows
- Staff forgot password: `/api/auth/forgot` → Resend branded email →
  `/auth/confirm?token_hash…&next=/reset-password`.
- Attendee "Email me a link": `/api/platform/invites/resend` → existing user:
  recovery link → `/platform/reset`; not yet accepted: fresh invite link.
- Invites: ONLY via button → `/api/platform/invites/send` (Resend, reply-to =
  admin who pressed it).
- `/auth/confirm` verifies token_hash (works cross-device); `/auth/callback`
  exchanges PKCE code (Google OAuth staff).
- Admin no-email resets: `/api/platform/admin/set-password`,
  `/api/admin/users/[id]/password`.

### Other APIs
Registration intake for partner site: `POST /api/intake/registration`
(header key = REGISTRATION_API_KEY; self-healing, accepts many field-name
variants; new signups get stage `pending_approval`) — see
`docs/REGISTRATION_API.md`. SignWell: send/status/refresh/refresh-all/remind/
void/templates/webhook/pdf — see `docs/SIGNWELL_SETUP.md`; signed → company
stage `registered` (DB trigger). Leads bulk-delete + merge (duplicates).
`/api/conference/income` for Hub P&L (CRM_API_KEY).

---

## 5. Database (public schema)

Tables: activity_log, app_secrets (service-only), attendee_blocked_slots,
attendee_profiles, comp_types, companies, company_contacts,
conference_entities, conference_memberships, conferences, email_templates,
email_throttle (service-only), entities, expenses, gmail_tokens, investors,
invoices, lead_comps, lead_notes, meeting_blocklist, meeting_events,
meetings, profiles, sent_email_recipients, sent_emails.

- Stages (companies & investors): pending_approval, not_contacted,
  reaching_out, in_discussion, verbal_commit, registered, declined.
- Investor types (alphabetical): Advisor/Broker, Broker, Family Office, Hedge
  Fund, Individual Investor, Institutional Investor, Investor Relations.
- Meeting status: proposed, countered, accepted, declined, cancelled. One
  meeting row per company–investor pair (unique index).
- Trigger (0020): any company/investor set to `registered` automatically gets
  attendee_profiles rows — NO email sent.
- Invoices sync to budget receivables and lead `payment_status` (0010/0011).
- Migrations 0001–0038 all applied. Notables: 0007 default-allow access +
  `hidden` role, 0012 attendee portal, 0014–0016 SignWell + public_name,
  0017 signed→registered, 0018 company_contacts, 0019 platform config, 0020
  auto attendees, 0021 blocked slots + blocklist, 0022 app_secrets, 0023
  meeting_emails_enabled + email_throttle.

### Live state (2026-11-02)
- Conference `mining-summit-2026` (id 7ac8254a-ff16-4b27-a964-2d3d0041174d),
  public_name "Above & Beyond Mining Summit", timezone America/Phoenix,
  meeting_date 2026-11-24, slots 08:00–15:30 (lunch 12:00–12:30, slot 25 /
  stride 30), doors_open 07:45, farewell 15:45, **meeting_emails_enabled = TRUE**.
- 99 companies (24 registered), 120 investors (48 registered); 78 attendee
  rows (30 company people, 48 investors), 0 without email, 76 invited, 77
  logins; ~222 active meetings; 11 portal messages; 23 invoices; 30 company
  contacts.
- Staff (account_type staff): jay@thedeepdive.ca (super admin),
  evofarizona@gmail.com Brian Mildebrandt (super admin), steve.r.hyland@
  gmail.com Steve Hyland (super admin), admin@thedeepdive.ca (Jordan alt),
  chriz@thedeepdive.ca. Attendee logins = account_type 'attendee' (76).
  The numa.pentest account is gone. One stray login with no attendee row:
  ameckler@180-advisory.com (pending) — ask Jordan before touching.
- Test data still present: "TEST Company (delete after testing)" and an old
  "Test Co" — remind Jordan to delete before Nov 22.

---

## 6. OPEN ISSUES / TODO (as of 2026-11-02)

- **DMARC still missing** for abovebeyondsummit.com (checked Nov 2) → portal
  emails likely land in junk. Jordan must add Cloudflare DNS TXT `_dmarc` =
  `v=DMARC1; p=none; rua=mailto:jay@thedeepdive.ca`. Remind him once.
- Resend free plan = 100 emails/day shared with partner; with notifications
  ON + broadcasts, watch for limit errors (Resend dashboard is the partner's).
- Delete test data before the event (see Live state).
- Possible next asks: accepted/declined meeting emails, table/room
  assignment UX for the day, printable day-of schedules per company/investor,
  check-in view. Don't build unasked.

### Change log of recent fixes (most recent last)
1. ~~Timezone bug~~ FIXED v6.64 (migration 0024): conference timezone is now
   `America/Phoenix`; slots verified 8:00 AM Arizona = 15:00 UTC.
2. Staff self-sign-up: FIXED v6.65 (migration 0025). `profiles.account_type`
   = staff | attendee | pending. New self-sign-ups are `pending` (no CRM data
   via RLS or pages, sent to /pending). Attendee logins are created with
   app_metadata account_type=attendee and can only use the portal. Only super
   admins can change type (DB trigger guard). `/admin/users` is now
   **Accounts** (all logins, type, last sign-in, Make staff / Revoke).
   `numa.pentest.1791822865@gmail.com` is pending + unconfirmed — Jordan may
   delete it from Accounts. Attendee data lockdown DONE v6.66 (migration 0026): attendee logins
   have NO RLS read on companies/investors/conferences or other attendees'
   rows; portal pages read via service client using ONLY
   COMPANY_PUBLIC_COLUMNS / INVESTOR_PUBLIC_COLUMNS (src/lib/platform.ts).
   Any new portal page must follow the same pattern.
3. Jordan adds DMARC TXT record (see §2) — reset email went to junk.
4. DONE v6.66: crm.abovebeyondsummit.com is live on the conference-crm Vercel
   project. Middleware (src/lib/portalDomain.ts) makes that host portal-ONLY:
   any non-/platform page (incl. /login, /conferences, /admin) redirects to
   /conferences/mining-summit-2026/platform. All attendee email links + email
   images use PORTAL_ORIGIN. Staff CRM stays on crm.thedeepdive.ca.
   Console links to staff CRM pages must be ABSOLUTE `${STAFF_ORIGIN}/…`
   (target _blank) — relative links bounce on the portal host. Admin console
   has its own Accounts tab (`/platform/admin/accounts`, shared loader
   `src/app/admin/users/loadAccounts.ts`).
5a. v6.69: multiple people per company/investor — "+ Add person" / Edit /
   Remove on console Attendees (PersonDialog.tsx) and on CRM company/investor
   pages (LeadAttendees.tsx); all via /api/platform/admin/attendees (super
   admin, never emails). One email = one attendee per conference (unique
   index). Migration 0027: deleting a company/investor also deletes its
   attendee logins rows, blocked slots and do-not-meet rows.
   TEMP TEST DATA (delete before launch): "TEST Company (delete after
   testing)" (jordan.douglas.lutz@gmail.com) and "TEST Investor (delete after
   testing)" (admin@thedeepdive.ca), both stage registered. Also an older
   "Test Co" company (admin@thedeepdive.ca, verbal_commit).
5b. v6.70: super admins previewing ("View as") can now perform every
   attendee action (findActingAttendee in src/lib/portal-api.ts honours the
   platform_impersonate cookie). Doors open = conferences.doors_open_time
   (07:45, migration 0028). Directory lists only companies/investors with
   attendee rows; ?slot=<iso> shows only those free at that slot (confirmed
   meetings + self-blocked slots, via busySlotsByLead) and pre-selects the
   slot in the request form. Schedule's open slots link there.
5c. v6.71: Reschedule — either side can propose a new time for a CONFIRMED
   meeting (counter route; status→countered, meetings.reschedule_from = old
   time, scheduled_time kept so the old slot stays booked). Accept → moves;
   decline / "withdraw — keep original" → reverts to accepted at old time
   (event kinds 'reschedule'/'keep', migration 0029). Busy checks count any
   meeting with scheduled_time not declined/cancelled. Only COMPANIES can
   have extra people (UI + API enforce; investors = one person each).
5d. v6.72: Attendees page shows a "can't sign in yet" panel listing
   registered leads with no attendee row + reason (no email / email already
   used by another lead) with Add email + Open in CRM. As of Oct 14: Zang
   International (co, no email); investors Paige Capital, Claude Drolet,
   Brian Allesory, Mi3, Steve Yeomans (no email); New Break Resources Ltd.
   investor shares mfarrant@ email with the New Break company record.
5e. v6.73 (migration 0030): attendee_profiles.email is NULLABLE. Registered
   leads with no usable email get a placeholder attendee (email NULL, shown
   "No email on file"): they appear in the directory and can be booked, but
   can't sign in / get invites / passwords until "Add email". Trigger +
   backfill_attendee_placeholders(conf) RPC (sync calls it and removes
   placeholders once a real-email row exists). Always null-guard
   attendee.email in new code.
5f. v6.75: avoid-list picker, directory profiles and meeting requests only
   allow REGISTERED (attending) companies/investors.
5g. v6.76 (migration 0031): direct messaging. Tables portal_messages (one
   thread per company↔investor pair, shared by all their people) +
   portal_thread_reads (per-person unread marker); service-only. Pages
   /platform/messages and /platform/messages/[kind]/[id] (polls every 15s);
   POST /api/platform/messages (registered-only, refused if either side is
   on the other's do-not-meet list). Nav: Schedule · Directory · Requests
   (was Inbox) · Messages (unread badge) · Settings. "Message" buttons on
   directory profiles + meeting pages. Email notify (notifyMessage) uses the
   same switch as meeting emails, throttled 1 per person per thread / 30 min.
   Admin previews don't mark threads read.
5h. v6.77: Activity log shows lead name (linked), contact + email,
   "Website" actor, New tag on web sign-ups.
5i. v6.78 (migration 0032): company portal profile — companies.category
   (Explorer/Developer/Producer/Industrials/Royalty/Precious Metals Dealer) + primary_metal (Gold,
   Silver, Copper, Tungsten, Phosphate, Nickel, Polymetallic, or null) +
   website + about. Edit via CompanyProfileEditor (CRM company page, and
   console tab "Company profiles"); API /api/admin/companies/[id]/profile.
   Portal directory shows category · metal, filters by them, profile shows
   website + blurb. Day 1 (Sun Nov 22) site visit / golf: table
   conference_activities (kind site_visit|golf, title, when_text, location,
   details) + attendee_profiles.day1_activity (site_visit|golf|none|null).
   Console tab "Day 1" edits details, assigns per person, CSV download;
   API /api/platform/admin/day1. Attendee Schedule shows their Day 1 card.
5j. v6.79 (migration 0034): ONE list of people per company — DB triggers
   keep company_contacts (CRM Contacts) and company attendee_profiles
   (portal logins) in sync both ways (contact with email at a registered
   company → attendee; company attendee → contact; deletes mirror; attendee
   only deleted if never signed in). Portal Settings "People attending"
   now goes through /api/platform/company-contacts (service client) — the
   direct-table version broke after the 0026 lockdown.
5k. v6.80 (migration 0035): ONE booked meeting per time slot per company
   (all its contacts share the schedule) and per investor — partial unique
   indexes meetings_one_per_slot_company/_investor (scheduled_time not null,
   status not declined/cancelled). App checks via slotConflict() in
   src/lib/portal-api.ts on propose, accept, counter, admin create/edit;
   slotErrorMessage() maps DB violations. (TEST Investor record has been
   deleted by Jordan; TEST Company remains.)
5l. v6.81 (migration 0036): every company contact sees the SAME schedule.
   Meetings/requests are keyed by company (portal Schedule + Requests read
   via service client by lead id). Day 1 activity is company-wide: assigning
   one contact assigns all; new contacts inherit (trigger
   inherit_company_day1).
5m. v6.84: console "Emails" tab (/platform/admin/emails) — branded email to
   registered portal attendees: Companies / Investors / Everyone (people with
   an email, deduped), "Send test to me", confirm before send. API
   /api/platform/admin/broadcast (super admin; preview → count). Uses
   sendResendBatch (Resend /emails/batch, 100 per call), reply-to = admin.
   brandedEmail now omits the button when buttonLabel is "".
   v6.85: message box is RichTextEditor (src/components/RichTextEditor.tsx,
   contentEditable + execCommand; bold/italic/underline/size/colour/lists/
   align/link). Server sanitizes with src/lib/emailHtml.ts
   (sanitizeEmailHtml whitelist + htmlToText); brandedEmail accepts
   bodyHtml/bodyText.
5n. v6.86: "Signed in" = real auth last_sign_in_at (src/lib/signins.ts
   lastSignIns()). Admin set-password no longer stamps accepted_at; status
   for a login that exists but was never used is "Password set". Overview
   "Logged in" counts real sign-ins.
5o. v6.87: attendee sign-in / accept / reset / sign-out go through our own
   domain (/api/platform/login [public], /api/platform/new-password,
   /api/platform/logout) instead of the browser calling supabase.co directly
   — fixes intermittent "NetworkError" from blockers / office networks.

---

5p. (Nov 2, migration 0038) attendee logins were labelled 'pending' because
   GoTrue writes app_metadata after the insert trigger; fixed 76 rows +
   triggers sync_profile_account_type (auth.users update) and
   mark_profile_attendee (attendee_profiles.user_id set).

5q. Nov 2–10 (v6.88–v6.94): change email of signed-in attendee (moves auth login, blocked for staff/duplicate logins); Day 1 roster page (day1/list?kind=site_visit|golf, print/download); broadcast skips invalid addresses (Brian Burrows investor email is literally "n/a" — left as is); portal Schedule picks accepted meeting per slot (rank accepted > reschedule > pending; declined/cancelled ignored). EVENT PROGRAM (migration 0039): table conference_program_items (day, start/end, title, note, location) + conferences.program_published (FALSE until Jordan publishes — he REQUIRES previewing first). Admin tab Program (/platform/admin/program): edit items, preview as any attendee + "as it looks on" date (?as_of= for admins), Publish toggle. Portal: meetings first; meeting-day items merged into the grid (replace old Farewell row when shown); other days folded in "Full event program"; on Nov 22/23 that day's program is featured on top (Arizona date). Open: Fogo de Chão address blank; "Doors open 7:45" line vs 7:00 breakfast — ask Jordan.

5r. v6.95 (migration 0040): companies.slot_capacity (default 1; ONLY Zang International = 3, Jordan's explicit exception). Unique index meetings_one_per_slot_company replaced by trigger enforce_company_slot_capacity (advisory lock, errcode 23505, message contains one_per_slot). Investors still 1/slot (index unchanged). slotConflict/companySlotCapacity in portal-api.ts, busySlotsByLead, counter route, meeting page picker, portal Schedule (multiple rows per slot + "Open" row when room) and admin grid (arrays) all capacity-aware. Auto-match (match.ts) still treats every company as 1/slot.

5s. v6.96 (migration 0041): "Declined" is sticky — trigger auto_register_on_signed and all SignWell routes (webhook/refresh/refresh-all/status) never move a declined company back to registered. CopAur Minerals (cancelled after signing) set to declined Nov 10, its 7 pending requests cancelled, unused portal login removed (CRM contact kept). 2 draft invoices for CopAur still exist.

5t. v6.97 (migration 0042): Day 1 site visit/golf is PER PERSON (day1 API no longer expands to colleagues; inherit_company_day1 trigger dropped). Supersedes the company-wide Day 1 part of 5l. Amex Gold Mining: Aaron Stone golf, others none.

5u. v6.98: registration intake — same EMAIL = same person (update). Same ORG name but different/missing email no longer overwrites: company → extra company_contact (addCompanyContact), investor → new investor record. guests[] with email become real contacts/investors. (Bug lost a person at IBN on Nov 11; Seamus Byrne re-added by hand as "Seamus Byrne - IBN".)

5v. v6.99 (migration 0043): attendee_blocked_slots.locked (admin-set; attendees can't remove, DELETE route refuses non-super-admin) + reason shown on portal Schedule (🎙 row), Settings (fixed pill) and admin grid. slotConflict now also refuses blocked times on either side (propose/accept/counter/admin create). 16 "The Deep Dive Interview · <15-min time>" locked blocks on Nov 24 (2 per slot) — no interview slot for Minaurum, Peruvian Metals, Rio Silver (fully booked); excluded by Jordan: Amex Gold, Blue Jay Gold, First Phosphate, Power Metallic, Rackla. Nov 16: Jordan had 3 Piggo's Trading Desk meetings cancelled (no emails) to add interviews: Rio Silver 10:00, Peruvian Metals 11:00, Minaurum 1:00 PM → 19 interviews. Admin console tab Interviews (/platform/admin/interviews) lists them (v7.00). NOTE: scripts/supabase-sql.sh truncates output at 4000 chars.

5w. v7.01: directory/[kind]/[id] "Request a meeting" busy check is capacity-aware (Zang). v7.02 (migration 0044): close_dead_requests(conf) RPC cancels pending requests whose time is filled (investor booked, company at capacity, or either side blocked) + meeting_events 'cancel' note; called after accept, admin create/edit, auto-match commit, block POST (closeDeadRequests in portal-api.ts). Nov 17 run closed 99 of 137 pending. Monday program replaced Nov 17 (Kickoff removed, Amit Hazan added, breakfast 7:30–8:55).

5x. v7.03 (migration 0045): close_dead_requests and slotConflict only count booked meetings + ADMIN-LOCKED blocks — attendees' own self-blocks never close or block acceptance of existing requests (self-blocks still stop NEW propose/counter). 0045 reopened 7 requests wrongly closed by 0044 (6 were Shawn Balaghi's; he self-blocked 12 of 14 slots Nov 16).

5y. v7.04 (migration 0046): companies.meeting_table ("Table 1" Alex Metals … "Table 24" Zang, alphabetical); trigger meeting_default_table fills meetings.location from it when blank (admin can override per meeting). Portal Schedule shows "Name · Table N" on confirmed meetings.

5z. v7.05 (migration 0047): company_extra_slots (bookable times outside the Tuesday grid; location default "Remote — video call"). Rackla Metals Mon Nov 23 9:00/9:30/10:00 and Power Metallic 1:00/2:00/3:00 (Phoenix), 25 min, remote (they attend remotely; Tuesday meetings left alone). Shown in company profile "Request a meeting" under a Monday heading (src/lib/extraSlots.ts); booked ones appear in portal Schedule "Other meetings"; meeting_default_table uses the extra slot's location. Admin grid is Tuesday-only (list view shows them).

6a. v7.06: admin meetings grid has an "Other days · remote meetings" section (ExtraGrid) for company_extra_slots. v7.07: admin tab Schedules (/platform/admin/schedules) → print page /schedules/print?side=company|investor&id=a,b|all=1 (src/lib/printSchedule.ts): US Letter, black/gold letterhead with logo-transparent.png, one schedule per page, Tuesday grid + table + interview + lunch + program items (if published) + Other meetings + Day 1 line. Nov 21: name tags PDF (DK-2113 62x100mm) made outside the CRM.

6b. v7.08: admin tab Name tags (/platform/admin/nametags): single tag maker — Company / Investor / Guest-Staff-Speaker templates, attendee lookup, live 100×62 mm preview, @page 100mm×62mm print for Brother QL-820NWBc DK-2113.

6c. Nov 23 (migration 0048): meeting_default_table rewritten — remote location when scheduled/proposed time is a company extra slot, else company table; 14 Tuesday meetings had NULL location (fixed by touching rows). Rob Saltsman: 3 pending accepted + Ravena 2:30 booked by admin.

6d. v7.11 (migration 0049): admin tab Thank-you emails (/platform/admin/thankyou, src/lib/thankyou.ts, API /api/platform/admin/thankyou): personalized post-event emails — companies (each attending person) get investors met (email); investors get companies met (contact · email · phone). Preview, Send test, Send all per side; thankyou_sends prevents duplicates. Only sends when Jordan presses Send.

6e. v7.13 (Dec 3): invoice PDF "unitsPerEm" crash again — cause: package-lock.json
   was stale (June, no @react-pdf entries) so every Vercel build pulled the newest
   @react-pdf sub-packages; Nov 26 releases (render 4.7.2 / textkit 7.1 / font 4.2)
   mismatched renderer 4.1.5. Fix: renderer 4.9.2 + regenerated full lockfile
   (next 15.5.29, react 19.3.1). Verified local render + next build. If PDFs break
   again, check `npm ls @react-pdf/*` for mixed major versions first.
   v7.14: pdfkit 0.21 lazy-requires standard fonts (Helvetica) → not traced by
   Vercel → "Cannot load the standard font". Fixed via next.config.mjs
   outputFileTracingIncludes `./node_modules/pdfkit/js/standard-fonts/**`.

## 7. History (condensed)

- **v1–v6.9 (Jul–Aug):** Google-sheet → Next.js/Supabase CRM; multi-conference
  URLs; roles (super_admin, conference_admin, finance, recruiter, viewer,
  hidden); default-allow access with per-user hiding; private conferences;
  budget with JV entity splits + management fees; AdsPlatform client discount
  detection (company-name only — Jordan hated ticker tagging); Project Hub
  two-way tasks; invoices with PDF, Gmail send, Claude-drafted emails; group
  email compose with segments; registration intake; email/password login;
  user deletion; invoice issuer name/address/wire instructions (wide,
  resizable inputs). Styling copied from thedeepdive.ca / hub.thedeepdive.ca.
- **v6.10–v6.38:** invoice fixes (Due upon receipt, "Hi [name],", edit/delete,
  public name, budget receivable sync, no invoice # in body, no "due TBD");
  investor types; partner registration API + duplicate scanner/merge;
  Pending Approval stage; SignWell integration (template field mapping,
  signer enters own name, multi-template Pricing A/B, status column on
  Companies, manual override, refresh-all/auto-sync, reminder without void,
  case-insensitive statuses, Draft-race polling); version stamp.
- **v6.39–v6.50:** invoice PDF font crash saga (fixed: bundled Roboto as
  base64 data URLs, pinned react-pdf 4.1.5); comma thousands; signed →
  registered; intake field variants; bulk delete; company contacts +
  SignWell recipient picker; standalone white-label handoff doc.
- **v6.51–v6.58:** attendee 1-on-1 platform; zero-click deploys + API
  migrations; master super admin; admin meetings/auto-match; auto attendees
  from registered; blocked slots + do-not-meet; real A&B branding; contrast
  fixes; mobile/desktop redesign.
- **v6.59–v6.63 (Oct 7–12):** admin set-password (no email) for attendees +
  staff; reset pages; /account change password; /auth/confirm; A&B admin
  console + `(staff)` route group (fixed layout-until-refresh bug); Resend
  for all attendee/auth email; branded email template; meeting request/counter
  notifications behind switch.

- **v6.64–v6.87 (Oct 14 – Nov 2):** Phoenix timezone; account types +
  Accounts tab; attendee data lockdown; crm.abovebeyondsummit.com portal-only
  domain; transparent logo; multi-person companies (contacts ⇄ attendees
  sync); "no email on file" placeholders; registered-only directory with
  slot filter; reschedule; one meeting per slot per company/investor;
  identical schedule for all company contacts; direct messaging; activity
  log names; company profiles (category incl. Precious Metals Dealer, metal,
  website, blurb); Day 1 site visit/golf; farewell 15:45; console Emails tab
  with rich text; real "Signed in" status; server-side attendee login.

Full original transcripts are on Jordan's Mac in the Cowork session; the two
detailed context summaries are in `docs/HISTORY_SUMMARIES.md`.
