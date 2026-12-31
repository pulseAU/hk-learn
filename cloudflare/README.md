# Cloudflare test copy

The same site and account code, hosted on Cloudflare with a D1 database. The live site stays on Vercel.

- Test here: `npm run test:d1`
- Deploy: `npx wrangler deploy`, or connect this branch in the Cloudflare dashboard (Workers, import a repository).
- Set `GOOGLE_CLIENT_ID` and `TEACHER_EMAILS` in `wrangler.jsonc` or the dashboard, and add the new web address
  to the Google sign-in client's authorised JavaScript origins.
- It starts with an empty database. Nothing is copied from Neon.
