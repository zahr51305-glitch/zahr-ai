# Zahr AI — Complete Project

Full-stack Next.js App Router + Supabase + OpenRouter starter for the Zahr AI platform.

## Included
- Email/password Supabase Auth and protected workspace
- Chat persistence and streaming OpenRouter responses
- Automatic initial chat title fallback (first user message)
- Chat history, chat loading, rename/archive/delete API primitives
- OpenAI-compatible API: `/v1/models`, `/v1/chat/completions`, `/v1/me`, `/v1/usage`, `/v1/health`
- `sk-zahr-` API key generation, SHA-256 hash storage, revoke flow, one-time secret display
- 60 requests/minute API-key ceiling
- Free, Luminar 10K and Pentagon 30K plan request workflow
- Founder-only dashboard guard
- RLS schema for user data
- Pages for Images, Library, Skills, Models, Personalization, Memory, Privacy, Notifications, Policies, Help

## Important implementation notes
This is a complete consolidated application codebase, but not a claim that external services are already configured or that every optional module is production-certified.
- All model aliases are disabled until Founder maps them to genuinely free OpenRouter model IDs in `model_aliases`. Never expose upstream mapping to clients.
- OpenRouter Free quota is controlled upstream and may be lower than the Zahr API's 60 RPM ceiling.
- Image generation provider is not selected/configured; Free image quota (3/day) is documented but server-side image generation still needs a provider and quota action.
- Storage upload UI, full library browser, semantic memory extraction, search indexing, settings CRUD, notifications delivery, Founder approval/plan expiry actions, billing verification and abuse/IP/global limits require the relevant provider policies and final integration before public launch.
- The first-chat title is initially set from the first user message. An AI title-generation job can replace it once a title model and background execution policy are configured.
- Test with `npm install`, `npm run typecheck`, and `npm run build` after filling environment variables. This generated source has not been run against your Supabase project or EdgeOne account.

## Local setup
1. Create a Supabase project.
2. In Supabase SQL Editor, run `supabase/schema.sql`.
3. Enable Email provider in Supabase Auth.
4. Add redirect URL `http://localhost:3000/auth/callback`.
5. Copy `.env.example` to `.env.local` and fill Supabase URL, anon key, service role key, OpenRouter key, app URL and Founder email.
6. Create an account using `/login`, confirm email, then sign in.
7. Set the Founder role for your own account in Supabase SQL Editor, replacing the UUID with your auth user UUID:
   ```sql
   update public.profiles set role='founder' where id='YOUR_AUTH_USER_UUID';
   ```
   Founder access additionally checks `FOUNDER_EMAIL`. Never expose a role-update API.
8. Add only verified free OpenRouter model IDs to `model_aliases` and set `enabled=true`.
9. Run `npm install`, `npm run typecheck`, `npm run build`, then `npm run dev`.

## Environment security
- `SUPABASE_SERVICE_ROLE_KEY` and `OPENROUTER_API_KEY` are server-only.
- Never prefix secrets with `NEXT_PUBLIC_`.
- API keys are shown once; only SHA-256 hashes are stored.
- Use HTTPS, rate limiting at edge, request logging redaction, backups, monitoring and abuse controls before production.

## Public API
```bash
curl https://YOUR_DOMAIN/v1/models
curl https://YOUR_DOMAIN/v1/health
curl https://YOUR_DOMAIN/v1/me -H "Authorization: Bearer sk-zahr-..."
curl https://YOUR_DOMAIN/v1/usage -H "Authorization: Bearer sk-zahr-..."
curl https://YOUR_DOMAIN/v1/chat/completions \
  -H "Authorization: Bearer sk-zahr-..." \
  -H "Content-Type: application/json" \
  -d '{"model":"zahr-mini","messages":[{"role":"user","content":"Halo"}]}'
```

## Deployment
See `docs/DEPLOYMENT.md`.

## Authentication pages

- `/login` is the sign-in page only.
- `/register` is the separate self-service registration page.
- After registration, Supabase may require email confirmation. The confirmation link must return to `/auth/callback`.
- Set `APP_URL` to the exact deployed origin (for example `https://your-project.edgeone.app`) and add that origin's `/auth/callback` URL to Supabase Authentication URL Configuration → Redirect URLs.
- Confirm that Supabase Authentication → Providers → Email is enabled. If email confirmation is enabled, users must confirm their email before password sign-in succeeds.

