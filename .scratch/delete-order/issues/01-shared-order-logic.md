# 01: Shared order logic, safe Remove and mark-as-paid

Status: ready-for-agent
Spec: ../spec.md ("Deleting", "Checking again on confirm")

No visible change, except that stale data is now refused.

- New `lib/orders.ts`:
  - `isToday(timestamp)`: local calendar day. Replace the copies in `AdminOrderList.tsx` and the order history if they match.
  - A pure function that takes an Order out of a Consolidated Order and returns the new values, or `null` when no Orders are left. Pure means nested item objects are copied too. Never negative; round totals to cents.
  - A pure counterpart that adds an Order, used by mark-as-paid, which has the same bug of changing live quantities.
  - A `db.queryOnce` helper that reads the current Order (or undefined) and the Consolidated Order whose `orderIds` contains it (or undefined).
  - `deleteOrder` and `removeOrder`, each writing in one `db.transact`. Both work from the current records and use the same subtraction. Delete works when no Consolidated Order contains the Order.
- `OrderDetailModal` Remove uses `removeOrder`. `AdminOrderList` mark-as-paid reads current data first.
- InstantDB here is 0.14.30: `update` creates a missing record and there is no `upsert: false` option (verify in node_modules). So mark-as-paid and Remove must check that the Order still exists just before writing, and show a clear Italian message if it is gone. Mark-as-paid must also not add an Order that is already paid.
- `ConfirmDialog`: optional props to show an action in progress and to leave closing to the caller. While in progress, a repeat confirm, Annulla, Escape and backdrop do nothing, and focus is not lost (prefer `aria-disabled` to `disabled`). Defaults keep existing callers unchanged.

Done when: `npx tsc --noEmit` and `npx eslint` on changed files pass, and a throwaway script outside the repo has exercised the pure functions: shared dish, last Order, cutlery, inputs unchanged.
