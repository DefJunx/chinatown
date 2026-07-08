# Graph Report - chinatown  (2026-07-08)

## Corpus Check
- 59 files · ~257,560 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 593 nodes · 720 edges · 35 communities (29 shown, 6 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a0d73aed`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_Community 23|Community 23]]
- [[_COMMUNITY_Community 24|Community 24]]
- [[_COMMUNITY_Community 25|Community 25]]
- [[_COMMUNITY_Community 26|Community 26]]
- [[_COMMUNITY_Community 27|Community 27]]
- [[_COMMUNITY_Community 28|Community 28]]
- [[_COMMUNITY_Community 29|Community 29]]
- [[_COMMUNITY_Community 30|Community 30]]
- [[_COMMUNITY_Community 31|Community 31]]
- [[_COMMUNITY_Community 32|Community 32]]
- [[_COMMUNITY_Community 33|Community 33]]

## God Nodes (most connected - your core abstractions)
1. `db` - 18 edges
2. `Deployment Guide` - 18 edges
3. `compilerOptions` - 16 edges
4. `Project Summary: Chinese Takeaway Ordering Website` - 15 edges
5. `Setup Instructions` - 13 edges
6. `Button` - 12 edges
7. `Chinese Takeaway Ordering Website` - 12 edges
8. `Changelog` - 11 edges
9. `🎯 Key Animation Features` - 10 edges
10. `Project Files (30+ files created)` - 10 edges

## Surprising Connections (you probably didn't know these)
- `DishCardProps` --references--> `MenuItem`  [EXTRACTED]
  components/DishCard.tsx → types/index.ts
- `UserProfileContextType` --references--> `UserProfile`  [EXTRACTED]
  contexts/UserProfileContext.tsx → types/index.ts
- `DishCard()` --calls--> `useCart()`  [EXTRACTED]
  components/DishCard.tsx → contexts/CartContext.tsx
- `CustomerLayoutContent()` --calls--> `useUserProfile()`  [EXTRACTED]
  app/(customer)/layout.tsx → contexts/UserProfileContext.tsx
- `CartContextType` --references--> `MenuItem`  [EXTRACTED]
  contexts/CartContext.tsx → types/index.ts

## Communities (35 total, 6 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.05
Nodes (49): AdminFloatingButton(), AdminOrderList(), ConsolidatedOrderCardProps, OrderCardProps, ConfirmDialog(), ConfirmDialogProps, variantStyles, Footer() (+41 more)

### Community 1 - "Community 1"
Cohesion: 0.05
Nodes (43): 1. Install Dependencies (Required), 2. Set Up InstantDB (Required), 3. Start Development Server, 4. Create Admin Account, 5. (Optional) Delete Setup Page, 6. (Optional) Customize, Admin Components, ✅ Admin Features (100% Complete) (+35 more)

### Community 2 - "Community 2"
Cohesion: 0.05
Nodes (40): [1.0.0] - 2025-11-24, [1.1.0] - 2025-11-25, [1.2.0] - 2025-11-25, [1.3.0] - 2025-11-28, [1.3.1] - 2025-11-28, [1.4.0] - 2025-12-03, [1.5.0] - 2025-12-05, [1.6.0] - 2026-01-22 (+32 more)

### Community 3 - "Community 3"
Cohesion: 0.05
Nodes (36): 1. Authentication System, 1. Menu Data Structure, 1. Menu Display, 1. Real-time Synchronization, 2. Order Data Structure, 2. Order Management Dashboard, 2. Responsive Design, 2. Search & Filter (+28 more)

### Community 4 - "Community 4"
Cohesion: 0.05
Nodes (36): 1. Sincronizzazione in Tempo Reale, 1. Sistema di Autenticazione, 1. Struttura Dati Menu, 1. Visualizzazione Menu, 2. Dashboard Gestione Ordini, 2. Design Responsivo, 2. Ricerca e Filtro, 2. Struttura Dati Ordine (+28 more)

### Community 5 - "Community 5"
Cohesion: 0.06
Nodes (35): 1. Install Dependencies, 2. Set Up InstantDB, 3. Run the Development Server, Admin Features, Admin Pages, Application Structure, Building for Production, Can't create admin account (+27 more)

### Community 6 - "Community 6"
Cohesion: 0.06
Nodes (31): dependencies, @instantdb/react, lucide-react, next, react, react-dom, sonner, devDependencies (+23 more)

### Community 7 - "Community 7"
Cohesion: 0.06
Nodes (30): Admin Features, Admin Flow, Change Color Scheme, Chinese Takeaway Ordering Website, code:bash (npm install), code:bash (NEXT_PUBLIC_INSTANT_APP_ID=your_instant_app_id_here), code:bash (npm run dev), code:block4 (china-menu/) (+22 more)

### Community 8 - "Community 8"
Cohesion: 0.07
Nodes (29): As a Customer, As an Admin, Can't log in to admin, Change Colors, code:bash (npm install), code:bash (NEXT_PUBLIC_INSTANT_APP_ID=paste_your_app_id_here), code:bash (npm run dev), code:bash (# On Windows) (+21 more)

### Community 9 - "Community 9"
Cohesion: 0.10
Nodes (19): body, brush, display, metadata, categoryGlyph, DishCard(), DishCardProps, MenuGrid() (+11 more)

### Community 10 - "Community 10"
Cohesion: 0.07
Nodes (26): 1. **Add to Cart Button** (Most Important!), 2. **Cart Badge Animation**, 3. **Dish Cards**, 4. **Shopping Cart Sidebar**, 5. **Search and Filter**, 6. **Modals and Dialogs**, 7. **Admin Dashboard**, 8. **Admin Floating Button** (+18 more)

### Community 11 - "Community 11"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 12 - "Community 12"
Cohesion: 0.10
Nodes (19): Admin Dashboard (`/admin/dashboard`), Admin Pages, Animation Testing Guide, Cart Sidebar, 🐛 Common Issues to Check, 📋 Complete Testing Checklist, Confirm Dialogs, Customer Pages (+11 more)

### Community 13 - "Community 13"
Cohesion: 0.15
Nodes (12): Backup Strategy, code:bash (NEXT_PUBLIC_INSTANT_APP_ID=your_instant_app_id), 🚀 Deploying Your Chinese Takeaway Website, Deployment Guide, Environment Variables, For High Traffic:, Post-Deployment Steps, Pre-Deployment Checklist (+4 more)

### Community 14 - "Community 14"
Cohesion: 0.17
Nodes (11): 1. Database Schema (`lib/instant.ts`), 2. Admin Dashboard (`app/admin/dashboard/page.tsx`), 3. Admin Setup Page (`app/admin/setup/page.tsx`), 4. Admin Layout (`app/admin/layout.tsx`), Admin Registration Control Feature, How It Works, Overview, Security Benefits (+3 more)

### Community 15 - "Community 15"
Cohesion: 0.17
Nodes (11): 1. Schema Database (`lib/instant.ts`), 2. Dashboard Admin (`app/admin/dashboard/page.tsx`), 3. Pagina Setup Admin (`app/admin/setup/page.tsx`), 4. Layout Admin (`app/admin/layout.tsx`), Caratteristiche UI, Come Funziona, Cosa è Stato Modificato, Funzionalità di Controllo Registrazione Admin (+3 more)

### Community 16 - "Community 16"
Cohesion: 0.17
Nodes (11): arrowParens, bracketSpacing, endOfLine, jsxSingleQuote, plugins, printWidth, semi, singleQuote (+3 more)

### Community 17 - "Community 17"
Cohesion: 0.20
Nodes (10): code:bash (npm install -g pm2), code:bash (git clone your-repo-url), code:bash (echo "NEXT_PUBLIC_INSTANT_APP_ID=your_app_id" > .env.local), code:bash (npm run build), code:bash (pm2 start npm --name "china-menu" -- start), code:nginx (server {), code:bash (sudo apt install certbot python3-certbot-nginx), Option 3: Self-Hosted (VPS/Cloud) (+2 more)

### Community 18 - "Community 18"
Cohesion: 0.29
Nodes (7): code:dockerfile (FROM node:18-alpine AS base), code:yaml (version: "3.8"), code:bash (docker-compose up -d), Deploy, docker-compose.yml, Dockerfile, Option 4: Docker

### Community 19 - "Community 19"
Cohesion: 0.40
Nodes (4): compat, __dirname, eslintConfig, __filename

### Community 20 - "Community 20"
Cohesion: 0.40
Nodes (4): Card(), CardProps, Glow, glowStyles

### Community 21 - "Community 21"
Cohesion: 0.40
Nodes (5): Add Analytics, code:javascript (module.exports = {), code:typescript (import { Analytics } from '@vercel/analytics/react';), Enable Image Optimization, Performance Optimization (Optional)

### Community 22 - "Community 22"
Cohesion: 0.50
Nodes (4): Build Fails, Environment Variables Not Working, Real-time Updates Not Working, Troubleshooting

### Community 23 - "Community 23"
Cohesion: 0.50
Nodes (4): code:bash (git init), Custom Domain (Optional), Option 1: Vercel (Recommended - Easiest), Steps:

### Community 24 - "Community 24"
Cohesion: 0.50
Nodes (4): code:bash (# View PM2 logs), Monitoring, Self-Hosted, Vercel

### Community 25 - "Community 25"
Cohesion: 0.50
Nodes (3): ids, missing, source

### Community 28 - "Community 28"
Cohesion: 0.67
Nodes (3): Cost Estimates, Free Tier (Suitable for Small Restaurant), Paid Tier (High Volume)

### Community 29 - "Community 29"
Cohesion: 0.67
Nodes (3): code:bash (# Install Netlify CLI), Option 2: Netlify, Steps:

## Knowledge Gaps
- **350 isolated node(s):** `name`, `version`, `private`, `dev`, `build` (+345 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `db` connect `Community 0` to `Community 9`?**
  _High betweenness centrality (0.011) - this node is a cross-community bridge._
- **Why does `Deployment Guide` connect `Community 13` to `Community 17`, `Community 18`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 28`, `Community 29`?**
  _High betweenness centrality (0.007) - this node is a cross-community bridge._
- **What connects `name`, `version`, `private` to the rest of the system?**
  _350 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.05368289637952559 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.045454545454545456 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.04878048780487805 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.05405405405405406 - nodes in this community are weakly interconnected._