# 02: Browser harness with an in-memory database

Status: ready-for-agent
Spec: ../spec.md ("Testing Decisions")

Lives outside the repo. Nothing is committed. Never contact the live InstantDB.

- `run.sh <worktree> <port>`: copies the worktree's source to a scratch copy, replaces `lib/instant.ts` with the stand-in, gives it a dummy app ID (never copy `.env`), and starts the app there.
- The stand-in covers every `db` feature the app uses, plus `queryOnce`: `useAuth`, `auth.*`, live `useQuery` with `where`, `transact` (atomic, single op or array), `tx.*.update` / `.delete`, `id`. Like the real one, `update` creates a missing record and merges at the top level. Returned records are not defensive copies, so mutation bugs show up.
- `window.__db` lets a test seed and read records, set the current user, set the write delay, make writes fail, count transactions, and change data as if from another client. State survives navigation and reload (e.g. sessionStorage).
- Playwright helpers and seed fixtures: a colleague, an admin with profile, Orders from today and yesterday, paid and unpaid.
- A smoke test that passes against the current app: order history, admin dashboard, mark as paid, Remove.
- `README.md` with usage for the agents that follow.
