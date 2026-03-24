# LeadForge AI

AI-powered lead intelligence platform that tracks website visitors, scores leads using multi-agent AI pipeline, and sends real-time email notifications.

## Features

- **Website Tracking** — JS snippet captures page views, scroll depth, clicks, and form submissions
- **AI Lead Scoring** — Three parallel AI agents (email validation, company research, behavior analysis) produce a composite 0–100 score
- **Intent Classification** — Leads categorized as Hot, Warm, or Cold based on weighted scoring
- **AI Pitch Generation** — Personalized sales pitches generated for qualified leads
- **Email Notifications** — Real-time alerts with lead summary cards via Resend
- **Analytics Dashboard** — Lead volume trends, conversion funnel, source attribution, score distribution

## Tech Stack

- **Framework** — Next.js 16 (App Router)
- **UI** — shadcn/ui + Tailwind CSS v4
- **Database** — Supabase (PostgreSQL)
- **Auth** — Clerk (multi-tenant organizations)
- **AI** — OpenAI GPT-4o
- **Event Pipeline** — Inngest
- **Email** — Resend + React Email
- **Charts** — Recharts

## Getting Started

### 1. Clone and install

```bash
git clone <repo-url>
cd leadforgeai
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env.local
```

Fill in your keys:

| Variable | Where to get it |
|----------|----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Dashboard → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Dashboard → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Dashboard → Settings → API |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk Dashboard → API Keys |
| `CLERK_SECRET_KEY` | Clerk Dashboard → API Keys |
| `CLERK_WEBHOOK_SECRET` | Clerk Dashboard → Webhooks |
| `OPENAI_API_KEY` | OpenAI Platform → API Keys |
| `RESEND_API_KEY` | Resend Dashboard → API Keys |
| `INNGEST_EVENT_KEY` | Inngest Dashboard → Manage → Keys |
| `INNGEST_SIGNING_KEY` | Inngest Dashboard → Manage → Keys |

### 3. Set up database

Run the schema in your Supabase SQL Editor:

```bash
# Copy contents of supabase/schema.sql and run in Supabase Dashboard → SQL Editor
```

### 4. Configure Clerk

- Enable Organizations in Clerk Dashboard
- Add a webhook endpoint pointing to `https://your-domain.com/api/webhooks/clerk`
- Subscribe to `organization.created` and `organization.deleted` events

### 5. Run dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 6. Install tracking snippet

After creating an organization, go to Settings → Tracking Snippet and copy the embed code to your target website.

## Project Structure

```
app/
  (dashboard)/          # Dashboard routes (leads, analytics, settings)
  api/
    track/              # Public tracking endpoints
    leads/              # Lead CRUD APIs
    analytics/          # Analytics data API
    settings/           # Settings APIs
    inngest/            # Inngest webhook
    webhooks/clerk/     # Clerk org sync
  sign-in/              # Auth pages
  sign-up/

components/
  ui/                   # shadcn/ui components
  dashboard/            # Lead table, badges, timeline, etc.
  analytics/            # Chart components
  settings/             # Settings form components
  emails/               # React Email templates

lib/
  agents/               # AI agent pipeline
  supabase.js           # Database client
  inngest.js            # Event pipeline client
  openai.js             # AI client
  email.js              # Email service
  auth.js               # Auth helpers
  dashboard.js          # Data queries
  tracking.js           # Tracking helpers
  organizations.js      # Org management
```

## How It Works

1. **Visitor lands on tracked website** → JS snippet collects behavioral data
2. **Visitor submits a form** → Lead is created, `lead.created` event fires
3. **AI pipeline runs** → Email validation, company research, behavior scoring in parallel
4. **Consensus engine** → Weighted score (0–100) + intent tier (Hot/Warm/Cold)
5. **Pitch generation** → AI writes personalized sales pitch for qualified leads
6. **Notification** → Email sent to customer with lead summary card
7. **Dashboard** → Customer views leads, analytics, and manages settings

## License

MIT
