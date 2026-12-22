# Graph Report - chinatown  (2026-12-22)

## Corpus Check
- 73 files · ~1,391,886 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: .log 17, (none) 3, .out 1)

## Summary
- 689 nodes · 1060 edges · 30 communities (25 shown, 5 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7822a3af`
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
- (customer)/page.tsx
- 🎯 Key Animation Features
- Chinese Takeaway Ordering Website
- Animation Testing Guide
- Deployment Guide
- Admin Registration Control Feature
- compilerOptions
- devDependencies
- .prettierrc.json
- CartContext.tsx
- Agent skills
- Issue tracker: Local Markdown
- Domain Docs
- Chinatown
- next.config.js
- triage-labels.md
- generate.mjs
- Product
- Card.tsx

## God Nodes (most connected - your core abstractions)
1. `react` - 34 edges
2. `RavioliSnow()` - 28 edges
3. `Button` - 24 edges
4. `lucide-react` - 19 edges
5. `db` - 18 edges
6. `Deployment Guide` - 18 edges
7. `next` - 16 edges
8. `compilerOptions` - 16 edges
9. `Project Summary: Chinese Takeaway Ordering Website` - 15 edges
10. `Input` - 14 edges

## Surprising Connections (you probably didn't know these)
- `Technical Details` --references--> `UserProfile`  [INFERRED]
  CHANGELOG.md → types/index.ts
- `1. Database Schema (`lib/instant.ts`)` --references--> `SystemSettings`  [INFERRED]
  docs/ADMIN_REGISTRATION_FEATURE.md → lib/instant.ts
- `1. Schema Database (`lib/instant.ts`)` --references--> `SystemSettings`  [INFERRED]
  docs/ADMIN_REGISTRATION_FEATURE_IT.md → lib/instant.ts
- `HomePage()` --calls--> `RavioliSnow()`  [EXTRACTED]
  app/(customer)/page.tsx → components/RavioliSnow.tsx
- `OrderCardProps` --references--> `Order`  [EXTRACTED]
  components/AdminOrderList.tsx → types/index.ts

## Import Cycles
- None detected.

## Communities (30 total, 5 thin omitted)

### Community 0 - "react"
Cohesion: 0.07
Nodes (67): AdminDashboardPage(), AdminLayout(), AdminLoginPage(), AdminProfileSetupPage(), AdminSetupPage(), CustomerLayout(), CustomerLayoutContent(), accentMap (+59 more)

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
Cohesion: 0.05
Nodes (42): [1.0.0] - 2025-11-24, [1.1.0] - 2025-11-25, [1.2.0] - 2025-11-25, [1.3.0] - 2025-11-28, [1.3.1] - 2025-11-28, [1.4.0] - 2025-12-03, [1.5.0] - 2025-12-05, [1.6.0] - 2026-01-22 (+34 more)

### Community 7 - "package.json"
Cohesion: 0.05
Nodes (37): compat, __dirname, eslintConfig, __filename, dependencies, @instantdb/react, lucide-react, next (+29 more)

### Community 8 - "🚀 Get Up and Running in 5 Minutes"
Cohesion: 0.08
Nodes (22): As a Customer, As an Admin, Can't log in to admin, Change Colors, Customize the Menu, Delete the Setup Page (Security), 🚀 Get Up and Running in 5 Minutes, 📞 Need Help? (+14 more)

### Community 9 - "(customer)/page.tsx"
Cohesion: 0.15
Nodes (15): HomePage(), DishCard(), MenuGrid(), RavioliToggle(), RavioliToggleProps, SearchBar(), SearchBarProps, getAllCategories() (+7 more)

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

### Community 18 - "CartContext.tsx"
Cohesion: 0.17
Nodes (13): body, brush, display, metadata, RootLayout(), categoryGlyph, DishCardProps, CartContext (+5 more)

### Community 19 - "Agent skills"
Cohesion: 0.29
Nodes (6): Agent instructions, Agent skills, Domain docs, graphify, Issue tracker, Triage labels

### Community 20 - "Issue tracker: Local Markdown"
Cohesion: 0.33
Nodes (5): Conventions, Issue tracker: Local Markdown, Wayfinding operations, When a skill says "fetch the relevant ticket", When a skill says "publish to the issue tracker"

### Community 21 - "Domain Docs"
Cohesion: 0.40
Nodes (4): Before exploring, read these, Domain Docs, Flag ADR conflicts, Use the glossary's vocabulary

### Community 25 - "generate.mjs"
Cohesion: 0.08
Nodes (22): buildPrompt(), EXAMPLE, FINAL, isValidSquarePng(), LOGS, main(), worker(), OLD (+14 more)

### Community 28 - "Product"
Cohesion: 0.18
Nodes (10): Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Positioning, Product, Product Principles (+2 more)

### Community 29 - "Card.tsx"
Cohesion: 0.40
Nodes (4): Card(), CardProps, Glow, glowStyles

## Knowledge Gaps
- **393 isolated node(s):** `semi`, `trailingComma`, `singleQuote`, `printWidth`, `tabWidth` (+388 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 419 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `RavioliSnow.tsx`, `package.json`, `(customer)/page.tsx`, `CartContext.tsx`, `Card.tsx`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **What connects `semi`, `trailingComma`, `singleQuote` to the rest of the system?**
  _393 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.07195017182130584 - nodes in this community are weakly interconnected._
- **Why does `UserProfile` connect `react` to `Changelog`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Should `Project Summary: Chinese Takeaway Ordering Website` be split into smaller, more focused modules?**
  _Cohesion score 0.04878048780487805 - nodes in this community are weakly interconnected._
- **Why does `Technical Details` connect `Changelog` to `react`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `RavioliSnow.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08182349503214495 - nodes in this community are weakly interconnected._