# Spec: delete an Order

Status: ready-for-agent
Date: 2026-12-22

Terms are used as defined in `GLOSSARY.md`: Order, Consolidated Order, Delete, Remove.

## Problem Statement

Once a colleague sends an Order, they cannot take it back. If they change their mind or order twice by mistake, they have to find the admin.

The admin cannot help much either. They can erase every Order at once, or Remove a paid Order from the Consolidated Order, which makes it unpaid again but leaves it on the dashboard. There is no way to get rid of a single Order.

## Solution

Colleagues can Delete their own unpaid Orders from today, straight from their order history.

Admins can Delete any of today's Orders from the dashboard, paid or not. Deleting a paid Order also takes it out of the Consolidated Order, so the list sent to the takeaway stays right.

Both confirm in a dialog that names the Order. A Deleted Order is erased for good and disappears from the history, the dashboard and the statistics.

## User Stories

### Colleague

1. As a colleague, I want to Delete an Order I sent today, so that I am not asked to pay for food I no longer want.
2. As a colleague, I want to Delete a duplicate Order, so that I don't receive the same dishes twice.
3. As a colleague, I want to see the delete button only on Orders I can still Delete, so that I don't try something that will fail.
4. As a colleague, I want to Delete my unpaid Order after ordering has closed, so that I can still withdraw without looking for the admin.
5. As a colleague, I want a dialog to show which Order I am about to Delete, with its total, so that I don't erase the wrong one.
6. As a colleague, I want the dialog to start on "Annulla", so that a stray tap or key press doesn't erase my Order.
7. As a colleague, I want to be told that deleting is permanent, so that I know I can't undo it.
8. As a colleague, I want to be told when the Order has been Deleted, so that I know it worked.
9. As a colleague, I want a clear message if deleting fails, so that I know the Order still exists and can try again.
10. As a colleague, I want the delete refused with an explanation if the admin marked my Order as paid while my dialog was open, so that I know to speak to the admin.
11. As a colleague, I want to keep my Orders from past days, so that I can still use "Ordina di nuovo".
12. As a colleague, I want nobody else's Orders to show a delete button to me, so that I can't erase them by mistake.

### Admin

13. As an admin, I want to Delete a single unpaid Order from today, so that I can clear mistakes without erasing everything.
14. As an admin, I want to Delete a paid Order from today, so that I can handle someone who drops out after paying.
15. As an admin, I want deleting a paid Order to take its dishes, total and cutlery out of the Consolidated Order, so that the list I send is right.
16. As an admin, I want the Consolidated Order to go when its last Order is Deleted, so that no empty list is left behind.
17. As an admin, I want the dialog to name the colleague and the total, so that I know whose Order I am erasing.
18. As an admin, I want a reminder to return the money when I Delete a paid Order, so that nobody is left out of pocket.
19. As an admin, I want a reminder to tell the takeaway if the list has already gone out, so that they don't cook dishes nobody wants.
20. As an admin, I want those reminders not to block me, so that I can act on what I know.
21. As an admin, I want "Rimetti in attesa" and "Elimina" to be separate, labelled buttons, so that I don't erase an Order when I meant to Remove it.
22. As an admin, I want to keep "Rimetti in attesa", so that I can still undo a payment marked by mistake.
23. As an admin, I want "Elimina Tutti gli Ordini" to keep working as it does now, so that I can still clear everything.
24. As an admin viewing my own order history, I want the same rule as every colleague, so that the page behaves the same for everyone.

### Everyone

25. As a keyboard or screen reader user, I want each delete button to say which Order it refers to, so that I can tell several Orders apart.
26. As a keyboard user, I want focus to move somewhere sensible after an Order disappears, so that I don't lose my place.
27. As a phone user, I want the delete button to be easy to hit but clearly apart from "Ordina di nuovo", so that I don't press the wrong one.
28. As anyone reading the statistics, I want Deleted Orders left out, so that the numbers reflect what was really ordered.

## Implementation Decisions

**Who can Delete what**

| Who                                             | Where                                      | Which Orders                  |
| ----------------------------------------------- | ------------------------------------------ | ----------------------------- |
| Colleague, and admins viewing their own history | Order history                              | Their own, from today, unpaid |
| Admin                                           | Dashboard, list of today's unpaid Orders   | Any                           |
| Admin                                           | Details of a Consolidated Order from today | Any Order in it               |

- "Today" is the local calendar day, as in the dashboard and order history now.
- "Unpaid" means the stored status is pending. The history shows past Orders as completed whatever their stored status, so the rule needs both the status and the date.
- Whether ordering is open makes no difference.

**Deleting**

- Delete erases the Order record. There is no cancelled status and no schema change.
- Deleting a paid Order updates the Consolidated Order that contains it in the same transaction: it takes out the Order's id, its dish quantities, total, forks and chopsticks. A dish that reaches zero leaves the list. A Consolidated Order with no Orders left is erased.
- Remove already does this subtraction. Extract it into one shared function that both Remove and Delete use. The only difference between them is what happens to the Order: set back to unpaid, or erased.
- The shared function takes the current records and returns new values without changing its inputs. The existing Remove code copies only the outer list of dishes, so it changes the quantities of the live records it was given.
- If a paid Order is in no Consolidated Order, it can still be Deleted.

**Checking again on confirm**

- When a colleague confirms, check the current data, not the data from when the dialog opened. If the Order is no longer unpaid or no longer from today, refuse and explain why.
- If the Order no longer exists, close the dialog and treat it as Deleted.
- When an admin confirms, decide from the current data whether the Order is paid. If its paid status changed while the dialog was open, update the dialog so the reminders match before anything is erased.
- Marking an Order as paid must not bring back one that was Deleted a moment earlier. Check whether the database's update call creates a missing record, and prevent it if so.

**Interface**

- Reuse the existing confirm dialog in its danger style. It already starts on "Annulla", closes with Escape and keeps focus inside. No undo.
- In the Consolidated Order details, replace the bin icon that Removes an Order with two buttons with text: "Rimetti in attesa" and "Elimina". Use the bin icon only for Delete.
- In the order history, Delete looks less prominent than "Ordina di nuovo" and is clearly separated from it.
- Buttons are at least 44px high, and their accessible names identify the Order: by date in the history, by colleague on the dashboard.
- When a row disappears, focus moves to the next Order's matching control, then the previous one, then the section heading.
- Disable repeat confirmation while a delete is in progress. On failure the Order stays and the message says so.
- The colleague is not notified when an admin Deletes their Order.

**Copy (Italian, informal "tu"; drafts, may be refined)**

- Button: "Elimina"
- Title: "Eliminare l'ordine?"
- Colleague: "Stai per eliminare il tuo ordine di oggi da €8.50. Non potrai recuperarlo."
- Admin, unpaid: "Stai per eliminare l'ordine di Marco da €8.50. Non potrai recuperarlo."
- Admin, paid, added to the above: "Ricordati di restituire €8.50 a Marco. Se hai già inviato la lista al ristorante, avvisali."
- Success: "Ordine eliminato."
- Failure: "Impossibile eliminare l'ordine. Riprova."
- Refused because paid: "Quest'ordine è già stato pagato: chiedi a chi organizza l'ordine di eliminarlo."

Prices use the format the app uses elsewhere (€8.50).

## Testing Decisions

- **One seam: the running app in a browser, with the database module replaced by an in-memory stand-in.** It covers permissions, the Consolidated Order, dialogs, focus and messages the way people meet them. Never test against the live database: it holds real Orders.
- A good test does what a person does and checks what they would see, plus the records left in the stand-in database. It does not check component state or which functions were called.
- The repo has no test runner. The ordering redesign was checked this way from a scratch copy outside the repo that may no longer exist, so expect to rebuild it. The stand-in needs the same surface as the real module: current user, live queries with a `where` filter, transactions that update and delete, a delay on writes, and a switch that makes writes fail. Adding a permanent test runner is a separate decision for the user.

Cover at least:

- Colleague: own unpaid Order from today; paid; from yesterday; someone else's; ordering closed.
- Admin: unpaid; paid with other Orders in the same list; paid and the last one; two Orders sharing a dish; cutlery totals.
- Delete then Remove, and Remove then Delete, on the same Consolidated Order. Totals must match the Orders that remain.
- The admin marks the Order as paid while the colleague's dialog is open.
- The Order is Deleted elsewhere while a dialog is open.
- A failed write leaves the Order and the Consolidated Order unchanged.
- A double click on "Elimina" causes one delete and one message.
- Statistics and "Elimina Tutti gli Ordini" afterwards.
- Keyboard only, at 390px and 1440px wide.

## Out of Scope

- Editing an Order after it has been sent.
- Deleting single Orders from past days.
- A cancelled status, a record of Deleted Orders, or undo.
- Notifying the colleague.
- Tracking refunds, or whether the list has been sent to the takeaway.
- Database access rules (see below).
- Changes to "Elimina Tutti gli Ordini".

## Further Notes

- **Access rules are not in the repo.** Who can Delete what is therefore enforced only by the interface in this feature. Nobody has checked whether the live database would stop a signed-in person from erasing someone else's Order. The user chose to handle that as a separate task.
- **A small race remains.** Without database rules, checking again on confirm makes a clash with "paid" very unlikely but not impossible.
- **Build on the `redesign` branch.** This relies on work done there: the shared dialog behaviour, "Ordina di nuovo" and the unpaid explanation in the order history.
- `DESIGN.md` applies: red marks destructive actions, and totals are gold.
