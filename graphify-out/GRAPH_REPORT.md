# Graph Report - chinatown  (2026-12-22)

## Corpus Check
- 85 files · ~324,218 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .example 1, .css 1)

## Summary
- 793 nodes · 1278 edges · 40 communities (31 shown, 9 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 11 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e2ed412e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- react
- Project Summary: Chinese Takeaway Ordering Website
- RavioliSnow.tsx
- Admin Features
- Funzionalità Admin
- Setup Instructions
- Changelog
- package.json
- 🚀 Get Up and Running in 5 Minutes
- use-dialog.ts
- 🎯 Key Animation Features
- Chinese Takeaway Ordering Website
- Animation Testing Guide
- Deployment Guide
- Admin Registration Control Feature
- compilerOptions
- devDependencies
- .prettierrc.json
- AdminOrderList.tsx
- Agent skills
- Issue tracker: Local Markdown
- Domain Docs
- Chinatown
- next.config.js
- triage-labels.md
- check-menu-images.mjs
- Product
- CartContext.tsx
- Components
- eslint.config.mjs
- scripts
- (customer)/page.tsx
- dependencies
- tailwind.config.ts
- Spec: delete an Order
- 02-browser-harness.md
- 03-colleague-delete.md
- 04-admin-delete.md

## God Nodes (most connected - your core abstractions)
1. `react` - 39 edges
2. `RavioliSnow()` - 28 edges
3. `Button` - 24 edges
4. `lucide-react` - 20 edges
5. `AdminOrderList()` - 18 edges
6. `db` - 18 edges
7. `next` - 18 edges
8. `Deployment Guide` - 18 edges
9. `compilerOptions` - 16 edges
10. `Project Summary: Chinese Takeaway Ordering Website` - 15 edges

## Surprising Connections (you probably didn't know these)
- `Technical Details` --references--> `UserProfile`  [INFERRED]
  CHANGELOG.md → types/index.ts
- `1. Database Schema (`lib/instant.ts`)` --references--> `SystemSettings`  [INFERRED]
  docs/ADMIN_REGISTRATION_FEATURE.md → lib/instant.ts
- `1. Schema Database (`lib/instant.ts`)` --references--> `SystemSettings`  [INFERRED]
  docs/ADMIN_REGISTRATION_FEATURE_IT.md → lib/instant.ts
- `01: Shared order logic, safe Remove and mark-as-paid` --references--> `AdminOrderList()`  [INFERRED]
  .scratch/delete-order/issues/01-shared-order-logic.md → components/AdminOrderList.tsx
- `01: Shared order logic, safe Remove and mark-as-paid` --references--> `ConfirmDialog()`  [INFERRED]
  .scratch/delete-order/issues/01-shared-order-logic.md → components/ConfirmDialog.tsx

## Import Cycles
- None detected.

## Communities (40 total, 9 thin omitted)

### Community 0 - "react"
Cohesion: 0.08
Nodes (57): AdminLayout(), AdminLoginPage(), AdminProfileSetupPage(), AdminSetupPage(), CustomerLayout(), CustomerLayoutContent(), accentMap, DishStatCard() (+49 more)

### Community 1 - "Project Summary: Chinese Takeaway Ordering Website"
Cohesion: 0.05
Nodes (40): 1. Install Dependencies (Required), 2. Set Up InstantDB (Required), 3. Start Development Server, 4. Create Admin Account, 5. (Optional) Delete Setup Page, 6. (Optional) Customize, Admin Components, ✅ Admin Features (100% Complete) (+32 more)

### Community 2 - "RavioliSnow.tsx"
Cohesion: 0.08
Nodes (57): cardFor(), CardRect, createSlot(), frontClip(), isEntryAnimating(), Layer, LayoutBox, Phase (+49 more)

### Community 3 - "Admin Features"
Cohesion: 0.06
Nodes (32): 1. Authentication System, 1. Menu Data Structure, 1. Menu Display, 1. Real-time Synchronization, 2. Order Data Structure, 2. Order Management Dashboard, 2. Responsive Design, 2. Search & Filter (+24 more)

### Community 4 - "Funzionalità Admin"
Cohesion: 0.06
Nodes (32): 1. Sincronizzazione in Tempo Reale, 1. Sistema di Autenticazione, 1. Struttura Dati Menu, 1. Visualizzazione Menu, 2. Dashboard Gestione Ordini, 2. Design Responsivo, 2. Ricerca e Filtro, 2. Struttura Dati Ordine (+24 more)

### Community 5 - "Setup Instructions"
Cohesion: 0.07
Nodes (29): 1. Install Dependencies, 2. Set Up InstantDB, 3. Run the Development Server, Admin Features, Admin Pages, Application Structure, Building for Production, Can't create admin account (+21 more)

### Community 6 - "Changelog"
Cohesion: 0.04
Nodes (48): [1.0.0] - 2025-11-24, [1.1.0] - 2025-11-25, [1.2.0] - 2025-11-25, [1.3.0] - 2025-11-28, [1.3.1] - 2025-11-28, [1.4.0] - 2025-12-03, [1.5.0] - 2025-12-05, [1.6.0] - 2026-01-22 (+40 more)

### Community 7 - "package.json"
Cohesion: 0.12
Nodes (15): name, private, version, autoprefixer, eslint, eslint-config-next, @instantdb/react, postcss (+7 more)

### Community 8 - "🚀 Get Up and Running in 5 Minutes"
Cohesion: 0.08
Nodes (22): As a Customer, As an Admin, Can't log in to admin, Change Colors, Customize the Menu, Delete the Setup Page (Security), 🚀 Get Up and Running in 5 Minutes, 📞 Need Help? (+14 more)

### Community 9 - "use-dialog.ts"
Cohesion: 0.18
Nodes (20): activeElement(), DIALOG_CLOSE_MS, DialogOptions, DialogState, Entry, focusablesIn(), inertTouched, isUsable() (+12 more)

### Community 10 - "🎯 Key Animation Features"
Cohesion: 0.08
Nodes (23): 1. **Add to Cart Button** (Most Important!), 2. **Cart Badge Animation**, 3. **Dish Cards**, 4. **Shopping Cart Sidebar**, 5. **Search and Filter**, 6. **Modals and Dialogs**, 7. **Admin Dashboard**, 8. **Admin Floating Button** (+15 more)

### Community 11 - "Chinese Takeaway Ordering Website"
Cohesion: 0.09
Nodes (22): Admin Features, Admin Flow, Change Color Scheme, Chinese Takeaway Ordering Website, 🤝 Contributing, Customer Features, Customer Flow, 🔧 Customization (+14 more)

### Community 12 - "Animation Testing Guide"
Cohesion: 0.10
Nodes (19): Admin Dashboard (`/admin/dashboard`), Admin Pages, Animation Testing Guide, Cart Sidebar, 🐛 Common Issues to Check, 📋 Complete Testing Checklist, Confirm Dialogs, Customer Pages (+11 more)

### Community 13 - "Deployment Guide"
Cohesion: 0.05
Nodes (36): Add Analytics, Backup Strategy, Build Fails, Cost Estimates, Custom Domain (Optional), Deploy, 🚀 Deploying Your Chinese Takeaway Website, Deployment Guide (+28 more)

### Community 14 - "Admin Registration Control Feature"
Cohesion: 0.08
Nodes (23): 1. Database Schema (`lib/instant.ts`), 2. Admin Dashboard (`app/admin/dashboard/page.tsx`), 3. Admin Setup Page (`app/admin/setup/page.tsx`), 4. Admin Layout (`app/admin/layout.tsx`), Admin Registration Control Feature, How It Works, 1. Schema Database (`lib/instant.ts`), 2. Dashboard Admin (`app/admin/dashboard/page.tsx`) (+15 more)

### Community 15 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 16 - "devDependencies"
Cohesion: 0.15
Nodes (13): devDependencies, autoprefixer, eslint, eslint-config-next, @eslint/eslintrc, postcss, prettier, prettier-plugin-tailwindcss (+5 more)

### Community 17 - ".prettierrc.json"
Cohesion: 0.17
Nodes (11): arrowParens, bracketSpacing, endOfLine, jsxSingleQuote, plugins, printWidth, semi, singleQuote (+3 more)

### Community 18 - "AdminOrderList.tsx"
Cohesion: 0.06
Nodes (59): AdminDashboardPage(), OrderHistoryPage(), AdminOrderList(), ConsolidatedOrderCard(), ConsolidatedOrderCardProps, deleteMessage(), DeleteTarget, FocusScope (+51 more)

### Community 19 - "Agent skills"
Cohesion: 0.29
Nodes (6): Agent instructions, Agent skills, Domain docs, graphify, Issue tracker, Triage labels

### Community 20 - "Issue tracker: Local Markdown"
Cohesion: 0.33
Nodes (5): Conventions, Issue tracker: Local Markdown, Wayfinding operations, When a skill says "fetch the relevant ticket", When a skill says "publish to the issue tracker"

### Community 21 - "Domain Docs"
Cohesion: 0.40
Nodes (4): Before exploring, read these, Domain Docs, Flag ADR conflicts, Use the glossary's vocabulary

### Community 25 - "check-menu-images.mjs"
Cohesion: 0.33
Nodes (3): ids, missing, source

### Community 28 - "Product"
Cohesion: 0.18
Nodes (10): Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Positioning, Product, Product Principles (+2 more)

### Community 29 - "CartContext.tsx"
Cohesion: 0.17
Nodes (12): body, brush, display, metadata, RootLayout(), CartContext, CartContextType, CartProvider() (+4 more)

### Community 30 - "Components"
Cohesion: 0.06
Nodes (30): Buttons, Cards / Containers, Chips, Colors, Components, Design System: Chinatown, Dialogs and Cart, Dish Card (+22 more)

### Community 31 - "eslint.config.mjs"
Cohesion: 0.25
Nodes (5): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc

### Community 32 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, dev, format, format:check, lint, lint:fix, start

### Community 33 - "(customer)/page.tsx"
Cohesion: 0.14
Nodes (18): HomePage(), categoryGlyph, DishCard(), DishCardProps, MenuGrid(), RavioliToggle(), RavioliToggleProps, SearchBar() (+10 more)

### Community 34 - "dependencies"
Cohesion: 0.29
Nodes (7): dependencies, @instantdb/react, lucide-react, next, react, react-dom, sonner

### Community 36 - "Spec: delete an Order"
Cohesion: 0.17
Nodes (11): Admin, Colleague, Everyone, Further Notes, Implementation Decisions, Out of Scope, Problem Statement, Solution (+3 more)

## Knowledge Gaps
- **441 isolated node(s):** `semi`, `trailingComma`, `singleQuote`, `printWidth`, `tabWidth` (+436 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 471 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `(customer)/page.tsx`, `RavioliSnow.tsx`, `package.json`, `use-dialog.ts`, `AdminOrderList.tsx`, `CartContext.tsx`?**
  _High betweenness centrality (0.103) - this node is a cross-community bridge._
- **What connects `semi`, `trailingComma`, `singleQuote` to the rest of the system?**
  _441 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.0762739370334307 - nodes in this community are weakly interconnected._
- **Why does `UserProfile` connect `react` to `Changelog`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `Project Summary: Chinese Takeaway Ordering Website` be split into smaller, more focused modules?**
  _Cohesion score 0.04878048780487805 - nodes in this community are weakly interconnected._
- **Why does `Technical Details` connect `Changelog` to `react`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `RavioliSnow.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08182349503214495 - nodes in this community are weakly interconnected._