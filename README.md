# Enterprise AI Social Media Content Automation Platform

An autonomous, multi-brand AI Social Media Content Engine built with Next.js 14, TypeScript, Tailwind CSS, and SQLite Prisma ORM.

> **Final Status**: Production architecture complete and simulation E2E verified; live provider verification pending API credentials.

---

## 📋 Table of Contents
1. [Overview & Architecture](#overview--architecture)
2. [Live vs Simulation Mode Separation](#live-vs-simulation-mode-separation)
3. [Setup & Installation](#setup--installation)
4. [Environment Variables & Configuration](#environment-variables--configuration)
5. [Provider Configuration (AI, Voice, Video, Publishing)](#provider-configuration)
6. [Running the Application](#running-the-application)
7. [Running Background Workers & Queues](#running-background-workers--queues)
8. [Social Publishing Setup](#social-publishing-setup)
9. [Social Analytics & AI Performance Learning Setup](#social-analytics--ai-performance-learning-setup)
10. [Troubleshooting & System Diagnostics](#troubleshooting--system-diagnostics)

---

## 1. Overview & Architecture

The platform executes an end-to-end core lifecycle loop across multiple isolated social media accounts:
`Idea → Research → Score → Hook → Script → Video → Thumbnail → Title/Description → Schedule → Publish → Analytics → Learn → Next Idea`

### Key System Capabilities:
- **Multi-Brand Isolation**: Independent brand profiles, target audiences, content tones, visual styles, and posting schedules per account (*Stock Market Institute* vs *AI Influencer*).
- **AI Content Intelligence**: Research discovery, 0-100 idea scoring & 3-attempt auto-improvement loop, spoken hook generation (minimum 5 hooks requirement enforced), spoken script writing & version control.
- **Provider-Agnostic Video Production Engine**: Abstractions for TTS (Voice), Avatar Presenters, LipSync, B-Roll, Captions, and Video Rendering (9:16, 16:9, 1:1 ratios).
- **Account-Branded Thumbnail Studio**: Branded visual thumbnails respecting `BrandProfile` (NO GRADIENTS desktop-first SaaS design).
- **Multi-Stage Human Approval Workflow**: 4 review gates (`IDEA`, `SCRIPT`, `VIDEO`, `PUBLISHING`) respecting account `automationMode` (`AUTO`, `REVIEW`, `MANUAL`).
- **AI Performance Learning Engine**: Analyzes post performance → derives top topic, hook style, video format, duration, posting time rules → **feeds rules back into future idea generation**.
- **System Health & DLQ Monitoring**: Real-time API key health validator (`/api/settings/validate-keys`), exponential backoff retries, and Dead Letter Queue (`/system-health`).

---

## 2. Live vs Simulation Mode Separation

The system maintains strict architectural separation between **LIVE** provider mode and **INTELLIGENT SIMULATION** fallback mode:

| Feature Area | Live Mode (`LIVE_PROVIDER` / `LIVE_PUBLISHING`) | Simulation Fallback Mode (`INTELLIGENT_SIMULATION_FALLBACK`) |
| :--- | :--- | :--- |
| **LLM & Reasoning** | OpenAI API key configured in `.env`. Calls `gpt-4o-mini` & `gpt-4o`. | Uses built-in intelligent structured reasoning engine. |
| **Voice / TTS** | ElevenLabs API key configured. Real voice synthesis. | Uses synthesized audio engine. |
| **Avatar Presenter** | HeyGen API key configured. Real avatar video render. | Uses presenter video simulation engine. |
| **LipSync Engine** | SyncLabs API key configured. Real video/audio sync. | Uses built-in LipSync animation engine. |
| **Social Publishing** | Social access tokens configured. Real post to IG/YT/TikTok. | Uses simulated social publisher with generated URLs. |
| **Social Analytics** | Social Graph API tokens configured. Live post analytics. | Ingests multi-metric performance simulations. |

> **Security Guarantee**: API keys are strictly loaded server-side from `.env` and are NEVER exposed in the UI or client logs.

---

## 3. Setup & Installation

### Prerequisites:
- Node.js 18.x or 20.x
- npm 9.x or higher

### Installation Steps:
```bash
# 1. Clone repository & enter workspace
cd new-client

# 2. Install dependencies
npm install

# 3. Create .env file from environment variables template
cp .env.example .env

# 4. Generate Prisma ORM client & sync database schema
npx prisma generate
npx prisma db push

# 5. Seed initial multi-brand demo accounts & data
npx prisma db seed
```

---

## 4. Environment Variables & Configuration

Create or update your `.env` file in the root directory:

```env
# Application Settings
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secure-jwt-secret-key-at-least-32-chars-long"
NEXTAUTH_URL="http://localhost:3000"

# AI / LLM Credentials (OpenAI)
OPENAI_API_KEY=""

# Voice Synthesis Credentials (ElevenLabs)
ELEVENLABS_API_KEY=""

# Avatar Presenter Credentials (HeyGen / D-ID)
HEYGEN_API_KEY=""

# LipSync Credentials (SyncLabs / LivePortrait)
LIPSYNC_API_KEY=""

# Social Media Publishing Credentials
INSTAGRAM_ACCESS_TOKEN=""
YOUTUBE_API_KEY=""
TIKTOK_ACCESS_TOKEN=""
FACEBOOK_ACCESS_TOKEN=""
LINKEDIN_ACCESS_TOKEN=""
TWITTER_BEARER_TOKEN=""
```

---

## 5. Provider Configuration

To switch any provider from `INTELLIGENT_SIMULATION_FALLBACK` to `LIVE_PROVIDER`:

1. **OpenAI**: Add your `OPENAI_API_KEY="sk-..."` to `.env`.
2. **ElevenLabs**: Add your `ELEVENLABS_API_KEY="..."` to `.env`.
3. **HeyGen**: Add your `HEYGEN_API_KEY="..."` to `.env`.
4. **SyncLabs**: Add your `LIPSYNC_API_KEY="..."` to `.env`.
5. **Instagram**: Add your `INSTAGRAM_ACCESS_TOKEN="..."` to `.env`.
6. **YouTube**: Add your `YOUTUBE_API_KEY="..."` to `.env`.

> The system automatically detects configured keys on restart and switches provider execution mode seamlessly without requiring any code changes.

---

## 6. Running the Application

### Development Server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

**Default Login Credentials:**
- Email: `admin@contentauto.com`
- Password: `password123`

### Production Build:
```bash
npm run build
npm start
```

---

## 7. Running Background Workers & Queues

The system includes automated background workers:

1. **Video Production Queue Worker**: Processes queued video jobs asynchronously.
2. **Scheduler Worker**: Processes scheduled social publications when `scheduledDate <= now`.

### Triggering Workers via API / UI:
- **UI Button**: Go to `/calendar` or `/publishing` and click **"Process Scheduled Queue"**.
- **REST Endpoint**: Send a `POST` request to `/api/publishing/schedule`.
- **CLI Test Worker Script**:
  ```bash
  npx tsx scratch/test_phase5_e2e.ts
  ```

---

## 8. Social Publishing Setup

1. **Automation Modes**:
   - `AUTO`: Auto-publishes when approved.
   - `REVIEW`: Holds for human review approval at `/publishing`.
   - `MANUAL`: Draft only mode.
2. **Idempotency Protection**: The system tracks `PublicationRecord` entries to prevent duplicate posting to the same platform.
3. **Publishing Hub**: Manage scheduled items, preview branded thumbnails, optimize platform captions, and publish directly at `/publishing`.

---

## 9. Social Analytics & AI Performance Learning Setup

1. **Metrics Tracked**: Views, likes, comments, shares, saves, reach, engagement rate, CTR, watch time, and followers gained per post and account.
2. **Learning Engine Feedback Loop**:
   - Go to `/analytics` and click **"Run AI Learning Feedback Loop"** (or POST to `/api/analytics/learn`).
   - The engine derives top topic, hook style, video format, duration, and posting time rules.
   - Learned rules are saved to `PerformanceInsight` and **automatically bias future Idea Generation & Research**.

---

## 10. Troubleshooting & System Diagnostics

### Check API Key Health & Status:
Navigate to `/system-health` or `/settings` in the app, or send a `GET` request to:
```http
GET /api/settings/validate-keys
```

### Check Dead Letter Queue (DLQ):
If a job fails after maximum retries:
1. Go to `/system-health`.
2. Review the **Dead Letter Queue (DLQ)** section.
3. Click **Retry Job** to re-process or **Discard** to purge.

### Reset Database & Seed:
```bash
taskkill /F /IM node.exe  # (Windows: free file locks)
npx prisma db push --force-reset
npx prisma db seed
```

---

## 📄 License & Attribution
Enterprise AI Social Media Content Automation Platform © 2026. Built with Next.js 14, Prisma ORM, and TypeScript.
