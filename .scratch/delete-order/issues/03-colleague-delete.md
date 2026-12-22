# 03: Colleague Deletes their own Order

Status: ready-for-agent
Blocked by: 01, 02
Spec: ../spec.md (stories 1-12, 24-27; "Interface"; "Copy")

"Elimina" in `app/(customer)/orders/page.tsx`, only on the person's own Orders that are stored as pending and from today.

- The dialog keeps its own snapshot, so it survives the Order disappearing or being paid while open.
- On confirm, read current data. Paid or no longer today: refuse with an explanation and close. Gone: close and treat as Deleted. Write failure: keep the Order, show the failure message, allow a retry.
- Focus after the row disappears: next Order's delete button, then the previous one, then the section heading.

Done when: browser tests in the harness cover every colleague case in the spec's list, at 390px and 1440px, with screenshots looked at.
