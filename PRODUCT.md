# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary: colleagues ordering together** from a Chinese takeaway. Each person signs in, picks their own dishes and submits an individual order.
- **Admin: the colleague who organises the order.** They collect payment, merge the day's orders into one list and place it with the takeaway.

The general public and restaurant staff are not the audience.

## Product Purpose

Chinatown lets a group of colleagues choose dishes individually and order as one. Success means fast, easy ordering: people find their dishes and submit an order in very little time, mostly without help.

## Positioning

Individual orders become a single consolidated list, ready to copy or share via WhatsApp, so one person can place the whole group's order with the takeaway.

## Operating Context

- **Colleague:** sign in with an emailed code → set up a profile (name, preferred cutlery) → browse, search and jump between categories on the menu → tray → confirm name and fork or chopsticks → submit → follow it in the order history.
- **Admin:** see today's orders → collect payment in person → mark each order as paid, which adds it to today's consolidated order → copy the list or share it via WhatsApp → place the order with the takeaway.
- The admin opens and closes ordering. While it is closed, the menu is hidden.

## Capabilities and Constraints

- **Payment stays offline.** "Paid" is a flag the admin sets, not a transaction.
- **Login is required** to browse the menu and to order.
- The menu is static data in `lib/menu-data.ts`; dishes are changed in code, not in the admin area.
- Orders, consolidated orders, profiles and settings live in InstantDB and update in real time.
- Dishes have a name, price, category and image. There is no description, ingredient, allergen, spicy or vegetarian data.
- There is no delivery address, pickup time, order note or notification feature.
- The interface is Italian only.
- An order counts as "Completato" from the day after it was placed; nobody marks it by hand.
- The statistics page, including total revenue, is public.
- Terminology follows `GLOSSARY.md`.

## Brand Commitments

- The project is called Chinatown. The interface currently shows the generic name "Ristorante Cinese"; no real restaurant name is recorded.
- The footer credits Webformat.
- Two visual traits must survive any redesign: the dark look with neon red as the main accent, supported by gold and jade, and the Ravioli Snow.
- The 唐人街 brush lettering and the condensed poster-style titles are part of the current look but may change.

## Evidence on Hand

- 65 dishes in 8 categories with prices (`lib/menu-data.ts`), each with an image in `public/menu-images/`.
- The dish images are AI-generated from reference photos and accepted as the site's real imagery.
- There are no testimonials, press, restaurant address, hours, contacts or logo file. Do not invent them, and do not invent ingredients or allergens.

## Product Principles

1. **Speed to a submitted order comes first.** Any addition to the ordering path must justify the time it costs.
2. **It should need no explaining.** A colleague can order without asking the organiser for help.
3. **Individual choice, one group order.** Personal orders stay separate for the person and merge cleanly for the admin.
4. **Say only what is known.** Leave missing dish or restaurant information out rather than guessing.
