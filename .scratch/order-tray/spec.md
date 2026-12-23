# Order tray: menu and cart redesign

Goal: a signed-in colleague submits an order from their phone in very little time. Regulars and browsers matter equally.
Approved sketch (390x844, mid-order): `approved-sketch.html`. Match its arrangement, density, type and palette.
Colours, fonts and terms: `DESIGN.md`, `GLOSSARY.md`. Interface text is Italian.

## Look

- One glow only: the main order button ("Rivedi e invia" / "Invia ordine"). On the menu page remove the grain, the brush watermark characters, card frames, gradients and neon text. Other pages keep theirs.
- Anton uppercase only for category headings and the main total. Hanken Grotesk for everything else. Prices and totals are gold. Text on red is #0d0709.
- Rows are split by hairlines, not boxed. Touch targets are at least 44px, text at least 14px, contrast at least 4.5:1.
- Motion 150-250ms, ease-out, and never delays a tap. The one authored moment: a new dish's photo pops into the tray. Reduced motion removes it.

## Header (shared by the customer pages)

- One 48px row: CHINATOWN wordmark in Hanken Grotesk 800 with tracking, and a menu icon on phones. No cart button.
- The Ravioli Snow switch and, for admins, the admin shortcut live in the header menu. The floating buttons go. On desktop both stay reachable from the header.

## Menu page

- Order on phones: header, category tabs, "Il solito?", all 8 categories, footer.
- Tabs: 44px sticky text row, scrolls sideways. A tap jumps to the section; scrolling updates the current tab (red text, 2px red underline, `aria-current`) and brings it into view. Tabs never hide dishes.
- Search: an icon button fixed at the right end of the tab row opens a field in its place, focused, with a close button. It covers every category, updates as you type, ignores accents and case, and groups results by category. Closing restores the list and the scroll position. No results: message and "Mostra tutti i piatti".
- Search, with "Il solito?": while the search is open, "Il solito?" is hidden (this overrides "never disappears"), results start right under the field and scroll to the top on every query change, and closing brings "Il solito?" back at the old scroll position.
- Dish row (the Dish Card): about 72px. 56px photo with 12px corners, name (16px, wraps, never cut), gold price, a round 44px "+". When chosen: a joined stepper (minus, count, plus) and a 3px red edge at the left of the row. "+" keeps its screen position when the stepper appears. Keep `data-dish-card` for the Ravioli Snow and the screen-reader count announcements.
- "Il solito?": the colleague's most recent Order, at current menu prices. Up to 4 photos plus "+N", dish names with quantities, gold total, one button.
  - Shown when that Order exists, at least one of its dishes is still on the menu, and the tray was empty at page load. It never appears late or disappears while the page is open, so the list does not jump: wait for the order query with the page's loading state; if that query fails, leave the block out.
  - Tray empty: "Ordina il solito" loads the dishes and opens the tray. Tray not empty: "Aggiungi il solito" adds them and opens the tray. Dishes no longer on the menu are named, as reorder does today.
- Ravioli Snow: about 6 on phones, landing on dish rows. Never over text, the tray or the header.

## Tray

- Lives on the menu page. "Ordina di nuovo" in the order history fills it, goes to the menu and opens it.
- Empty (below 1024px): not shown, so the list has the full height. It rises with the first dish. The page keeps enough bottom padding that the footer and last row can clear it.
- Closed: about 150px on #241519, 16px top corners, drag handle. Up to 4 overlapping 44px round photos with count badges; with more than 4 dishes, 3 photos plus "+N" (every badge stays readable, also with two digits), "N piatti", gold total in Anton 28px, full-width 52px "Rivedi e invia". Respect the safe area.
- Open: grows in place to its content's height, never more than 90% of the viewport height (the dish list scrolls beyond that), modal with a dimmed menu behind. Escape, the handle, the backdrop and a downward swipe on the handle close it; focus is trapped and returns. Contents: dish rows with stepper and line total, name, cutlery (both as today, prefilled from the profile), then a fixed foot with total, inline error and "Invia ordine" in the same place as "Rivedi e invia". A quick double tap on "Rivedi e invia" must not send the order.
- A dish taken to zero stays in the open tray, dimmed, with "+" to restore it, until the tray closes. It is not part of the order or the total. All dishes at zero: "Invia ordine" is disabled with a reason.
- Sent: the tray shows the confirmation in place (dishes, total, cutlery, pay the organiser in person), with "I Miei Ordini" and "Chiudi". No pop-up. It stays until dismissed.
- From 1024px: a permanent right-hand column (320px, 360px from 1280px) beside a two-column dish list, not modal, always showing the open contents, with a short hint when empty. There a dish taken to zero leaves at once, and the last one returns the column to the hint. No "Rivedi e invia" step there. From 640px to 1023px: the bottom tray, centred, at most 640px wide.

## States

- Ordering closes with dishes chosen: the closed page says the dishes are kept and will be there when ordering reopens. Sending rechecks the live setting and refuses with that message. A shown confirmation survives.
- Saved cart: store dish ids and quantities only and read names and prices from the menu. Migrate the old saved format. Drop ids that left the menu.
- Loading: placeholders in the shape of the tabs and rows, no spinner page.
- Failed settings or profile query: a message with "Riprova". Never show ordering as open, and never redirect to the profile page, because of a failed query.
- Failed send: inline error, dishes kept, the button retries. No double order.
- Check with the 55-character dish name, 20 different dishes, 3-digit totals, 320px width and 200% text size.

## Limits

- No database schema changes, no invented dish information, no notes or favourites.
- Prices use the Italian format on all pages, including the copied and WhatsApp-shared order text: "€ 4,50" with a non-breaking space and a dot for thousands ("€ 1.234,50"), from `lib/format-price.ts` only.
- Order history, statistics, sign-in and admin screens keep their layout; only the shared header changes there.
- Never contact the live InstantDB. Test only through the browser harness (issue 01).
- No new runtime dependency, no test runner in the repo.
