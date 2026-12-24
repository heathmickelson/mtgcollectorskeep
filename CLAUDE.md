# Project conventions
- React 19 + Vite, plain JavaScript (JSX). Function components only.
- Structure: src/components/<Name>/<Name>.jsx + <Name>.css, src/pages, src/store (Zustand),
  src/services (storage/Scryfall/CSV), src/hooks, src/utils.
- Backend: Supabase (Auth + Postgres with RLS, schema in supabase/schema.sql). All DB calls go through src/services/api.js. Zustand stores hold the in-memory copy, update optimistically, and save via sync() in store/syncStore.js.
- Scryfall data: TanStack Query. App data (collection/decks): Zustand stores backed by Supabase.
- No useEffect for data fetching. No manual useMemo/useCallback unless profiled.
- Tests live next to files (*.test.jsx) using Vitest + Testing Library.
- Run `npm run lint` and `npm test` before saying a task is done.
- Build plan: C:\Users\hmick\.claude\plans\pasted-content-id-1c35-do-not-resilient-seahorse-of-d98b334f-7250-4141-b48c-fd17181987c0.md
