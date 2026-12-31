# Production launch checklist

- [ ] Supabase Auth email confirmation and password recovery tested
- [ ] Founder email and role match; role mutation impossible from client
- [ ] OpenRouter server secret configured; all enabled mappings verified free
- [ ] Edge streaming tested end-to-end; timeout and disconnect behavior tested
- [ ] Add per-user, per-IP, per-key, concurrency and global rate limits at Edge/server
- [ ] Add API request body size limit, origin policy and abuse detection
- [ ] Add quota accounting, plan expiry cron, activation approval/rejection and audit events
- [ ] Implement actual image provider and enforce Free 3/day quota server-side
- [ ] Implement Supabase Storage upload, MIME/size validation, signed URLs and deletion
- [ ] Implement AI auto-title generation after first assistant response, with fallback
- [ ] Implement Memory extraction, user review, deletion and retention controls
- [ ] Implement complete Founder controls for plans, model mapping, moderation and audit logs
- [ ] Publish legally reviewed Terms and Privacy Policy
- [ ] Configure monitoring, backups, error reporting and secret rotation
- [ ] Run dependency audit, typecheck, production build and security review
