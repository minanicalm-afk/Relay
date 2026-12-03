<div align="center">

<img src="public/brand/logo.png" alt="Novacycle logo" width="320" />

# Novacycle Technologies Ltd

**Turning E-Waste into Opportunity.**

## System Handover Report

| | |
| --- | --- |
| **Client** | Novacycle Technologies Ltd |
| **Prepared by** | Needs confirmation |
| **Version** | 1.0.0 (package version in `package.json`) |
| **Handover date** | 3 December 2026 |
| **Repository package name** | `relay` |
| **Audience** | Novacycle management and the technical team that will operate the site |

**Confidentiality.** This document describes how the Novacycle website is built, where data is stored, and which accounts must be controlled by the client. It does not contain passwords, API keys, or tokens. Share it only with people who need to operate or maintain the system.

</div>

<div style="page-break-after: always;"></div>

## Table of contents

0. [Cover page](#novacycle-technologies-ltd)
1. [Executive summary](#1-executive-summary)
2. [System overview](#2-system-overview)
3. [Hosting and infrastructure](#3-hosting-and-infrastructure)
4. [Project structure](#4-project-structure)
5. [Features and functionality](#5-features-and-functionality)
6. [Forms inventory](#6-forms-inventory)
7. [Database design](#7-database-design)
8. [APIs and integrations](#8-apis-and-integrations)
9. [Authentication and authorization](#9-authentication-and-authorization)
10. [Security review](#10-security-review)
11. [Configuration and environment](#11-configuration-and-environment)
12. [Deployment guide](#12-deployment-guide)
13. [Setup and local development](#13-setup-and-local-development)
14. [Testing and quality](#14-testing-and-quality)
15. [Performance, monitoring and maintenance](#15-performance-monitoring-and-maintenance)
16. [Known issues, limitations and technical debt](#16-known-issues-limitations-and-technical-debt)
17. [Recommendations](#17-recommendations)
18. [Handover checklist](#18-handover-checklist)
19. [Glossary and appendices](#19-glossary-and-appendices)

---

## 1. Executive summary

Novacycle Technologies Ltd uses this website to explain its e-waste and community work, collect enquiries, estimate buyback offers, and let staff manage those requests.

Visitors can read about services, community activities, the team, and contact details. They can send a contact, partnership, event, or sell enquiry. A sell enquiry produces an indicative price in Kenyan shillings. The price is calculated on the server from the device details and the staff price catalog. It is not a payment and it is not a final purchase.

Customers can create an account with email and password, or with Google. After they confirm an email address, later forms that use that address can be attached to the account. Staff with the right role can sign in to an operations area at `/admin` to update submissions, devices, prices, team profiles, and user roles.

The public site and the operations area are one Next.js application. Records are stored in PostgreSQL. Email is sent through Resend. Team profile photos are stored in Vercel Blob and shown through the site. There is no online payment.

The file `README.md` still says the site has no backend and that forms only open WhatsApp. That description is out of date. The running application saves forms and sends email, then also opens WhatsApp so the visitor can send a chat message.

---

## 2. System overview

### 2.1 Business problem

Novacycle collects, repairs, recycles, donates, and buys used electronics in Juja and Nairobi, and runs community programmes. The site gives the public one place to understand those services, ask for a pickup or partnership, register for an event, and request a buyback estimate. It gives staff one place to see those requests and keep the public team page and price list current.

Business details that appear on the site, including the phone number, email, hours, and Juja map pin, are set in `src/lib/config.ts`.

### 2.2 Who uses it

| Role | What they do | Where |
| --- | --- | --- |
| Visitor | Reads pages, sends a form, may open WhatsApp or Google Maps | Public pages |
| Customer | Creates an account, confirms email, views their own saved requests, edits their profile | `/sign-up`, `/sign-in`, `/account` |
| Staff | Updates submission status, schedule, notes, and device outcome | `/admin` |
| Viewer | Reads submissions, devices, and the user list. Cannot change them | `/admin` |
| Admin | Staff powers, plus team profiles. Can read users but cannot create or change accounts | `/admin` |
| Super admin | Everything an admin can do, plus creating users and changing roles | `/admin/users` |

Role names in the database are `CUSTOMER`, `STAFF`, `VIEWER`, `ADMIN`, and `SUPER_ADMIN`. Permissions are listed in `src/lib/rbac.ts`.

### 2.3 Architecture

The browser talks to one Next.js application. That application draws the pages and answers the API routes. Data is stored in PostgreSQL through Prisma. Email, Google sign-in, maps, WhatsApp, and photo storage are outside services.

```mermaid
flowchart LR
  visitor[Visitor or staff browser]
  app[Next.js application]
  db[(PostgreSQL)]
  mail[Resend email]
  google[Google sign-in]
  blob[Vercel Blob photo store]
  wa[WhatsApp]
  maps[Google Maps]

  visitor --> app
  app --> db
  app --> mail
  app --> google
  app --> blob
  visitor --> wa
  visitor --> maps
```

WhatsApp and Google Maps are opened in the visitor's browser. The application does not send chat messages or map data through its own server, except that a form is saved before WhatsApp opens.

### 2.4 Tech stack

Versions below are the versions declared in `package.json`. A leading `^` means the installed copy may be a later compatible release. The lockfile records the exact install.

| Layer | Choice | Version in `package.json` |
| --- | --- | --- |
| Language | TypeScript | `^5.7.2` |
| User interface | React | `19.0.0` |
| Application framework | Next.js App Router | `15.5.29` |
| Styling | Tailwind CSS | `^3.4.17` |
| Validation | Zod | `^3.24.1` |
| Database access | Prisma Client | `^6.19.3` |
| Database | PostgreSQL | Provider in `prisma/schema.prisma`. Server version: Needs confirmation |
| Passwords | bcryptjs | `^3.0.3` |
| Sign-in tokens | jose | `^6.2.18` |
| Email | resend | `^6.40.1` |
| File storage | `@vercel/blob` | `^2.9.0` |
| Icons | lucide-react | `^0.469.0` |
| Lint | ESLint with `eslint-config-next` | ESLint `^8.57.1`, config `15.5.29` |

Fonts are Outfit and Plus Jakarta Sans, loaded by Next.js in `src/app/layout.tsx`. They are served with the site, not from a separate font website at runtime.

---

## 3. Hosting and infrastructure

### 3.1 What the repository shows

| Part | What the code uses | Evidence | Live account |
| --- | --- | --- | --- |
| Website and API | Next.js server. `README.md` says deploy to Vercel or any Next.js host | `README.md`, `package.json` | Needs confirmation |
| Database | PostgreSQL, with a pooled URL and a direct URL | `prisma/schema.prisma` | Needs confirmation. The privacy page names Neon in the United States (`src/app/privacy/page.tsx`) |
| Team photos | Vercel Blob, private store, then a same-site image route | `src/app/admin/api/team/image/route.ts`, `src/app/media/team-photo/[...path]/route.ts` | Needs confirmation |
| Email | Resend | `src/lib/form-mail.ts`, `src/lib/email-verify.ts` | Needs confirmation |
| Google sign-in | Google OAuth | `src/lib/google-auth.ts` | Needs confirmation |
| Maps | Google Maps embed and directions links. No Google Maps API key in the code | `src/lib/config.ts` | No paid Maps key is referenced |
| Chat | `wa.me` links | `src/lib/config.ts` | The WhatsApp number in `siteConfig` |
| Payments | None | No payment package or route | Not applicable |
| CI/CD | None in the repository | No `.github` workflows, no `vercel.json`, no `Dockerfile` | Needs confirmation |

There is no `vercel.json`, `netlify.toml`, or Dockerfile. Hosting is therefore not fully described by the repository. The privacy page states that the site is hosted on Vercel and that records are in Neon Postgres in the United States. Treat the named vendors as the intended platform, and confirm the actual project, plan, and region with the account owner.

### 3.2 Domain, DNS, SSL, and CDN

- The canonical site address in code is `https://techgive.co.ke` (`src/lib/config.ts`, field `url`). It is used for page metadata, the sitemap, and `robots.txt`.
- Whether that domain currently points at this application: **Needs confirmation**.
- SSL, DNS host, and CDN settings are not in the repository. If the site is on Vercel, Vercel normally terminates HTTPS. **Needs confirmation.**
- Social links in `siteConfig.socials` point at the homepages of Instagram, LinkedIn, Facebook, and X, not at Novacycle profiles. Replace them before treating the footer as final.

### 3.3 Environments

| Environment | How it behaves |
| --- | --- |
| Local development with `DATABASE_URL` | Uses the real database. Cookies are not marked secure. |
| Local development without `DATABASE_URL` | Demo mode. Data stays in memory and disappears when the process stops (`src/lib/prisma.ts`). A demo super-admin record exists only in that memory store. |
| Production | Refuses to start if `DATABASE_URL` is missing. Refuses to sign anyone in if `AUTH_SECRET` is missing. Session cookies are marked secure. |

No separate staging configuration is in the repository. **Needs confirmation** whether a staging site exists.

### 3.4 Accounts the client should own

- Source repository. The local git remote is `https://github.com/minanicalm-afk/Relay.git` on branch `main`. Transfer of that GitHub repository: **Needs confirmation**.
- The hosting project (intended: Vercel).
- The PostgreSQL project (intended: Neon), including backups and the connection strings.
- The Vercel Blob store used for team photos.
- The Resend account and the sending domain.
- The Google Cloud OAuth client used for sign-in.
- The domain and DNS account for the public hostname.
- The Google account and WhatsApp number published on the site.

Plan names and monthly prices are not in the repository. Recurring cost: **Needs confirmation**.

---

## 4. Project structure

```text
techGive/
  prisma/schema.prisma     Database models
  prisma/seed.js           Creates or promotes the first super admin
  public/brand/            Logo files
  public/community/        Community photographs
  public/images/           Other local photographs
  src/app/                 Pages and API routes
  src/components/          Page sections and forms
  src/lib/                 Shared business logic
  package.json             Dependencies and scripts
  next.config.ts           Image hosts and security headers
  tailwind.config.ts       Brand colours and motion
  README.md                Getting started. Parts of it are out of date
```

### 4.1 `src/app`

Pages use the Next.js App Router. A folder with `page.tsx` is a URL.

| Path | File | Purpose |
| --- | --- | --- |
| `/` | `src/app/page.tsx` | Home |
| `/services` | `src/app/services/page.tsx` | Service list |
| `/services/[slug]` | `src/app/services/[slug]/page.tsx` | One service. Slugs come from `src/lib/data.ts` |
| `/sell` | `src/app/sell/page.tsx` | Buyback flow |
| `/community` | `src/app/community/page.tsx` | Community stories and event registration |
| `/partnerships` | `src/app/partnerships/page.tsx` | Partnership page and form |
| `/about` | `src/app/about/page.tsx` | Team, loaded from the database |
| `/faq` | `src/app/faq/page.tsx` | Questions |
| `/contact` | `src/app/contact/page.tsx` | Contact details, form, and map |
| `/privacy` | `src/app/privacy/page.tsx` | Privacy notice |
| `/sign-in`, `/sign-up` | matching folders | Account entry |
| `/account` | `src/app/account/page.tsx` | Customer or staff profile and own requests |
| `/admin-login` | `src/app/admin-login/page.tsx` | Redirects to `/sign-in?next=/admin` |
| `/admin` and nested pages | `src/app/admin/` | Operations console |
| `/media/team-photo/...` | `src/app/media/team-photo/[...path]/route.ts` | Serves a private team photo |
| `sitemap.xml`, `robots.txt` | `src/app/sitemap.ts`, `src/app/robots.ts` | Search indexing. Admin, account, and `/api/` are disallowed |

`src/app/icon.png`, `src/app/apple-icon.png`, and `src/app/favicon.ico` are the browser icons. `src/app/layout.tsx` wraps public pages in `SiteShell`. Admin, sign-in, and sign-up skip the public header and footer (`src/components/layout/SiteShell.tsx`).

There is no `middleware.ts`. Protection is done inside the admin layout and each API route.

### 4.2 `src/components`

| Folder | Role |
| --- | --- |
| `layout` | Header, footer, logo, WhatsApp button |
| `home` | Home sections |
| `forms` | Contact and partnership forms |
| `sell` | Multi-step buyback form |
| `community` | Event registration |
| `auth` | Sign-in, sign-up, Google button |
| `account` | Profile form |
| `admin` | Dashboard charts, team, users, prices, devices, submissions |
| `shared` | Heroes, calls to action, and other repeated blocks |
| `ui` | Buttons and small layout pieces |

### 4.3 `src/lib`

| File | Role |
| --- | --- |
| `config.ts` | Public business details and map, WhatsApp, and email links |
| `data.ts` | Marketing copy, services, starter team text, testimonials, impact figures |
| `pricing.ts` | Offer rules and device categories |
| `server-pricing.ts` | Matches an offer to the database price catalog |
| `form-mail.ts` | Sends form copies through Resend |
| `email-verify.ts` | Email confirmation links and attaching confirmed submissions |
| `auth.ts`, `auth-secret.ts`, `auth-edge.ts` | Passwords, session cookie, session checks |
| `google-auth.ts`, `safe-next.ts` | Google sign-in and safe return paths |
| `rbac.ts` | Role permissions |
| `authorize-admin.ts` | Admin API permission and cross-site check |
| `prisma.ts` | Database client and in-memory demo mode |
| `rate-limit.ts` | Request limits |
| `team.ts`, `team-photo.ts` | Team seeding, initials, photo paths |
| `dashboard.ts` | Figures for the admin charts |
| `submissions-client.ts`, `offers-client.ts` | Browser calls to the form and offer APIs |
| `whatsapp.ts`, `whatsapp-copy.ts` | Opening WhatsApp with a prepared message |

---

## 5. Features and functionality

### 5.1 Public marketing site

Home, services, about, FAQ, community, partnerships, contact, and privacy are server-rendered pages. Service detail pages are generated from the six services in `src/lib/data.ts`:

- `e-waste-collection`
- `donations`
- `community-partnerships`
- `it-upgrades`
- `repair-refurbish`
- `buyback`

The header shows the location as Nairobi, Kenya. The full Juja address and Nairobi drop-off text are on the contact page and in `siteConfig.locations`.

Impact figures such as “12,000+ devices collected” are fixed text in `src/lib/data.ts` (`impactStats`). They are not counted from the database. `README.md` says to replace them with verified numbers before treating them as published facts.

Testimonials in `src/lib/data.ts` are also fixed copy. Confirm that each quote and name is approved for publication.

### 5.2 About page and team

`src/app/about/page.tsx` reads the `TeamMember` table. If that table is empty, `ensureTeamMembers()` in `src/lib/team.ts` copies the starter leadership and partner text from `src/lib/data.ts`. Later edits in `data.ts` do not change a table that already has rows. Staff change the live team in `/admin/team`.

Leadership and partners are two groups. Partner cards scroll horizontally. If a person has no photo, the card shows initials from `initialsFromName`.

### 5.3 Contact, partnership, and events

1. The visitor fills the form.
2. The browser checks the required fields.
3. The browser sends the form to `POST /api/submissions`.
4. The server checks the payload, stores a submission, and emails the team and the visitor when an email address was given and Resend is configured.
5. Contact and partnership forms then open WhatsApp with the same details. The visitor still has to press send in WhatsApp.
6. Event registration does not open WhatsApp. It shows a confirmation on the page if the save succeeds.

### 5.4 Sell and instant offer

`src/components/sell/SellForm.tsx` is a three-step flow.

1. Device type, brand, model, age, and condition.
2. Accessories, notes, local photos, a local receipt, and optional name and email. The offer is requested from `POST /api/offers/calculate`.
3. The visitor sees the estimate. The form is saved with `POST /api/submissions`. The stored offer is calculated again on the server. The amount calculated in the browser is not trusted.
4. Accept and bargain open WhatsApp. Accept also asks the server to mark the submission `IN_PROGRESS`. Cancel marks it `CANCELLED`. Those updates use the submission id and a secret token returned when the form was saved (`PATCH /api/submissions/[id]`).

Photos and receipts are not uploaded. The server stores the file name and the photo count only. The privacy page and the sell form say this.

The estimate is indicative. `src/lib/pricing.ts` starts from a category base, then adjusts for brand, age, condition, and accessories. If an active `DevicePrice` rule matches, that catalog price becomes the base (`src/lib/server-pricing.ts`).

### 5.5 Accounts

- Email sign-up creates a customer with `emailVerified` false, emails a 24-hour link, and does not sign the person in.
- The link hits `GET /api/auth/verify-email`. On success the address is marked confirmed and unattached submissions with that email are linked to the account.
- Email sign-in checks the password and sets a session cookie.
- Google sign-in is offered only when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set. Google must report the email as verified. A new Google user becomes a customer. An email that staff created in advance keeps the role staff assigned.
- `/account` shows the profile and submissions already linked to that user. It does not list other people's unclaimed rows.
- Changing the email clears confirmation, sends a new link, and ends other sessions. Changing the password also ends other sessions.

### 5.6 Operations console

`src/app/admin/layout.tsx` requires a signed-in user with `admin:access`. Everyone except `CUSTOMER` has that permission.

| Page | What staff can do |
| --- | --- |
| `/admin` | Counts, charts for the last 30 days, 9 months, weekdays, and 7 days, recent submissions. “Active team” counts active users who are not customers |
| `/admin/submissions` and `/admin/submissions/[id]` | Read and update status, assignee, schedule, and notes |
| `/admin/devices` and `/admin/devices/[id]` | Read devices and set status plus an outcome note |
| `/admin/prices` | Create and edit catalog prices |
| `/admin/team` | Create, edit, remove, and upload team photos |
| `/admin/users` | Super admin only for writes. Create a password user or reserve an email for Google, and change role or active status |
| `/admin/profile` | The signed-in person's own profile |

Charts are built in `src/lib/dashboard.ts` and drawn in `src/components/admin/DashboardCharts.tsx`. Empty charts use a scale of 0, 5, and 10. Weekdays use the Africa/Nairobi time zone.

### 5.7 WhatsApp, maps, and search

- The floating WhatsApp button and many links use `whatsappUrl()` and the number `254729843111`.
- Contact embeds Google Maps and links to driving directions from the visitor's location.
- `src/app/sitemap.ts` lists the public pages. `src/app/robots.ts` tells crawlers not to index admin, account, or API routes.

---

## 6. Forms inventory

No form uses CAPTCHA or a honeypot. Public form, login, register, offer, and status routes are rate-limited. Admin writes check that the browser origin matches the site. Public form posts rely on the cookie setting `SameSite=Lax`, which current browsers use to withhold the session cookie on a cross-site post. There is no separate CSRF token.

### 6.1 Contact enquiry

| | |
| --- | --- |
| Page | `/contact` |
| File | `src/components/forms/ContactForm.tsx` |
| Type | Contact, pickup, donation, or a pointer toward sell |
| Endpoint | `POST /api/submissions`, then WhatsApp |

| Field | Type | Required in the browser | Server rule |
| --- | --- | --- | --- |
| Name | text | Yes | 1–120 characters |
| Phone | text | Yes | Optional on the server, max 40 if sent |
| Email | email | No | Valid email, max 200, or empty |
| Purpose | select | Yes | Mapped to a submission type and stored in `details` |
| Area | select | No | Stored as location, max 200 |
| Preferred date | date | No | Stored in `details` |
| Message | textarea | No | Max 4,000 characters |

Purpose mapping: pickup, general enquiry, donation, IT upgrade, sell, or something else. Sell on this form does not collect device details, so it will not receive a calculated offer.

Success: the record is saved, email is attempted, and WhatsApp opens. The contact form does not show a specific error if the save fails. That is a gap.

### 6.2 Partnership enquiry

| | |
| --- | --- |
| Page | `/partnerships` |
| File | `src/components/forms/PartnerForm.tsx` |
| Type | Partnership |
| Endpoint | `POST /api/submissions`, then WhatsApp |

| Field | Type | Required in the browser | Server rule |
| --- | --- | --- | --- |
| Organisation | text | Yes | Combined into the submission name |
| Contact name | text | Yes | Combined into the submission name |
| Email | email | No | Valid email or empty |
| Phone | text | No | Max 40 |
| Organisation type | select | Yes | Stored in `details` |
| Interests | checkboxes, at least one | Yes | Stored in `details` |
| Message | textarea | No | Max 4,000 |

Organisation types come from `partnerTypes` in `src/lib/data.ts`. The same save-failure gap as the contact form applies.

### 6.3 Event registration

| | |
| --- | --- |
| Page | `/community` |
| File | `src/components/community/EventRegister.tsx` |
| Type | Event registration |
| Endpoint | `POST /api/submissions` with type `EVENT` |

| Field | Type | Required | Server rule |
| --- | --- | --- | --- |
| Name | text | Yes | 1–120 characters |
| Phone | text | Yes | Max 40 |
| Email | email | No. Format checked in the browser if filled | Valid email or empty |
| Note | text | No | Stored as the message |
| Event title, date, location | hidden, from the page content | Supplied by the page | Stored in `details` |

Success replaces the form with a confirmation. Failure shows an error and does not claim the person is registered. There is no email confirmation of the seat beyond the normal form email.

### 6.4 Sell / buyback

| | |
| --- | --- |
| Page | `/sell` |
| File | `src/components/sell/SellForm.tsx` |
| Type | Multi-step enquiry with local files |
| Endpoints | `POST /api/offers/calculate`, `POST /api/submissions`, `PATCH /api/submissions/[id]` |

| Field | Type | Required in the browser | Server rule |
| --- | --- | --- | --- |
| Category | choice | Yes | Must be one of the category values or no offer is stored |
| Brand | text | Yes | Used in the offer, max 120 |
| Model | text | No | Max 120 |
| Age | choice | Yes | Must match the age list |
| Condition | choice | Yes | Must match the condition list |
| Accessories | checkboxes | No | Known accessory values only |
| Description | textarea | No | Max 4,000 |
| Photos | file, up to 5 | Yes in the browser | Not uploaded. Names only, max 8 names |
| Receipt | file | Yes in the browser | Not uploaded. Name only |
| Ownership confirmation | checkbox | Yes | Not a separate server field |
| Name | text | No | 1–120 if the submission is named. The form can send a fallback name |
| Email | email | No | Valid email or empty |

The browser also checks that a photo and receipt were selected. The server cannot check the files because they are never sent.

Accept and bargain open WhatsApp. Accept and cancel update status only when the saved id and token are still in the page.

### 6.5 Sign in

| | |
| --- | --- |
| Page | `/sign-in` |
| File | `src/components/auth/AuthForms.tsx` |
| Endpoint | `POST /api/auth/login` |
| Limit | 10 attempts per IP address each 15 minutes |

| Field | Type | Required | Server rule |
| --- | --- | --- | --- |
| Email | email | Yes | Valid email, max 200 |
| Password | password | Yes | 1–200 characters. Checked with bcrypt |

Google is a link to `GET /api/auth/google`, not a password form.

Wrong email or password returns the same error. An email that is Google-only is told to use Google. Inactive users get the same invalid-login error as a wrong password.

### 6.6 Create account

| | |
| --- | --- |
| Page | `/sign-up` |
| File | `src/components/auth/AuthForms.tsx` |
| Endpoint | `POST /api/auth/register` |
| Limit | 5 attempts per IP address each hour |

| Field | Type | Required | Server rule |
| --- | --- | --- | --- |
| Name | text | Browser does not block an empty name before submit | 2–120 characters |
| Email | email | Browser does not add an extra format check beyond the input type | Valid email, max 200 |
| Phone | tel | No | Max 40 |
| Password | password | Browser does not enforce length | 8–200 characters |

The server returns the same success message whether the email is new or already registered. A new account receives a confirmation email when Resend is configured. The person is not signed in until they confirm and then sign in.

### 6.7 Profile

| | |
| --- | --- |
| Pages | `/account` and `/admin/profile` |
| File | `src/components/account/ProfileForm.tsx` |
| Endpoint | `PATCH /api/account` |
| Auth | Session cookie. Cross-site requests are rejected |

| Field | Type | Required | Server rule |
| --- | --- | --- | --- |
| Name | text | Yes on the server | 2–120 characters |
| Email | email | Yes | Valid, max 200, must not belong to someone else |
| Phone | text | No | Max 40 |
| Current password | password | Required only when changing a password on an account that already has one | Max 200, must match |
| New password | password | No | 8–200 if provided |

Success refreshes the page. An email change also sends a confirmation link.

There is a second button on `/account`, not a data-entry form: “Email me a confirmation link”. It posts to `POST /api/auth/verify-email/send` and is limited to 5 sends per IP address each hour.

### 6.8 Admin: add team member

| | |
| --- | --- |
| Page | `/admin/team` |
| File | `src/components/admin/TeamManager.tsx` |
| Endpoints | `POST /admin/api/team`, `POST /admin/api/team/[id]`, `DELETE` on the id route, `POST /admin/api/team/image` |
| Auth | `team:write` for changes. `team:read` to open the page |

| Field | Type | Required | Server rule |
| --- | --- | --- | --- |
| Name | text | Yes | Checked with Zod on the team routes |
| Role | text | Yes | Text, not one of the login roles |
| Group | select | Yes | `LEADERSHIP` or `PARTNER` |
| Description | textarea | Yes | Text |
| Image | file or blank | No | JPEG, PNG, or WebP by file signature, max 4 MB |

The same fields are edited on the card. Name plus group must be unique.

### 6.9 Admin: add user

| | |
| --- | --- |
| Page | `/admin/users` |
| File | `src/components/admin/UsersManager.tsx` |
| Endpoint | `POST /admin/api/users` |
| Auth | `users:write` (super admin) |

Password method: name (min 2), email, temporary password (min 8), role. All five database roles can be selected, including another super admin.

Google method: email and role only. The account is created without a password the person knows. The first Google sign-in for that email keeps the assigned role.

Editing an existing row sends `POST /admin/api/users/[id]` with name, role, and active flag. Staff cannot change their own row there.

### 6.10 Admin: price catalog

| | |
| --- | --- |
| Page | `/admin/prices` |
| File | `src/components/admin/PricesManager.tsx` |
| Endpoints | `POST /admin/api/prices`, `POST /admin/api/prices/[id]` |
| Auth | `devices:write` |

| Field | Type | Required |
| --- | --- | --- |
| Device type | text | Yes |
| Brand, model, age, condition | text or select | No |
| Base price | number, minimum 1 | Yes |
| Notes | text | No |
| Active | boolean on update | Defaults to active |

### 6.11 Admin: submission update

| | |
| --- | --- |
| Page | `/admin/submissions/[id]` |
| File | `src/components/admin/SubmissionUpdateForm.tsx` |
| Endpoint | `POST /admin/api/submissions/[id]` |
| Auth | `submissions:write` |

Fields: status (the submission status enum), assignee, scheduled date, internal notes. The assignee must be an active super admin, admin, or staff member. Viewers and customers are rejected.

### 6.12 Admin: device update

| | |
| --- | --- |
| Page | `/admin/devices/[id]` |
| File | `src/components/admin/DeviceUpdateForm.tsx` |
| Endpoint | `POST /admin/api/devices/[id]` |
| Auth | `devices:write` |

Fields: status (received, diagnosing, repairing, refurbished, donated, recycled, sold, disposed) and outcome notes.

### 6.13 Forms without enough protection

| Gap | Where |
| --- | --- |
| No CAPTCHA or honeypot | Every public form |
| Contact and partnership do not show a save failure | `ContactForm.tsx`, `PartnerForm.tsx` |
| Sign-up browser checks are weaker than the server checks | `AuthForms.tsx` |
| Public status update depends on a secret token, not a signed-in user | `PATCH /api/submissions/[id]` |
| No separate CSRF token | Cookie routes use origin checks plus `SameSite=Lax` |

---

## 7. Database design

### 7.1 Engine and access

- Type: PostgreSQL, declared in `prisma/schema.prisma`.
- Server version: **Needs confirmation.**
- Access library: Prisma 6.19.3.
- The schema has no `prisma/migrations` folder. The project is applied with `npx prisma db push`, not with versioned migration files.
- Seed command: `npm run db:seed`, which runs `prisma/seed.js`.

`db push` updates the live database to match `schema.prisma`. It is not a full migration history. Take a backup before using it on a database that already has customer data.

### 7.2 Tables

#### User

People who can sign in. A customer and a staff member are the same table, distinguished by `role`.

| Column | Type | Constraints | Meaning |
| --- | --- | --- | --- |
| id | text | Primary key, default cuid | Internal id |
| name | text | Required | Display name |
| email | text | Required, unique | Login and contact email |
| phone | text | Optional | Phone |
| passwordHash | text | Required | bcrypt hash. Google-only users still have a random hash |
| googleId | text | Optional, unique | Google account id |
| hasPassword | boolean | Default true | False means the person should use Google until they add a password |
| emailVerified | boolean | Default false | Address confirmed by link or by Google |
| sessionVersion | integer | Default 0 | Increased to end older sessions |
| role | Role enum | Default `SUPER_ADMIN` | Access level. Application code sets this explicitly. The database default is a risk if a row is inserted without a role |
| active | boolean | Default true | Inactive users cannot sign in |
| createdAt | timestamp | Default now | Created |
| updatedAt | timestamp | Updated automatically | Last change |

#### Submission

One saved form.

| Column | Type | Constraints | Meaning |
| --- | --- | --- | --- |
| id | text | Primary key | Internal id |
| publicToken | text | Unique, default cuid | Secret used by the sell page to accept or cancel |
| type | SubmissionType | Required | CONTACT, PICKUP, DONATION, PARTNERSHIP, SELL, EVENT |
| name | text | Required | Person or organisation |
| email | text | Optional | |
| phone | text | Optional | |
| location | text | Optional | |
| message | text | Optional | |
| details | JSON | Optional | Extra answers that do not have their own columns |
| status | SubmissionStatus | Default NEW | NEW, IN_PROGRESS, SCHEDULED, COMPLETED, CANCELLED, ARCHIVED |
| customerId | text | Optional, foreign key to User | Account that owns the request |
| assignedToId | text | Optional, foreign key to User | Staff member responsible |
| scheduledAt | timestamp | Optional | |
| completedAt | timestamp | Optional | Used by the dashboard completed bars |
| notes | text | Optional | Internal notes |
| createdAt, updatedAt | timestamp | | |

Indexes: `type`, `status`, `customerId`, `createdAt`.

#### Device

A device attached to a sell submission, or a device whose submission was removed.

| Column | Type | Constraints | Meaning |
| --- | --- | --- | --- |
| id | text | Primary key | |
| submissionId | text | Optional, foreign key | Parent form |
| deviceType | text | Required | Label such as Laptop |
| brand, model, age, condition | text | Optional | |
| accessories | JSON | Optional | |
| description | text | Optional | |
| offerAmount | integer | Optional | Server-calculated shilling amount |
| pricingSource | text | Optional | `catalog` or `standard` for sell offers |
| matchedPrice | text | Optional | Label of the catalog rule used |
| reference | text | Optional | Reference shown to the seller |
| photoNames | JSON | Optional | Names only |
| receiptName | text | Optional | Name only |
| status | DeviceStatus | Default RECEIVED | Workshop state |
| outcomeNote | text | Optional | |
| createdAt, updatedAt | timestamp | | |

Indexes: `status`, `submissionId`, `reference`, `createdAt`.

#### DevicePrice

A catalog rule used when calculating a sell offer.

| Column | Type | Constraints | Meaning |
| --- | --- | --- | --- |
| id | text | Primary key | |
| deviceType | text | Required | Category to match |
| brand, modelName, age, condition | text | Optional | Narrower match |
| price | integer | Required | Base price in shillings |
| active | boolean | Default true | Inactive rules are ignored |
| notes | text | Optional | Internal |
| createdAt, updatedAt | timestamp | | |

Indexes: `deviceType`, `active`.

#### TeamMember

A person on the About page.

| Column | Type | Constraints | Meaning |
| --- | --- | --- | --- |
| id | text | Primary key | |
| name | text | Required | |
| role | text | Required | Job title, not a login role |
| description | text | Required | |
| imageUrl | text | Optional | Site path or URL of the photo |
| group | TeamGroup | Required | LEADERSHIP or PARTNER |
| sortOrder | integer | Default 0 | Display order |
| createdAt, updatedAt | timestamp | | |

Unique together: `name` and `group`. Index: `group`, `sortOrder`.

#### RateBucket

Short-lived counters used to slow repeated requests.

| Column | Type | Constraints | Meaning |
| --- | --- | --- | --- |
| key | text | Primary key | For example the route plus IP address |
| count | integer | Default 0 | Attempts in the current window |
| resetAt | timestamp | Required | When the counter expires |

### 7.3 Relationships

| From | To | Type | Foreign key | On delete |
| --- | --- | --- | --- | --- |
| Submission | User as customer | Many submissions to one user | `Submission.customerId` | Set null. Deleting a user keeps the form and clears the link |
| Submission | User as assignee | Many submissions to one user | `Submission.assignedToId` | Set null |
| Device | Submission | Many devices to one submission | `Device.submissionId` | Set null. Deleting a form keeps the device row |
| TeamMember | none | | | |
| DevicePrice | none | | | |
| RateBucket | none | | | |

There is no many-to-many join table. Prisma does not declare `onUpdate` behaviour, so the database default for updates applies. **Needs confirmation** if the hosted database added extra rules outside this schema.

```mermaid
erDiagram
  User ||--o{ Submission : customer
  User ||--o{ Submission : assignee
  Submission ||--o{ Device : includes
  User {
    string id PK
    string email UK
    string role
    boolean emailVerified
    int sessionVersion
  }
  Submission {
    string id PK
    string publicToken UK
    string type
    string status
    string customerId FK
    string assignedToId FK
  }
  Device {
    string id PK
    string submissionId FK
    int offerAmount
    string status
  }
  DevicePrice {
    string id PK
    string deviceType
    int price
  }
  TeamMember {
    string id PK
    string name
    string group
  }
  RateBucket {
    string key PK
    int count
    datetime resetAt
  }
```

### 7.4 How data is created and updated

| Data | Created by | Updated by |
| --- | --- | --- |
| Users | Sign-up, Google sign-in, super admin, or `prisma/seed.js` | Profile page, super admin, email confirmation |
| Submissions and devices | Public form API | Seller status link, or staff submission screen |
| Prices | Staff price screen | Staff price screen |
| Team | First About visit if the table is empty, then staff | Staff team screen |
| Rate buckets | Public API routes | The same routes |

### 7.5 Seed data

`prisma/seed.js` requires `ADMIN_PASSWORD` of at least 12 characters. It will not invent a password. It uses `ADMIN_EMAIL` or `novacycletechnologies@gmail.com`, and `ADMIN_NAME` or “Novacycle Admin”. If that email exists, it promotes the account to super admin when needed. If an older `admin@josachi.com` account exists and the new email does not, it renames that older account. A newly created seed account is marked email-confirmed.

Team starter text is not in the seed script. It is inserted by `ensureTeamMembers()` the first time the About page finds an empty team table.

### 7.6 Backups

The repository does not configure backups, point-in-time recovery, or a restore drill. **Needs confirmation** from the database host.

### 7.7 Personal and sensitive data

| Table | Personal or sensitive fields |
| --- | --- |
| User | Name, email, phone, password hash, Google id |
| Submission | Name, email, phone, location, message, and whatever was put in `details` |
| Device | Device description, offer, photo file names, receipt file name. Not the image bytes |
| TeamMember | Names, roles, descriptions, and photos of people shown publicly |
| RateBucket | IP address inside the key string |
| DevicePrice | Internal commercial notes, not customer data |

There is no separate payment-card table.

---

## 8. APIs and integrations

### 8.1 Public and account endpoints

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/api/submissions` | Optional session | Save a form. Rate limit 8 per IP per hour. Body cap about 64 KB. Returns id, public token, and whether demo mode is on |
| PATCH | `/api/submissions/[id]` | Public token | Set status to `IN_PROGRESS` or `CANCELLED`. Rate limit 20 per IP per hour |
| POST | `/api/offers/calculate` | None | Return an indicative offer. Rate limit 30 per IP per hour |
| POST | `/api/auth/register` | None | Create an unconfirmed customer and send a link. Rate limit 5 per IP per hour |
| POST | `/api/auth/login` | None | Set the session cookie. Rate limit 10 per IP per 15 minutes |
| POST | `/api/auth/logout` | Cookie | Clear the session cookie |
| GET | `/api/auth/session` | Cookie | Return name, email, role, and whether the user may open admin |
| GET | `/api/auth/google` | None | Start Google sign-in |
| GET | `/api/auth/google/callback` | Google code and state cookie | Finish Google sign-in |
| GET | `/api/auth/verify-email` | Token in the link | Confirm the email and link matching submissions |
| POST | `/api/auth/verify-email/send` | Cookie | Send another confirmation link |
| PATCH | `/api/account` | Cookie and same-site origin | Update profile or password |
| GET | `/media/team-photo/[...path]` | None | Stream a team image if the path matches `team/` plus a safe file name |

### 8.2 Admin endpoints

All of these require a matching permission and reject a cross-site `Origin` header. They return 401 when the session is missing or not allowed.

| Method | Path | Permission | Purpose |
| --- | --- | --- | --- |
| POST | `/admin/api/submissions/[id]` | `submissions:write` | Status, assignee, schedule, notes |
| POST | `/admin/api/devices/[id]` | `devices:write` | Device status and outcome note |
| POST | `/admin/api/prices` | `devices:write` | Create a price rule |
| POST | `/admin/api/prices/[id]` | `devices:write` | Update a price rule |
| POST | `/admin/api/team` | `team:write` | Create a team member |
| POST | `/admin/api/team/[id]` | `team:write` | Update a team member |
| DELETE | `/admin/api/team/[id]` | `team:write` | Remove a team member |
| POST | `/admin/api/team/image` | `team:write` | Upload a team photo |
| POST | `/admin/api/users` | `users:write` | Create a user |
| POST | `/admin/api/users/[id]` | `users:write` | Change name, role, or active flag |

Admin pages themselves load data through Prisma on the server. They are not a second public API.

### 8.3 Third-party services

| Service | Used for | Code | Account the client needs |
| --- | --- | --- | --- |
| Resend | Form copies and email confirmation | `src/lib/form-mail.ts`, `src/lib/email-verify.ts` | Resend account, API key, verified sending domain |
| Google OAuth | Sign-in | `src/app/api/auth/google/` | Google Cloud OAuth client. Redirect URL must be the site origin plus `/api/auth/google/callback` |
| Vercel Blob | Private team photos | `src/app/admin/api/team/image/route.ts` | Blob store and read/write token |
| Google Maps | Embedded map and directions | `src/lib/config.ts` | No API key in this repo |
| WhatsApp | Visitor opens a chat | `src/lib/whatsapp.ts` | The published phone number |
| Unsplash | Some page photographs | `next.config.ts` remote pattern `images.unsplash.com` | No key. Confirm the licence for each photo |
| Google Fonts download at build | Outfit and Plus Jakarta Sans | `src/app/layout.tsx` | No runtime key |

If `RESEND_FROM` is missing, mail is sent from `Novacycle <onboarding@resend.dev>`. That address is only suitable for Resend's test rules. Set a verified from-address before relying on delivery.

If `ADMIN_NOTIFY_EMAIL` is missing, form notices go to `siteConfig.email`.

---

## 9. Authentication and authorization

### 9.1 How sign-in works

Passwords are hashed with bcrypt, cost 12 (`src/lib/auth.ts`). The plain password is not stored.

A successful sign-in creates an HS256 JWT with the jose library. The token contains the user id, email, name, role, and `sessionVersion`. It expires after 12 hours. It is stored in the cookie `techgive_admin_session`.

Cookie settings (`src/lib/auth.ts`):

- HTTP-only, so browser JavaScript cannot read it.
- `SameSite=Lax`.
- `Secure` in production.
- Path `/`.
- Maximum age 12 hours.

On every `getSession()` call the server loads the user again. The session is rejected if the user is missing, inactive, the `sessionVersion` does not match, or the token is older than 12 hours. The role used for permissions is the role in the database, not only the role written into the old token.

Changing a password, changing an email, changing a role, or deactivating a user increases `sessionVersion`, which signs out other browsers.

### 9.2 Google

`src/lib/google-auth.ts` stores a random state value in the cookie `relay_google_oauth` for 10 minutes. The return path must match `src/lib/safe-next.ts`: a same-site path made of letters, numbers, slashes, underscores, and hyphens. Paths that contain a backslash, a percent sign, a question mark, or a double slash are rejected.

Google must mark the email verified. The application then marks `emailVerified` true and links unclaimed submissions for that email.

### 9.3 Permission matrix

| Permission | Super admin | Admin | Staff | Viewer | Customer |
| --- | --- | --- | --- | --- | --- |
| Open admin | Yes | Yes | Yes | Yes | No |
| Read submissions | Yes | Yes | Yes | Yes | No |
| Update submissions | Yes | Yes | Yes | No | No |
| Read devices and prices | Yes | Yes | Yes | Yes | No |
| Update devices and prices | Yes | Yes | Yes | No | No |
| Read users | Yes | Yes | No | Yes | No |
| Create or change users | Yes | No | No | No | No |
| Read team | Yes | Yes | No | No | No |
| Edit team | Yes | Yes | No | No | No |

Customers see only `/account`. A signed-in user without `admin:access` who opens `/admin` is sent to `/account`.

### 9.4 Route protection

- Admin pages: `requireAdmin()` and `requirePermission()` in `src/lib/auth.ts`, called from the admin layout and pages.
- Admin APIs: `authorizeAdmin()` in `src/lib/authorize-admin.ts`.
- There is no global middleware. A new API route is public until it calls one of these helpers.

---

## 10. Security review

This section describes the controls that are present and the gaps that remain. It is not a formal penetration test or a legal opinion.

### 10.1 Controls in place

| Control | Where |
| --- | --- |
| Server-side validation with Zod and length limits | Form, auth, offer, and admin routes |
| Offer amount recalculated on the server | `src/app/api/submissions/route.ts` |
| Password hashing | bcrypt in `src/lib/auth.ts` |
| Session rechecked against the database | `getSession()` |
| Open-redirect filter | `src/lib/safe-next.ts` |
| Email confirmation before linking old submissions | `src/lib/email-verify.ts` |
| Rate limits | `src/lib/rate-limit.ts` |
| Security headers, including a content security policy, `nosniff`, frame denial, referrer policy, HSTS, and a permissions policy | `next.config.ts` |
| Team image type checked from file bytes | `src/app/admin/api/team/image/route.ts` |
| Team image path restricted to a safe `team/` name | `src/lib/team-photo.ts` |
| Cross-site admin and profile requests rejected when `Origin` does not match the host | `src/lib/authorize-admin.ts` |
| Production boot fails without `DATABASE_URL` and `AUTH_SECRET` | `src/lib/prisma.ts`, `src/lib/auth-secret.ts` |
| Queries go through Prisma, which parameterises SQL | Schema and route handlers |
| No `dangerouslySetInnerHTML` was found in `src` | Templates render React text |
| Secrets are read from environment variables. `.gitignore` includes `.env` | Local env file is not part of the documented source list |

`SameSite=Lax` blocks the session cookie on typical cross-site form posts. That is the main CSRF control for cookie routes that do not also check `Origin`. Logout is one of those routes: another site cannot read the cookie, and a cross-site post should not include it.

### 10.2 Personal data and privacy

The privacy page at `/privacy` says:

- Forms are stored and emailed.
- Sell photos and receipts stay in the browser. Only file names are stored.
- Processors named on the page are Vercel, Neon in the United States, Resend, and Google.
- The session cookie lasts up to 12 hours and is not an advertising cookie.
- People can email `novacycletechnologies@gmail.com` to ask for access, correction, or deletion.

The Kenya Data Protection Act is relevant because the organisation and the people using the site are in Kenya, while the privacy page says the database is in the United States. Whether registration with the Office of the Data Protection Commissioner, a written retention schedule, and transfer safeguards are in place: **Needs confirmation.** This report is not legal advice.

There is no card payment flow, so PCI-DSS for card data does not apply to this codebase. GDPR may matter if the site is offered to people in the European Union. **Needs confirmation.**

There is no cookie banner. The privacy page describes one necessary sign-in cookie. Confirm with counsel whether that is enough.

### 10.3 Remaining risks

| Severity | Issue | Recommended fix |
| --- | --- | --- |
| High | The live super-admin password may still be an old value that was previously the seed default. The seed no longer inserts a default password. This report did not test the live password | The account owner should change it from the profile page and store it in a password manager |
| High | `User.role` defaults to `SUPER_ADMIN` in `prisma/schema.prisma` | Change the database default to `CUSTOMER` |
| Medium | No CAPTCHA. Rate limits reduce, but do not stop, scripted form and login attempts. The limiter can also fall back to one server's memory if the database write fails | Add a bot check on public forms and login, and alert when the rate-limit store fails |
| Medium | Contact and partnership forms still open WhatsApp even if the save failed, and they do not show that failure | Check `saved.ok` the way event registration does |
| Medium | Anyone who has a submission id and `publicToken` can mark that sell request in progress or cancelled | Keep the token unguessable, do not put it in email, and expire it after the seller finishes |
| Medium | Content security policy still allows inline scripts, because Next.js needs them. Development also allows `unsafe-eval` | Move to a nonce-based policy when the framework setup supports it |
| Medium | No versioned database migrations | Adopt `prisma migrate` and keep migration files in git |
| Medium | No automated backups are defined in the repo | Confirm Neon backups and test a restore |
| Low | `README.md` tells a future developer that no environment variables are required and that forms are not stored | Replace the README with this handover's setup steps |
| Low | Social links and some marketing numbers are placeholders or unverified | Replace them in `src/lib/config.ts` and `src/lib/data.ts` |
| Low | Logout does not check `Origin` | Add the same origin check used by the profile update |
| Low | Register and login limits are per IP. Shared networks can block each other | Tune the limits after watching real traffic |

### 10.4 Dependency risks

`npm audit` at the time of the security work reported remaining issues that are only fixed by major upgrades:

- Zod below 4.6.6, including the copy nested under `@vercel/blob`. The application now caps string and body sizes, which reduces the memory-exhaustion issue, but the package is still in the vulnerable range.
- PostCSS nested inside Next.js. The direct PostCSS dependency is `^8.5.34`. Next.js itself still pulls an older copy. The audit's non-breaking fix path pointed at a Next.js 16 upgrade.
- Prisma 6 pulls `deepmerge-ts` and `effect` advisories. The audit's fix path pointed at Prisma 7.

Those upgrades were not applied because they can break the application. Re-run `npm audit` before the next release and plan the upgrades in a test branch.

No automated test suite covers these controls.

---

## 11. Configuration and environment

Do not put these values in git, chat, or this document. A local `.env` file exists and is ignored by git. Only names are listed here.

| Name | Required | Purpose | Used in |
| --- | --- | --- | --- |
| `DATABASE_URL` | Yes in production | Pooled PostgreSQL connection | `prisma/schema.prisma`, `src/lib/prisma.ts` |
| `DATABASE_URL_UNPOOLED` | Yes for Prisma with a pooled host | Direct connection for schema commands | `prisma/schema.prisma` |
| `AUTH_SECRET` | Yes in production | Signs session and email-confirmation tokens | `src/lib/auth-secret.ts` |
| `GOOGLE_CLIENT_ID` | Optional | Google sign-in. If either Google variable is missing, the Google button leads to a configuration error | `src/lib/google-auth.ts` |
| `GOOGLE_CLIENT_SECRET` | Optional | Google token exchange | `src/app/api/auth/google/callback/route.ts` |
| `RESEND_API_KEY` | Optional at boot, required for email to send | Resend API | `src/lib/form-mail.ts`, `src/lib/email-verify.ts` |
| `RESEND_FROM` | Optional | From address. Falls back to Resend's onboarding address | same mail files |
| `ADMIN_NOTIFY_EMAIL` | Optional | Inbox for new form notices. Falls back to the public site email | `src/lib/form-mail.ts` |
| `BLOB_READ_WRITE_TOKEN` | Required only to upload team photos | Vercel Blob token | `src/app/admin/api/team/image/route.ts` |
| `ADMIN_EMAIL` | Optional, seed only | Super-admin email. Default is the public Novacycle Gmail address | `prisma/seed.js` |
| `ADMIN_PASSWORD` | Required to run the seed | At least 12 characters. No default | `prisma/seed.js` |
| `ADMIN_NAME` | Optional, seed only | Display name. Default “Novacycle Admin” | `prisma/seed.js` |
| `NODE_ENV` | Set by the host | Chooses production checks and secure cookies | auth, Prisma, headers |

`BLOB_STORE_ID` is present in the local environment file and is not read by the application code. **Needs confirmation** whether the Blob host still expects it.

Other configuration that is not secret but should be reviewed:

| Item | File |
| --- | --- |
| Public URL, phone, email, WhatsApp, addresses, social links, map pin | `src/lib/config.ts` |
| Marketing copy, services, impact figures, testimonials, starter team | `src/lib/data.ts` |
| Brand colours | `tailwind.config.ts` |
| Allowed image hosts and security headers | `next.config.ts` |

The build script in `package.json` substitutes `postgresql://localhost:5432/relay` when `DATABASE_URL` is unset, so `prisma generate` can run. That placeholder is not a production database.

---

## 12. Deployment guide

There is no CI pipeline in the repository. The steps below match a Vercel-style Next.js host because that is the platform named by the privacy page and the Blob integration. Confirm the actual project before the first production deploy.

### 12.1 First deployment

1. Create the PostgreSQL database and copy the pooled and direct connection strings into the host's environment as `DATABASE_URL` and `DATABASE_URL_UNPOOLED`.
2. Generate a long random `AUTH_SECRET` and set it on the host. Do not reuse the development fallback.
3. Set `RESEND_API_KEY`, `RESEND_FROM` on a domain Resend has verified, and `ADMIN_NOTIFY_EMAIL`.
4. Create a Google OAuth client. Set the authorized redirect URI to `https://YOUR-DOMAIN/api/auth/google/callback`. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
5. Create a private Vercel Blob store and set `BLOB_READ_WRITE_TOKEN`.
6. From a trusted machine, with those database variables available, run `npx prisma db push` and then `npm run db:seed`. Provide `ADMIN_PASSWORD` only in the environment for that command. Do not commit it.
7. Set the public site URL in `src/lib/config.ts` to the real hostname, then deploy.
8. On the host, the build is `npm run build` and the start command is `npm start`. Node 20 or newer is what `README.md` asks for. The production Node version on the host: **Needs confirmation.**
9. Open `/sign-in`, sign in as the super admin, and change the password if it was written down for the seed.
10. Send a test contact form and a test sell offer. Confirm the admin inbox and the visitor inbox both receive mail.
11. Confirm `/privacy` matches the vendors actually in use.

### 12.2 Later releases

1. Put the change on a branch and review it.
2. If `prisma/schema.prisma` changed, back up the database, then run `npx prisma db push` against that database. Prefer moving to versioned migrations before the next schema change.
3. Deploy the same git revision.
4. Check `/`, `/contact`, `/sell`, `/sign-in`, and `/admin`.

### 12.3 Rollback

- Application rollback: redeploy the previous git revision on the host. **Needs confirmation** of the host's one-click rollback.
- Database rollback: `db push` can add columns, and it does not automatically return data to an older shape. Restore the database backup if a schema change must be undone.
- There is no in-repo release script.

---

## 13. Setup and local development

### 13.1 Prerequisites

- Node.js 20 or newer, as stated in `README.md`.
- npm.
- A PostgreSQL database if you want to leave demo mode. Without `DATABASE_URL`, `npm run dev` uses memory only and will not match production.

### 13.2 Install and run

```bash
npm install
```

Create a `.env` file in the project root with the variable names in section 11. Do not commit it.

```bash
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Open `http://localhost:3000`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build. Generates the Prisma client first |
| `npm run start` | Serves the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run db:seed` | Super-admin seed |

Google sign-in on a laptop only works if the Google client allows `http://localhost:3000/api/auth/google/callback`.

---

## 14. Testing and quality

- No unit, integration, or end-to-end test files are in the repository.
- No coverage report is configured.
- Quality commands that do exist are `npm run lint` and `npm run typecheck`.
- Untested areas include sign-in, email confirmation, offer calculation, form saving, admin permissions, photo upload, and the dashboard numbers.

Before a release, a person should walk through:

- Home, services, about, community, contact, and the map.
- A sell estimate, including accept and cancel.
- Sign-up, the confirmation email, sign-in, and the account page.
- Google sign-in, if it is enabled.
- Admin overview, a submission update, a price edit, a team edit, and a user role change.
- A signed-out visit to `/admin`, which should land on sign-in.

---

## 15. Performance, monitoring and maintenance

### 15.1 Performance

- Public marketing pages can be rendered by Next.js and cached by the host. Account, admin, and form APIs are dynamic because they read the database.
- The admin dashboard loads submission and device rows and aggregates them in `src/lib/dashboard.ts`. That is appropriate for a small catalogue. It should be revisited if the tables grow into many thousands of rows.
- Images from Unsplash go through the Next.js image optimiser. Team photos are served by the site's own media route.
- No Redis cache, no CDN config, and no image-size budget are defined in the repo.

### 15.2 Monitoring and logs

- The application writes errors to the server console, including failed email sends.
- There is no Sentry, Datadog, uptime check, or analytics package in `package.json`.
- Host request logs and database metrics: **Needs confirmation.**

### 15.3 Scheduled jobs

None. There is no cron entry, no queue, and no retention job that deletes old submissions.

### 15.4 Routine maintenance

| Task | When |
| --- | --- |
| Confirm database backups and try a restore | Before handover and then on a schedule |
| Rotate `AUTH_SECRET` only with a plan, because it signs everyone out | If it may have leaked |
| Rotate the Blob token and Resend key on staff departure | As part of access removal |
| Review super-admin accounts | Quarterly |
| Replace unverified impact figures and testimonials | Before campaigns that quote them |
| Run `npm audit` and patch in a test deploy | Monthly |
| Export or delete personal data when a person asks | As requests arrive. There is no self-serve delete button |
| Watch Resend bounces | After each campaign or form-mail change |

---

## 16. Known issues, limitations and technical debt

| Item | Detail |
| --- | --- |
| README is stale | `README.md` says there is no backend, no environment variables, and that photos are never part of a future storage design. The code has a database, email, auth, and team-photo storage |
| No payment | Offers are estimates. Taking money is outside this system |
| Photos are not collected | Sell photos never reach staff unless the visitor sends them in WhatsApp |
| One upcoming event | The community page registers people for `upcomingActivity` from the content file, not from an admin-managed event list |
| Team seed runs once | Empty-table seeding will not refresh names after the first insert |
| Impact numbers and testimonials | Hardcoded in `src/lib/data.ts`. README says they are illustrative |
| Social links | Generic platform homepages in `src/lib/config.ts` |
| Public URL | `siteConfig.url` is `https://techgive.co.ke`. Confirm this is the domain that should be canonical |
| No migration history | Schema changes use `prisma db push` |
| No tests and no CI | Regressions depend on manual checks |
| No error tracker or uptime monitor | Failures are console logs on the host |
| No retention job | Form and account rows stay until someone deletes them |
| Schema default role | A user row inserted without a role would become super admin |
| Rate-limit fallback | If the rate table is unavailable, the limit becomes per server process and is weaker |
| Dependency advisories | Zod, nested PostCSS, and Prisma's transitive packages. See section 10.4 |
| No TODO or FIXME comments | A search of `src` found none. Unfinished work is in the behaviour above, not in comment markers |

---

## 17. Recommendations

### Do these first

1. Confirm the client owns GitHub, hosting, the database, Blob, Resend, Google OAuth, and the domain. Remove personal access that should not remain.
2. Change the live super-admin password if it has not been rotated, and store it in a password manager.
3. Set the production URL, a verified `RESEND_FROM`, and `ADMIN_NOTIFY_EMAIL` on the host.
4. Replace the README so the next developer does not follow the old WhatsApp-only instructions.
5. Change the `User.role` default to `CUSTOMER`.
6. Confirm database backups and write down how to restore them.

### Then

1. Show an error on the contact and partnership forms when the save fails.
2. Add a bot check on public forms and sign-in.
3. Introduce Prisma migrations and stop relying only on `db push`.
4. Add a small automated test for offer calculation, auth permissions, and the open-redirect filter.
5. Add error and uptime monitoring.
6. Plan the Zod, Next.js, and Prisma major upgrades on a branch.
7. Agree a retention period and a way to export or delete a person's submissions.
8. Let staff edit the upcoming community event without a code change.
9. Replace placeholder social links, impact figures, and testimonials.
10. Ask counsel to review the privacy notice against the Kenya Data Protection Act, including the United States database location.

### Later features, only if the business wants them

- Real photo upload for sell requests, with the same file checks used for team photos.
- A payment or payout step. This does not exist today and would need its own compliance review.
- Staff notes by email when a submission is assigned.
- A staging environment that uses a separate database.

---

## 18. Handover checklist

### Access

- [ ] GitHub repository `minanicalm-afk/Relay` transferred, or a new organisation repository created and this history pushed
- [ ] Hosting project transferred, with production and preview access listed
- [ ] Domain and DNS account transferred
- [ ] PostgreSQL project transferred, including backup access
- [ ] Vercel Blob store transferred
- [ ] Resend account and sending domain transferred
- [ ] Google OAuth client transferred
- [ ] Published Google mailbox and WhatsApp number controlled by the client
- [ ] Super-admin password stored by the client and rotated
- [ ] Old developers removed from every account above

### Configuration

- [ ] Production environment variables set, with no values committed to git
- [ ] `siteConfig.url` matches the public domain
- [ ] `RESEND_FROM` uses a verified domain
- [ ] Google redirect URI matches that domain
- [ ] Social links point at real Novacycle profiles
- [ ] Impact figures and testimonials approved

### Proof the system works

- [ ] Home, contact map, sell offer, and About team page load
- [ ] A form arrives in the database and in the notification inbox
- [ ] Email confirmation works for a new account
- [ ] Admin sign-in, submission update, price edit, and team photo upload work
- [ ] A person without a staff role cannot open `/admin`
- [ ] A database restore has been tried on a copy

### Documents

- [ ] This handover read by the client
- [ ] Privacy notice reviewed by counsel
- [ ] Support contact and who will apply future code changes agreed

---

## 19. Glossary and appendices

### 19.1 Glossary

| Term | Meaning |
| --- | --- |
| API | A URL the site calls to save or load data, rather than a page a person reads |
| App Router | Next.js's way of turning folders in `src/app` into pages and endpoints |
| bcrypt | A one-way password hash. The site can check a password without storing the password itself |
| Blob | File storage for team photos. The store is private. The site fetches the file and shows it |
| CSRF | A trick that makes a signed-in browser send a change it did not intend. `SameSite` cookies and origin checks are the controls used here |
| cuid | The random text id Prisma assigns to new rows |
| Demo mode | Local mode with no database. Data lives in memory |
| HSTS | A header that tells browsers to use HTTPS for this host |
| JWT | A signed token that identifies the session. It is stored in an HTTP-only cookie |
| ORM | Prisma, the library that maps tables to TypeScript and SQL |
| Indicative offer | A price estimate. It is not a payment and not a final agreement |
| Rate limit | A cap on how many times one IP address can call a route in a time window |
| RBAC | Role-based access control. The matrix in section 9 |
| Seed | The script that creates the first super admin |
| Session version | A number that increases when a password, email, role, or active flag changes, so older tokens stop working |

### 19.2 Key file index

| Topic | Path |
| --- | --- |
| Public business details | `src/lib/config.ts` |
| Marketing content | `src/lib/data.ts` |
| Database schema | `prisma/schema.prisma` |
| Super-admin seed | `prisma/seed.js` |
| Permissions | `src/lib/rbac.ts` |
| Sessions | `src/lib/auth.ts` |
| Google sign-in | `src/lib/google-auth.ts` |
| Safe return paths | `src/lib/safe-next.ts` |
| Offer rules | `src/lib/pricing.ts`, `src/lib/server-pricing.ts` |
| Email | `src/lib/form-mail.ts`, `src/lib/email-verify.ts` |
| Security headers | `next.config.ts` |
| Privacy notice | `src/app/privacy/page.tsx` |
| Logo | `public/brand/logo.png`, `public/brand/logo-on-dark.png` |
| Browser icon | `src/app/icon.png`, `src/app/favicon.ico` |

### 19.3 Items that need confirmation

1. The legal name of the contracting client, if it is not Novacycle Technologies Ltd.
2. The person or company that should appear as “Prepared by”.
3. The production website URL, and whether `https://techgive.co.ke` is the domain that should stay in `siteConfig.url`.
4. The hosting project name, plan, region, SSL, and CDN.
5. The PostgreSQL host, version, plan, region, and backup or restore procedure.
6. The Vercel Blob store name and plan.
7. The Resend account, verified domain, and whether production `RESEND_FROM` has been set on the host.
8. The Google OAuth project and the exact redirect URIs that are allowed.
9. Whether a staging environment exists.
10. DNS registrar and who can change records.
11. Whether `BLOB_STORE_ID` is required by the host even though the app does not read it.
12. Node.js version on the production host.
13. Whether GitHub repository ownership should move off `minanicalm-afk/Relay`.
14. Data-protection registration, retention period, and cross-border transfer paperwork.
15. Approval of testimonials, impact statistics, and social profile URLs.
16. Whether counsel wants a cookie banner in addition to the privacy notice.
17. The support arrangement after handover: who deploys, who answers form email, and who restores a backup.

---

*End of handover report. Version 1.0.0, 3 December 2026. Statements are based on the repository as reviewed on that date. Where the repository does not prove a fact, the text says “Needs confirmation”.*
