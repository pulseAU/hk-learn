# Cloudflare hosting

The same site and account code, hosted on Cloudflare, using the same Neon database as Vercel.
Nothing needs copying: accounts and saved progress are the ones already in Neon.

1. Cloudflare dashboard, Workers & Pages, Create, Import a repository. Pick `pulseAU/hk-learn`, branch `cloudflare`.
   Leave the build command empty and keep the deploy command `npx wrangler deploy`.
2. In the Worker's Settings, Variables and Secrets, add `DATABASE_URL` (secret, the Neon connection string),
   `GOOGLE_CLIENT_ID` and `TEACHER_EMAILS`.
3. In Google Cloud, add the new web address to the sign-in client's authorised JavaScript origins.

Test locally against any Postgres: `TEST_CF=1 TEST_DATABASE_URL=postgres://... npm run test:account`
