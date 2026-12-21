# Project conventions
- React 19 + Vite, plain JavaScript (JSX). Function components only.
- Structure: src/components/<Name>/<Name>.jsx + <Name>.css, src/pages, src/store (Zustand),
  src/services (storage/Scryfall/CSV), src/hooks, src/utils.
- Backend is mocked with localStorage (Zustand persist). Collection/deck data is per-user via services/userStorage.js; mock accounts in services/accounts.js. Keep storage logic in store/services so a real server can replace it.
- Server data (Scryfall): TanStack Query. Client state: Zustand.
- No useEffect for data fetching. No manual useMemo/useCallback unless profiled.
- Tests live next to files (*.test.jsx) using Vitest + Testing Library.
- Run `npm run lint` and `npm test` before saying a task is done.
- Build plan: C:\Users\hmick\.claude\plans\pasted-content-id-1c35-do-not-resilient-seahorse-of-d98b334f-7250-4141-b48c-fd17181987c0.md
