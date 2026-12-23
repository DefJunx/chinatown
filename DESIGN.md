---
name: Chinatown
description: A neon street at night for ordering Chinese takeaway together.
colors:
  bg: "#0d0709"
  surface: "#1a1013"
  surface-raised: "#241519"
  border: "#3a2329"
  ink: "#f5e9e0"
  ink-muted: "#a8938b"
  neon-red: "#ff2d55"
  gold: "#ffb627"
  jade: "#2ff5b0"
  white: "#ffffff"
typography:
  display:
    fontFamily: "Anton, sans-serif"
    fontSize: "36px"
    fontWeight: 400
    lineHeight: "40px"
    letterSpacing: "0.025em"
  headline:
    fontFamily: "Anton, sans-serif"
    fontSize: "24px"
    fontWeight: 400
    lineHeight: "32px"
    letterSpacing: "0.025em"
  section:
    fontFamily: "Anton, sans-serif"
    fontSize: "28px"
    fontWeight: 400
    lineHeight: "32px"
    letterSpacing: "0.025em"
  title:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: "28px"
  body:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "24px"
  price:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 700
    lineHeight: "20px"
  label:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: "20px"
    letterSpacing: "0.025em"
  button:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: "20px"
    letterSpacing: "0.025em"
rounded:
  md: "6px"
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  full: "9999px"
spacing:
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
components:
  button-primary:
    backgroundColor: "{colors.neon-red}"
    textColor: "{colors.white}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "10px 20px"
  button-gold:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.bg}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "10px 20px"
  button-jade:
    backgroundColor: "{colors.jade}"
    textColor: "{colors.bg}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "10px 20px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "10px 20px"
  button-danger:
    backgroundColor: "transparent"
    textColor: "{colors.neon-red}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "10px 20px"
  tray-order-button:
    backgroundColor: "{colors.neon-red}"
    textColor: "{colors.bg}"
    height: "52px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
  tray-panel:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.2xl}"
  dish-row:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
  dish-stepper:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.full}"
    height: "44px"
  category-tab:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.ink-muted}"
    height: "44px"
  nav-link:
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  ravioli-toggle:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.full}"
    size: "44px"
---

# Design System: Chinatown

## Overview

**Creative North Star: "Neon street at night"**

A Chinatown alley after dark: glowing signs on black and grain. Red, gold and jade glow on the sign-in, profile, order and statistics pages. The menu is the exception: plain lacquer black, hairline rows and food photos.

Ordering happens on the menu, in a tray at the bottom of a phone or a column beside the list from 1024px.

Two traits must survive any redesign: the dark look with neon red as the main accent, supported by gold and jade, and the Ravioli Snow. The 唐人街 brush lettering and the condensed Anton titles may change.

**Key Characteristics:**
- Near-black, red-tinted surfaces in three close steps
- Neon red first, gold and jade in support
- One glow on the menu: the main order button
- Hairline-split dish rows with photos, not framed cards
- Ravioli Snow falling behind the text and resting on dish photos

## Colors

Three neon lights on dark lacquer, with warm off-white text.

### Primary
- **Neon Sign Red** (#ff2d55): the main accent. On the menu it marks the main order button, the active tab, the stepper and the left edge of a chosen dish's row. Elsewhere: primary buttons, the active link, glowing titles and errors.

### Secondary
- **Lantern Gold** (#ffb627): prices and totals, the admin side of sign-in and setup, the admin shortcut and orders still waiting.

### Tertiary
- **Jade Tube** (#2ff5b0): success, including "Ordine inviato!", and paid or completed orders.

### Neutral
- **Lacquer Black** (#0d0709): the page background, the whole menu, and the text on gold, jade and menu red buttons.
- **Back-Alley Brown** (#1a1013): cards, dialogs, fields, photo wells and steppers.
- **Doorway Brown** (#241519): the tray, the order column, the menu search field and nested panels.
- **Hairline Plum** (#3a2329): borders and row lines (1.29:1 on Back-Alley Brown, so faint).
- **Rice Paper** (#f5e9e0): main text (15.62:1 on Back-Alley Brown).
- **Smoke** (#a8938b): secondary text and inactive tabs (6.40:1 on Back-Alley Brown).
- **White** (#ffffff): text on the shared neon button outside the ordering flow, and the switch knob.

Status colours share one tint recipe: the accent at 10-15% as the fill, 40-60% as the border, the full accent as the text.

**Known gap:** white on Neon Sign Red is 3.65:1, below the 4.5:1 needed at 14-16px. The shared neon button still uses it outside the ordering flow. The ordering flow uses Lacquer Black on red (5.48:1). Do not copy the white-on-red pair.

### Named Rules
**The Red Leads Rule.** Neon red is the main accent. Gold and jade support it and keep their own meanings.

**The Two Doors Rule.** On sign-in, setup and profile cards, red marks the colleague's side and gold the admin's.

**The Gold Price Rule.** Dish prices, tray totals and order totals are always gold.

**The One Glow Rule.** On the menu only the main order button glows. Rows, tabs, steppers and "Il solito?" stay flat.

## Typography

**Display Font:** Anton (with sans-serif)
**Body Font:** Hanken Grotesk (with system-ui, sans-serif)
**Decorative Font:** Ma Shan Zheng (with cursive), large watermarks on the sign-in, profile and admin setup cards only.

Anton is a condensed poster face in one weight. The menu uses it only for category headings and the tray total.

### Hierarchy
- **Display** (Anton 400, 36px/40px, uppercase): page titles. It is 30px on the sign-in, setup and profile cards, and below 640px on the order history and admin dashboard. Statistics grows to 48px from 640px.
- **Headline** (Anton 400, 24px/32px, uppercase): statistics headings and dialog titles.
- **Section** (Anton 400, 28px/32px, uppercase, tabular figures): menu category headings and the tray and confirmation totals. One size at every width.
- **Title** (Hanken Grotesk 600, 18px/28px): "Il solito?". "Ordine inviato!" is 700.
- **Body** (Hanken Grotesk 400, 16px/24px): messages and hints. Dish names use this size at 600.
- **Price** (Hanken Grotesk 700, 15px/20px): dish prices and tray line totals, in gold. Category tabs use this size at 600.
- **Label** (Hanken Grotesk 500, 14px/20px, 0.025em): field labels, navigation and supporting text.
- **Button** (Hanken Grotesk 600, 14px/20px, uppercase): shared buttons. Menu and tray buttons use sentence case.

**One-off size, not a step:** 17px for the main tray button label.

## Layout

Other pages use a centred container with 16px side padding and 32px above and below the content. Sign-in and profile cards are at most 448px wide, the order history 896px, statistics 1152px.

The menu runs edge to edge on phones. From 1024px the dish list and the order column sit side by side, 32px apart. The dish list is one column of rows below 1024px and two from 1024px. Each category starts 32px below the previous one.

The header (48px) and the category row (44px) stick to the top. The order column sticks 16px below the header. Spacing follows 4px steps. Breakpoints: 360, 640, 768, 1024 and 1280px.

## Elevation & Depth

Depth comes from light and tone. Surfaces step from Lacquer Black to Back-Alley Brown to Doorway Brown, separated by 1px borders. Outside the menu, three fixed pools of light sit on the page (red 14%, gold 8%, jade 7%) under a noise texture at 4.5%. The menu has neither, and no shadows: its tray and column are raised by tone alone.

### Shadow Vocabulary
- **Red halo** (`box-shadow: 0 0 12px rgb(255 45 85 / 0.55), 0 0 32px rgb(255 45 85 / 0.28)`): the main order button, hovered primary buttons, dialogs and sign-in cards.
- **Gold halo** (`box-shadow: 0 0 12px rgb(255 182 39 / 0.5), 0 0 32px rgb(255 182 39 / 0.25)`): hovered gold buttons and the admin sign-in and setup cards.
- **Jade halo** (`box-shadow: 0 0 12px rgb(47 245 176 / 0.5), 0 0 32px rgb(47 245 176 / 0.25)`): hovered jade buttons and the switch when on.
- **Neon text** (`text-shadow: 0 0 4px, 0 0 12px, 0 0 28px` in the accent at 90%, 60% and 35%): titles of the sign-in, profile, admin and statistics pages.

Dialogs sit over a black layer at 70% with a 4px blur. The tray's scrim is black at 60%, without blur.

### Named Rules
**The Light Not Shadow Rule.** Surfaces are raised with a coloured halo or a lighter tone, not a dark drop shadow. The switch knob is the only exception.

## Shapes

- **Controls** (6px), **large tray buttons** (14px: the main one, "I Miei Ordini" and "Chiudi"), **nested panels** (8px), **cards, dialogs and the column** (12px), **tray** (16px, top corners only) and **sign-in cards** (16px).
- **Pills and circles** (full): status pills, steppers, 44px icon buttons, the switch and tray photos.

Panels and most controls have a 1px border. Menu rows have only a Hairline Plum line below them.

## Components

### Buttons
Shared buttons (`Button`) are solid and compact, with 6px corners. Neon red is the main action, gold admin, jade payment, ghost secondary, danger destructive. Hover grows to 103%, press shrinks to 95%.

Menu and tray buttons are not shared and do not scale:
- **Main order button** ("Rivedi e invia" closed, "Invia ordine" open): full width, 52px tall, 14px corners, Lacquer Black text at 17px extrabold on Neon Sign Red, with the red halo. With no dish above zero it turns Doorway Brown with Smoke text, and the reason shows above it. While sending it reads "Invio in corso..." with a spinner and stays focusable.
- **"I Miei Ordini"** (52px red link, 15px extrabold) and **"Chiudi"** (ghost) in the sent confirmation.
- **Outlined** ("Il solito?" action, "Mostra tutti i piatti", "Riprova"): at least 44px, a Neon Sign Red border at 60%, red text, a 10% red fill on hover.

### Text Fields and Pills
- **Shared (`Input`):** Back-Alley Brown, 6px corners, 1px border. Focus: red border and a 2px red ring at 40%.
- **Menu search:** Doorway Brown, 40px tall, with a clear button that appears only with text.
- **Tray name and cutlery:** a 14px sentence case label in Smoke. A blank name gets a red ring and a message. Cutlery choices are rows of at least 44px; a chosen one takes a red border at 60% and a 10% red fill.
- **Status pills** (order history): rounded full, 14px uppercase text with a 14px icon, in the tint recipe (gold waiting, red in progress, jade completed). They do not respond to touch.

### Navigation
Header links are uppercase 14px Smoke labels with 16px icons, turning Rice Paper on hover; the active link is red, with no glow. The "CHINATOWN" wordmark is Hanken Grotesk 800 at 14px below 360px and 16px from 360px. Below 768px a 44px menu button opens a panel. The Ravioli Snow switch (menu only) and the gold admin shortcut sit in the header from 768px and as rows in the phone menu.

### Category Tabs
A sticky text row, not chips: 44px tall, 15px semibold Smoke tabs, the active one red with a 2px underline and `aria-current`.
- **Tap:** jumps to the section, smoothly unless reduced motion is on. The tab stays pinned until the visitor scrolls, taps or types.
- **Search:** a 44px icon button at the row's right end opens a focused field with "Chiudi". Results cover all categories, ignore case and accents, and keep their headings. "Il solito?" hides. Closing restores the list and its scroll position.

### Dish Card
The Dish Card is a row, not a frame. It has no row hover and no decoration.
- **Size and photo:** at least 72px tall. A 56px photo with 12px corners sits on the left, is a button that opens the Dish Photo View, and is the perch zone for Ravioli Snow.
- **Photo hover:** on devices with a fine hover pointer, hovering or keyboard-focusing the photo fades in a 50% black layer with a centred white 20px magnifying glass over 150ms. The photo itself does not zoom. Touch devices get no overlay at all, not after a tap or when focus returns.
- **Text:** name at 16px semibold in Rice Paper, wrapping rather than cut. Price below in 15px bold gold, as "€ 4,50".
- **Add:** a 44px red "+" at the right end of a 44px pill, always the rightmost control.
- **In the tray:** a minus and the count appear to its left, and the pill grows leftwards with the row height unchanged. A 3px red bar runs down the left edge, 12px outside the row from 640px.
- **Layout:** one column below 1024px, two from 1024px. A live line says "Nome: N nel vassoio" after each change.

### Dish Photo View
Tapping a dish photo, or a result of the search, opens the dish's photo in the centre of the screen. The photo is square, never cropped, never above 768px, and shrinks to fit with 16px margins; its name and gold price sit centred below it, and the whole fits without scrolling, phones in landscape included.
- **Dialog:** the menu's dialog backdrop (black at 70%, 4px blur, fade and scale in). No frame, padding or glow around the photo.
- **Closing:** the X at the top right (44px, dark round backing so it reads over the photo), Escape, or a tap on the empty screen. Tapping the photo or caption does nothing.
- **Loading:** the small thumbnail already on the page shows enlarged and blurred; the full photo fades in over it. If the full photo fails, the blurred thumbnail stays.
- **Focus:** moves into the view and returns to the dish's photo on close.

### Stepper
One joined 44px pill with a Hairline Plum border: minus, count and plus. On the menu the minus leaves at zero. In the tray the minus stays as an invisible placeholder, and a dish held at zero stays, dimmed, with a "+" to restore it.

### "Il solito?"
The colleague's latest order at today's prices. It shows only when the tray is empty at page load, above the first category. Photos, names (dishes no longer on the menu are named), a gold total and one button: "Ordina il solito" or, with dishes in the tray, "Aggiungi il solito".

### Tray
One element: the bottom tray below 1024px and the order column from 1024px. Both read the same checkout state.

**Closed (below 1024px):** a Doorway Brown panel at least 150px tall, plus the safe area, with 16px top corners. Up to four overlapping 44px photos with red count badges; with more than four, three photos and "+N". Beside them: "N piatti" over the 28px Anton gold total, and the full-width main button. The footer clears it through `--tray-height`. **Known gap:** the handle bar is a literal #5a4248.

**Open (below 1024px):** a dialog up to 640px wide, at most 90% of the viewport, over a 60% scrim. It lists the dishes, the name and cutlery, and a fixed foot with the total, any error and "Invia ordine". Escape, the scrim, the handle or a 48px swipe closes it. A send counts only 400ms after opening, and not while a press or key is held.

**Column (from 1024px):** a Doorway Brown panel 320px wide (360px from 1280px), 12px corners, sticking 16px under the header. It is a labelled region, not a dialog, with no scrim. Empty, it shows "Il tuo vassoio" and a hint. A dish taken to zero leaves at once.

**Sent:** the confirmation replaces the list in place, with no pop-up, until dismissed. A jade check and "Ordine inviato!" head it, then the dishes, total, cutlery, a note that the organiser is paid in person, and "I Miei Ordini" and "Chiudi".

**Failed send:** an inline error in the foot. Dishes stay and the same button retries, without a second order.

**Photo pop:** a dish chosen just now pops into the closed tray's photos once, for 250ms.

### Ravioli Snow
Small dumplings, 22-32px wide, sway and tilt as they fall over the menu.
- **Amount:** 25 at once from 640px and 6 below, from a pool of 36.
- **Falling:** behind the text and rows, at 45% opacity.
- **Landing:** only on a dish photo, never on text or chrome. The chance is 1 in 3 from 640px and 2 in 3 below. Up to three rest on one photo.
- **Resting:** 3-8 seconds, then a tip-off and a fall again. Hovering or pressing the row shakes them loose.
- **Layering:** above the rows and below the sticky tabs, header, column, tray and dialogs.
- **Control:** a 44px round toggle, red when on and dimmed with a red slash when off. It remembers the choice. The admin can switch it off for everyone.
- **Reduced motion:** the snow does not run and the switch is hidden.

**Closed ordering:** the menu is replaced by a centred message on a Doorway Brown panel with 12px corners: a 28px Anton heading in Rice Paper, the reason in Smoke and, with dishes chosen, a line saying they stay in the tray. The panel keeps the text clear of the falling ravioli.

### Motion
The tray moves in 200ms and never delays a tap. Dialogs scale in over 300ms; order cards rise 20px over 500ms. Entrances use `motion-safe`. **Known gap:** the confirmation dialog's bounce and wiggle are not guarded for reduced motion.

### Named Rules
**The Passing Ravioli Rule.** Ravioli Snow is decoration. It never blocks a click, never covers the header, tabs, tray or dialogs, and can always be turned off.

## Do's and Don'ts

### Do:
- **Do** keep the page dark (#0d0709) with neon red (#ff2d55) as the main accent, supported by gold (#ffb627) and jade (#2ff5b0).
- **Do** keep the Ravioli Snow, with its on/off control and its respect for reduced motion.
- **Do** use the accent tint recipe for alerts and statuses, and check that the text stays readable.
- **Do** show prices and totals in gold, as "€ 4,50" from `lib/format-price.ts`. Show success in jade.
- **Do** keep the menu to one glow, and dish rows split by hairlines, not framed.
- **Do** keep animation short on the ordering path, so it never delays a tap or a submitted order.

### Don't:
- **Don't** raise surfaces with dark drop shadows. Use a coloured halo or a lighter surface.
- **Don't** let gold or jade replace neon red as the main accent.
- **Don't** add a second glow to the menu, or glow on rows, tabs, steppers or "Il solito?".
- **Don't** put grain, pools of light, brush watermarks, neon text or framed cards on the menu.
- **Don't** let decoration block clicks, or cover the header, tabs, tray or dialogs.
- **Don't** call the tray a cart. The interface says "vassoio".
- **Don't** treat the 唐人街 brush lettering or the Anton titles as fixed. They may change in a redesign.
