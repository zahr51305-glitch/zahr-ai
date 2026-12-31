# Deployment: GitHub + Tencent EdgeOne + Supabase

1. Push this project to a private GitHub repository.
2. Create/configure Supabase project and run `supabase/schema.sql`.
3. In EdgeOne Pages, import the GitHub repository and configure the Next.js build according to the current EdgeOne Next.js preset/runtime documentation.
4. Add environment variables from `.env.example` in the EdgeOne project settings. Never put service role/OpenRouter secrets in client-exposed variables.
5. Configure Supabase Auth Site URL and redirect URL for your production domain: `https://YOUR_DOMAIN/auth/callback`.
6. Deploy, then test `/api/health`, login, chat streaming and each `/v1/*` endpoint.
7. Enable aliases only after testing the mapped free upstream model and checking its actual provider quota.

EdgeOne product capabilities and runtime compatibility can change. Verify current platform docs and test streaming on the deployed domain before production traffic.
