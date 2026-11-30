# Markwise

**AI-Assisted Brand Governance for Regulated Teams**

[![Next.js](https://img.shields.io/badge/Next.js-14.2.5-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6.19.3-2D3748?logo=prisma)](https://www.prisma.io/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20Postgres-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![Google Gemini](https://img.shields.io/badge/Google%20Gemini-AI%20Review-4285F4?logo=google)](https://ai.google.dev/)
[![Vercel](https://img.shields.io/badge/Vercel-Deployment-000000?logo=vercel)](https://vercel.com/)

---

## The Problem

Marketing, legal, and compliance teams in regulated industries face an unsustainable review bottleneck. Content volume continues to accelerate across landing pages, campaigns, and product documentation, yet teams still rely on manual email threads, static spreadsheets, and disconnected documents to verify brand rules and factual claims. Unsupported claims slip into production, no tamper-evident audit trail exists to prove who signed off on what version, and generic AI writing tools operate as opaque black boxes without citing workspace-specific policies or verified evidence.

## The Solution

Markwise provides multi-tenant brand governance infrastructure that pairs explainable AI pre-screening with role-enforced human approval. Every draft is evaluated against your workspace's versioned Brand Rules and Fact Vault using Google Gemini, producing structured issue cards that cite the exact rule, explain why text was flagged, and propose compliant rewrites. Once blocking issues are resolved, drafts move through a peer-reviewed approval workflow (enforcing no self-approval), generate a SHA-256 hashed Compliance Certificate, and record every action in an immutable, exportable Audit Log.

---

## Key Features

- 🔐 **Multi-User RBAC (6 Roles):** Workspace-scoped permissions for `OWNER`, `CONTENT_CREATOR`, `BRAND_REVIEWER`, `LEGAL_REVIEWER`, `PUBLISHER`, and `VIEWER`, enforced in both Server Components and Server Actions.
- ✉️ **Real Invite Flow:** Workspace owners generate token-based invite links (`/invite/[token]`) with assigned roles; invitees authenticate or sign up via Supabase Auth and join the workspace automatically.
- 🤖 **AI Review Engine (Gemini-Powered):** Evaluates marketing copy, imported documents, or scanned URLs against active workspace rules and verified facts using `@google/genai`.
- 📋 **Explainable Issue Cards:** Each finding surfaces severity (`HIGH`, `MEDIUM`, `LOW`), the linked Brand Rule ID/version, a plain-language explanation, and a one-click suggested fix.
- ✅ **Approval Workflow (No Self-Approval):** Creators submit drafts (`DRAFT` / `CHANGES_REQUESTED` → `SUBMITTED_FOR_REVIEW`), creating a `ContentVersion` snapshot and `ReviewAssignment`. Creators are blocked from approving their own work, and unresolved `HIGH` blockers prevent approval.
- 📜 **Approval Certificates (Cryptographic Hash):** Approved content generates a printable Certificate of Brand Compliance (`/dashboard/certificates/[contentId]`) with reviewer attribution, resolved issue counts, rule version, and a SHA-256 `auditHash`.
- 🧾 **Immutable Audit Log:** Workspace-scoped activity log (`/dashboard/audit`) recording submissions, approvals, change requests, rule updates, and team invites with search, date-range filtering, and CSV export.
- 🗄️ **Fact Vault (Evidence Linking):** Centralized repository of approved claims, evidence sources, and expiration dates evaluated during content review.

---

## Architecture

```text
+-------------------------------------------------------------------------+
|                           Client (Browser)                              |
|  Next.js App Router UI  |  Tailwind CSS  |  Framer Motion  |  Recharts  |
+------------------------------------+------------------------------------+
                                     |
                                     v
+-------------------------------------------------------------------------+
|                     Next.js 14 Server Layer (Vercel)                    |
|                                                                         |
|  - Middleware & Supabase SSR Session Guard                              |
|  - Server Components (/dashboard, /queue, /approvals, /certificates,    |
|    /audit, /rules, /facts, /settings, /invite/[token])                  |
|  - Server Actions (workflow.ts, approvals.ts, team.ts, review.ts,       |
|    rules.ts, facts.ts, workspace.ts)                                    |
|  - API Routes (/api/review/*, /api/auth/*, /api/rules/*,                |
|    /api/approvals/[contentId]/certificate)                              |
+-----------+------------------------+-------------------------+----------+
            |                        |                         |
            v                        v                         v
+--------------------+   +-----------------------+   +--------------------+
|   Supabase Auth    |   |   Prisma ORM 6.19.3   |   |   Google Gemini    |
|  User Identity &   |   |  (Singleton Client)   |   |  (@google/genai)   |
|  Session Cookies   |   |           |           |   |  Rule & Fact       |
+--------------------+   |           v           |   |  Compliance Engine |
                         |  Supabase PostgreSQL  |   +--------------------+
                         |  (Content, Versions,  |
                         |   ReviewAssignments,  |
                         |   ApprovalDecisions,  |
                         |   AuditEvents, Rules, |
                         |   Facts, Members)     |
                         +-----------------------+
```

---

## Tech Stack

- **Framework:** Next.js 14.2.5 (App Router, Server Components, Server Actions)
- **Language:** TypeScript 5
- **Database & ORM:** PostgreSQL (Supabase) + Prisma 6.19.3
- **Authentication:** Supabase Auth (`@supabase/ssr`, `@supabase/supabase-js`)
- **AI Engine:** Google Gemini (`@google/genai`)
- **Styling & UI:** Tailwind CSS, Radix UI primitives, Lucide Icons, Framer Motion
- **Deployment:** Vercel (Node.js `26.x`)

---

## Environment Variables

Create a `.env.local` file for local development (never commit secrets), and configure the same keys in **Vercel → Project Settings → Environment Variables** for **Production**:

| Variable | Visibility | Required | Description |
| :--- | :--- | :--- | :--- |
| `DATABASE_URL` | Sensitive (Server) | Yes (Prod) | Pooled PostgreSQL connection string (e.g., Supabase pooler with `?pgbouncer=true&connection_limit=1`). Falls back to an in-memory store in non-production if unset. |
| `DIRECT_URL` | Sensitive (Server) | Yes (Migrations) | Direct PostgreSQL connection string used by `prisma db push`. |
| `GEMINI_API_KEY` | Sensitive (Server) | Yes (AI Review) | Google Gemini API key used server-side for compliance analysis. |
| `NEXT_PUBLIC_SUPABASE_URL` | Config (Public) | Yes | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Config (Public) | Yes | Supabase anonymous/public key. |
| `APP_URL` | Config (Server) | Recommended | Canonical base URL (e.g., `http://localhost:3000` locally or your `https://` Vercel URL). |
| `NEXT_PUBLIC_APP_URL` | Config (Public) | Recommended | Public base URL used for generating workspace invite links. |
| `NEXT_PUBLIC_POSTHOG_KEY` | Config (Public) | Optional | PostHog analytics key (disabled if unset). |
| `NEXT_PUBLIC_POSTHOG_HOST` | Config (Public) | Optional | PostHog ingest host (defaults to `https://us.i.posthog.com`). |

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your Supabase, PostgreSQL, and Gemini credentials:
   ```bash
   cp .env.example .env.local
   ```

3. **Sync the database schema and generate the Prisma client:**
   ```bash
   npx prisma db push
   npx prisma generate
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

5. **Run verification checks:**
   ```bash
   npm run lint
   npm test
   npm run build
   ```

---

## Deployment (Vercel)

1. Connect your GitHub repository to Vercel.
2. Add all required environment variables under **Settings → Environment Variables** with **Production** enabled (ensuring exact key names with no leading or trailing spaces).
3. Vercel uses `vercel.json` (`buildCommand`: `prisma generate && next build`) and `engines.node` (`26.x`) from `package.json`.
4. Trigger a deployment (or push to `main`).
