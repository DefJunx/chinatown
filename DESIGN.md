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
  price:
    fontFamily: "Anton, sans-serif"
    fontSize: "24px"
    fontWeight: 400
    lineHeight: "32px"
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
  button-ghost-hover:
    textColor: "{colors.neon-red}"
  button-danger:
    backgroundColor: "transparent"
    textColor: "{colors.neon-red}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "10px 20px"
  button-danger-hover:
    backgroundColor: "{colors.neon-red}"
    textColor: "{colors.white}"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
  filter-chip:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "8px 16px"
  filter-chip-active:
    backgroundColor: "rgb(255 45 85 / 0.15)"
    textColor: "{colors.neon-red}"
  dish-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
  nested-panel:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "16px"
  nav-link:
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  nav-link-active:
    textColor: "{colors.neon-red}"
  ravioli-toggle:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.full}"
    size: "48px"
---

# Design System: Chinatown

## Overview

**Creative North Star: "Neon street at night"**

A Chinatown alley after dark: glowing signs on black, steam and grain. Atmosphere leads. The page is a near-black lacquer with a faint red tint, and colour arrives as light. Red, gold and jade glow from text, borders and controls, while three soft pools of the same colours light the page from its edges.

The scene is made from a few layers: warm dark panels, thin borders, coloured halos and a fine grain over everything. Dumplings drift down behind and in front of the dishes. Steam belongs to the image but is not drawn anywhere yet.

Controls should feel tactile and playful: bouncy, chunky and responsive, with small surprises. The build is partway there. Controls grow on hover and shrink when pressed, and adding a dish or copying an order ends in a springy bounce. Most other movement uses a plain ease, and the controls are compact rather than chunky.

Two traits must survive any redesign: the dark look with neon red as the main accent, supported by gold and jade, and the Ravioli Snow. The 唐人街 brush lettering and the condensed Anton titles describe the site today and may change.

**Key Characteristics:**
- Near-black, red-tinted surfaces in three close steps
- Neon red first, gold and jade in support
- Coloured glow in place of dark shadow
- Fine grain and fixed pools of light over the whole page
- Ravioli Snow falling around the dish cards
- Controls that grow on hover and shrink on press

## Colors

Three neon lights on dark lacquer, with warm off-white text.

### Primary
- **Neon Sign Red** (#ff2d55): the main accent. It colours primary buttons, the active navigation link and filter, focus rings, glowing titles and card hover states. It also marks errors and destructive actions.

### Secondary
- **Lantern Gold** (#ffb627): dish prices and order totals, the admin side of sign-in and setup, the cart count, warnings and orders still waiting.

### Tertiary
- **Jade Tube** (#2ff5b0): success and completion, such as a dish added, an order paid or an order completed.

### Neutral
- **Lacquer Black** (#0d0709): the page background, and the text on gold and jade buttons and on the ordering flow's red buttons.
- **Back-Alley Brown** (#1a1013): cards, dialogs, the cart and text fields.
- **Doorway Brown** (#241519): panels inside cards, filter chips, the search field and the cart's header and footer.
- **Hairline Plum** (#3a2329): borders and dividers. It is faint against the surfaces (1.29:1 on Back-Alley Brown).
- **Rice Paper** (#f5e9e0): main text (15.62:1 on Back-Alley Brown).
- **Smoke** (#a8938b): secondary text, labels and inactive navigation (6.40:1 on Back-Alley Brown).
- **White** (#ffffff): text on the shared neon red button, and the knob of the switches.

Status colours share one tint recipe: the accent at 10-15% opacity as the fill, the same accent at 40-60% as the border, and the full accent as the text.

**Known contrast gaps.** These ship today and are not patterns to copy:
- White on Neon Sign Red is 3.65:1, below the 4.5:1 needed for button text at 14-16px. The shared neon button still uses it outside the ordering flow (sign-in, profile, setup and some admin screens). The ordering flow uses Lacquer Black on red instead, at 5.48:1.

The ordering flow meets 4.5:1 for its text: search placeholders use full Smoke (6.03:1 on Doorway Brown), order dates use full Smoke (6.40:1 on Back-Alley Brown), and the active chip uses Neon Sign Red on a 10% tint (5.08:1).

### Named Rules
**The Red Leads Rule.** Neon red is the main accent. Gold and jade support it and keep their own meanings.

**The Two Doors Rule.** On sign-in, setup and profile cards, red marks the colleague's side and gold marks the admin's side.

**The Gold Price Rule.** Dish prices and order totals are always gold.

## Typography

**Display Font:** Anton (with sans-serif)
**Body Font:** Hanken Grotesk (with system-ui, sans-serif)
**Decorative Font:** Ma Shan Zheng (with cursive)

Anton is a condensed poster face that works like shop signage, always in one weight. Hanken Grotesk handles everything people read or operate. Anton titles are a current trait, not a protected one.

### Hierarchy
- **Display** (Anton 400, 36px/40px, 0.025em, uppercase): page titles. They drop to 30px below 640px. The statistics title reaches 48px and the closed-ordering message reaches 60px. Sign-in and profile cards use 30px.
- **Headline** (Anton 400, 24px/32px, 0.025em, uppercase): section and dialog titles. Menu category headings grow to 30px from 640px, and smaller panel titles use 20px.
- **Price** (Anton 400, 24px/32px): dish prices. Line totals use 18px, order totals 20px and the cart total 30px.
- **Title** (Hanken Grotesk 600, 18px/28px): dish names. Order and ranking names use the same size at 700.
- **Body** (Hanken Grotesk 400, 16px/24px): messages, lists and field text. Supporting text uses 14px and field hints use 12px.
- **Label** (Hanken Grotesk 500, 14px/20px, 0.025em, uppercase): field labels, navigation and filter chips.
- **Button** (Hanken Grotesk 600, 14px/20px, 0.025em, uppercase): button text.

Ma Shan Zheng draws large Chinese characters as watermarks behind the site name, dish cards, sign-in cards and the closed-ordering message. They sit at 6-10% opacity and are hidden from screen readers. The 唐人街 lettering in the header belongs to this group and may change.

## Layout

Pages use a centred container with 16px side padding and 32px above and below the main content. Some content is narrower: sign-in and profile cards are at most 448px wide, order history 896px and statistics 1152px.

The menu grid has one column on phones, where each dish is a compact row, two from 640px, three from 1024px and four from 1280px, with 16px gaps. Categories are 40px apart. The full navigation appears from 768px; below that it opens from a menu button. The cart fills the screen on phones and becomes a 384px side panel from 640px.

Spacing follows 4px steps. Inside components 8, 12 and 16px are the usual gaps. Cards use 16, 20 or 24px of padding, and sign-in cards use 32px.

The header stays at the top while scrolling, and the search and category bar stays directly under it. The bar's background and hairline run the full width of the screen, while its content stays in the page container. The header drops its tagline below 640px and between 768px and 1023px. The category chips sit in one row that scrolls sideways, under the search field below 640px and beside it from there up. The site name is 20px below 360px, 24px from 360px, 30px from 390px and 36px from 640px, except 24px from 768px to 1023px, where the full navigation needs the room. The Ravioli Snow button sits in the bottom-left corner and the admin shortcut in the bottom-right, both 24px from the edges.

## Elevation & Depth

Depth comes from light and tone. Surfaces step from Lacquer Black to Back-Alley Brown to Doorway Brown, separated by 1px borders. Raised or active elements gain a coloured halo.

The page background holds three fixed pools of light: red at the top (14%), gold at the top right (8%) and jade at the bottom left (7%). A noise texture covers the whole page at 4.5% opacity in overlay mode.

### Shadow Vocabulary
- **Red halo** (`box-shadow: 0 0 12px rgb(255 45 85 / 0.55), 0 0 32px rgb(255 45 85 / 0.28)`): hovered cards and primary buttons, active filters, the cart panel, dialogs and the colleague sign-in card.
- **Gold halo** (`box-shadow: 0 0 12px rgb(255 182 39 / 0.5), 0 0 32px rgb(255 182 39 / 0.25)`): hovered gold buttons, admin sign-in cards, the cart count and the admin shortcut.
- **Jade halo** (`box-shadow: 0 0 12px rgb(47 245 176 / 0.5), 0 0 32px rgb(47 245 176 / 0.25)`): hovered jade buttons, paid orders and success marks.
- **Neon text** (`text-shadow: 0 0 4px, 0 0 12px, 0 0 28px` in the accent at 90%, 60% and 35%): the site name, key titles, the active navigation link and the cart total.

Dialogs and the cart sit over a black layer at 70% opacity with a 4px blur. The header is Lacquer Black at 80% opacity with a 12px blur.

### Named Rules
**The Light Not Shadow Rule.** Surfaces are raised with a coloured halo or a lighter tone, not a dark drop shadow. The switch knob is the only exception.

## Shapes

Corners are gently rounded and grow with the size of the element:
- **Controls** (6px): buttons, text fields, alerts and choice rows.
- **Nested panels** (8px): cart items and dish lists inside orders.
- **Cards and dialogs** (12px): dish cards, order cards, the no-results and closed-ordering panels and dialogs.
- **Sign-in cards** (16px): sign-in, setup and profile.
- **Pills and circles** (9999px): filter chips, status chips, switches, icon discs and floating buttons.

Every panel and most controls have a 1px border. Hovering brightens that border toward the accent colour. Dish cards add a 2px red gradient line along the top edge, like a lit tube, which goes from 40% to full opacity on hover.

## Components

The intended feel is tactile and playful. Each entry describes what the site does today and says where it falls short of that.

### Buttons
Solid, compact signs that light up when touched.
- **Shape:** gently rounded (6px) with a 1px border, 10px by 20px of padding and about 42px tall.
- **Variants:** neon red for the main action, gold for admin actions, jade for payment and confirmation, ghost for secondary actions and danger for destructive ones.
- **Hover:** grows to 103% over 300ms. Solid buttons gain a halo in their own colour, ghost buttons turn red, and danger buttons fill with red.
- **Active:** shrinks to 95%.
- **Focus:** a 2px Neon Sign Red outline, 2px from the edge, on buttons, chips, links and dish add controls. Fields use the red border and ring instead.
- **Disabled and loading:** 50% opacity. Loading adds a spinning icon. The cart's send button stays focusable while an order sends: it reads "Invio in corso..." with a spinner rather than fading.
- **Gap to the intended feel:** press and hover respond, but the movement is a plain ease without bounce, and the size is compact, not chunky.

### Chips
Small pills that carry a filter or a status.
- **Filter chips:** 40px tall, Doorway Brown with Smoke text. The active chip uses a 10% red tint, red text and a red halo. They grow to 105% on hover and shrink to 95% on press. Each chip reports its state with `aria-pressed`, inside a group labelled "Categorie".
- **Status chips:** the tint recipe in gold (waiting), red (in progress) or jade (completed), with a 14px icon. They do not respond to touch.

### Cards / Containers
Dark panels that glow when the pointer reaches them.
- **Style:** Back-Alley Brown, 12px corners and a 1px Hairline Plum border, with 16-24px of padding.
- **Hover:** order and ranking cards gain a red border and halo. Statistic cards also grow to 102%.
- **Nested panels:** Doorway Brown with 8px corners.
- **Sign-in cards:** Back-Alley Brown at 80% opacity, 16px corners, a permanent red or gold halo, an icon in a glowing circle and a glowing title.

### Inputs / Fields
Quiet dark fields that light up in red.
- **Style:** Back-Alley Brown (the menu search uses Doorway Brown), 6px corners, a 1px border and 10px by 16px of padding, under an uppercase Smoke label. The menu search has the label "Cerca piatti" and a 40px clear button that appears only when it has text. Clearing applies at once and returns focus to the field.
- **Focus:** red border with a 2px red ring at 40% opacity.
- **Disabled:** 60% opacity.
- **Error:** a blank name gets a red ring and a message under the field. A failed send shows a red tinted box above the cart's send button, which clears on the next attempt.
- **Choice rows:** the cutlery options are bordered rows that turn red when selected, or gold on the admin side.
- **Gap to the intended feel:** fields change colour but do not move.

### Switches
A 56px by 32px pill with a white 24px knob that slides in 300ms. When on, the track fills with jade, gold or red and glows. It has no hover or press response yet.

### Navigation
A sticky, translucent bar under the site name. Links are uppercase Smoke labels that turn Rice Paper on hover. The active link is red with a neon glow. The round cart button grows to 110% on hover, and it wiggles while its gold count bounces when a dish is added.

### Dialogs and Cart
Dialogs scale in from 90% over 300ms. The cart slides in from the right over 300ms. The cart holds the whole checkout: the dishes with their quantity and remove buttons, the name and cutlery fields, the total and one send button. Its quantity, remove and close buttons are 44px. Escape closes the top dialog or the cart, Tab stays inside it, and focus returns to the control that opened it. After an order is sent, a confirmation dialog stays until it is dismissed. It lists the dishes and total, says that the organiser must be paid before the order joins the group, and offers "I Miei Ordini" and "Chiudi". Its icon scales in.

### Dish Card
The most animated component, and the closest to the intended feel.
- **Structure:** a square photo above the dish name, a gold price and an outlined red add button, with a faint brush character in the corner. Below 640px it is a compact row: a 104px square photo at the left, and the name, gold price and add controls at the right.
- **Hover:** the card rises 2px, gains a red border and halo, its name turns red and the photo zooms to 105% over 500ms.
- **Adding:** every tap adds one dish; the button is never locked. Once a dish is in the cart, a 40px minus button appears to the left of the add button, which keeps its place. The add button then shows the count, which bounces, with a short jade "+1" rising above it. Taking one out shows a red "−1" falling instead. Screen readers hear the new count. On the narrowest phones (up to 360px) these controls drop under the price.

### Ravioli Snow
The signature element. Small dumplings, 22-32px wide, fall over the menu page with a gentle sway and tilt.
- **Amount:** about 25 fall at once from 640px, and 12 on phones.
- **Landing:** some land on the top edge of a dish card, squash, wobble and rest for 3-8 seconds. Then they tip off and fall again. Hovering or pressing a card shakes them loose.
- **Layering:** they fall behind the cards and text, and rest in front of the cards. They stay below the header, the cart and dialogs. Text that must read over the snow, such as the no-results and closed-ordering messages, sits on a Back-Alley Brown panel.
- **Control:** a 48px round button turns them on or off and remembers the choice. It has a gold focus ring. The admin can switch the feature off for everyone, and it does not run when the visitor asks for reduced motion.

### Motion
Most changes take 200-300ms with a standard ease. Lists rise 20px into place over 500ms, and the site name flickers once like a sign warming up. Bounce is kept for a few moments: the count on a dish card, the cart badge, an order copied and the admin shortcut appearing. Reduced motion stops the Ravioli Snow and the entrance, flicker, wiggle and bounce animations of the page; hover and press movements and the loading spinners still run.

### Named Rules
**The Passing Ravioli Rule.** Ravioli Snow is decoration. It never blocks a click, never covers the header, cart or dialogs, and can always be turned off.

## Do's and Don'ts

### Do:
- **Do** keep the page dark (#0d0709) with neon red (#ff2d55) as the main accent, supported by gold (#ffb627) and jade (#2ff5b0).
- **Do** keep the Ravioli Snow, with its on/off button and its respect for reduced motion.
- **Do** use the accent tint recipe (10-15% fill, 40-60% border, full-colour text) for alerts and statuses, and check that the text stays readable.
- **Do** show dish prices and order totals in gold.
- **Do** make controls respond to touch. Today they grow to 102-110% on hover and shrink to 95% on press.
- **Do** aim new controls at the tactile and playful feel: bouncy, chunky and responsive, with small surprises.
- **Do** keep animation short on the ordering path, so it never delays a submitted order.

### Don't:
- **Don't** raise surfaces with dark drop shadows. Use a coloured halo or a lighter surface.
- **Don't** let gold or jade replace neon red as the main accent.
- **Don't** let decoration block clicks, or cover the header, cart or dialogs.
- **Don't** treat the 唐人街 brush lettering or the Anton titles as fixed. They may change in a redesign.
