# 04: Admin Deletes any of today's Orders

Status: ready-for-agent
Blocked by: 01, 02
Spec: ../spec.md (stories 13-23, 25-26; "Interface"; "Copy")

"Elimina" on unpaid rows in `components/AdminOrderList.tsx`, and "Rimetti in attesa" + "Elimina" on rows in `components/OrderDetailModal.tsx`.

- Only Orders from today.
- The dialog keeps its own snapshot. It must survive the row, or the whole Consolidated Order, disappearing underneath, and work when opened over the details modal (Escape closes only the top one).
- On confirm, read current data. If paid status changed since the dialog last showed it, update the dialog and erase nothing until confirmed again.
- Focus after a row disappears: next Order's matching control, then the previous one, then the section heading. When the last Order goes, the details modal closes and focus lands somewhere sensible on the dashboard.

Done when: browser tests in the harness cover every admin case in the spec's list, at 390px and 1440px, with screenshots looked at.
