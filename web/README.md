# Loan Default Risk — Next.js Web App

Vercel-ready Next.js (App Router + TypeScript + Tailwind CSS) underwriting workbench for the Home Credit Default Risk PD pipeline.

## Environment Variables

Copy `.env.example` to `.env.local` if you want to connect to the live FastAPI scoring service (`api/main.py`):

```bash
NEXT_PUBLIC_SCORING_API_URL=http://localhost:8000
```

If `NEXT_PUBLIC_SCORING_API_URL` is unset or empty, the app runs with an **explicitly labeled Offline Demo Fallback** that computes a deterministic heuristic PD and driver breakdown without calling a backend.

## Local Development

```bash
npm install
npm run dev
```

## Production Build Verification

```bash
npm run typecheck
npm run build
```

## Vercel Deployment

1. Import the repository in Vercel.
2. Set **Root Directory** to `web`.
3. Optionally set `NEXT_PUBLIC_SCORING_API_URL` in Vercel Environment Variables if deploying with a live FastAPI backend.
4. Deploy.
