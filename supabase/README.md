# Supabase setup

1. Create a free project at https://supabase.com.
2. **SQL Editor → New query**: paste `schema.sql` and click **Run**.
3. **Project Settings → API**: copy the Project URL and the `anon` public key.
4. In the repo root, copy `.env.example` to `.env.local` and paste both values.
5. Restart `npm run dev`.

Optional: **Authentication → Sign In / Providers → Email**: turn off "Confirm email"
while developing, so new accounts can log in without clicking an email link.
