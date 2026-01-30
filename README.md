# Review app

Ingests customer reviews, forwards them to an n8n workflow for sentiment analysis, and displays the live sentiment summary with the latest reviews.

## Stack

- Next.js (App Router)
- Supabase (Postgres + API)
- n8n (sentiment workflow)

## Setup

1. Install dependencies

```bash
npm install
```

2. Create a local env file

```bash
cp .env.example .env.local
```

3. Fill in the variables in `.env.local`

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
N8N_WEBHOOK_URL=your_n8n_webhook_url
```

4. Run the app

```bash
npm run dev
```

## API

### POST /api/reviews

Receives a review, performs basic preprocessing, and forwards it to the n8n webhook. On success, the dashboard cache is revalidated.

**Request body**

```json
{
  "reviewDate": "2026-01-30",
  "userEmail": "sam@example.com",
  "reviewText": "The onboarding is fast and the support team is helpful."
}
```

**Example request**

```bash
curl -X POST http://localhost:3000/api/reviews \
  -H "Content-Type: application/json" \
  -d '{"reviewDate":"2026-01-30","userEmail":"sam@example.com","reviewText":"The onboarding is fast and the support team is helpful."}'
```

## Supabase schema

See `supabase/migrations/20260130_create_schema.sql` for the tables and policies used by the app.

## Notes

- The n8n webhook URL is a placeholder until the workflow is ready.
- The dashboard always reads the latest sentiment summary and reviews from Supabase.
