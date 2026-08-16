# Adial — "A Day In A Life"

## 1. Overview

**What it is:** An all-in-one daily life web app that combines a planner, grocery list, financial tracker, and notes/journal — so users don't have to juggle four separate apps for their daily needs.

**Platform:** Web app (browser-first)
**Design style:** Minimal and clean, with a light/dark mode toggle

## 2. Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | Next.js (React) + Tailwind CSS | Fast to build, huge ecosystem, works great with AI coding tools |
| Backend / DB | Supabase (Postgres) | Free tier covers auth + database, no server to manage |
| Auth | Supabase Auth | Email/password or Google login, built in, free |
| Hosting | Vercel | Free tier, deploys directly from the Next.js repo |

Cost target: $0 to start, on free tiers across the board.

## 3. Core Modules (MVP — build all 4 together)

### 3.1 Daily Planner (Tasks + Calendar)
- Create/edit/delete tasks with due date & time
- Recurring tasks
- Calendar view (day/week/month)
- Mark complete
- Reminders/notifications

### 3.2 Grocery / Buy List
- Multiple lists (e.g. groceries, hardware store)
- Add/check off/delete items
- Item categories (produce, dairy, household, etc.)
- Save a list as a reusable template

### 3.3 Financial Tracker & Bills
- Manual expense/income logging (amount, category, date) — v1 scope, no bank-linking
- Bills with due dates, recurring option, paid/unpaid status
- Monthly summary (spent vs. income, by category)

### 3.4 Notes / Journal
- Quick notes with title + body
- Daily journal entries
- Tags and search

## 4. The Glue (what makes it feel like one app)
- **Today dashboard**: single home view showing today's tasks, bills due soon, active grocery list, and a journal prompt
- **Global search** across tasks, notes, journal, and bills
- **One shared notification/reminder system** instead of separate reminder logic per module

## 5. Database Schema (Supabase / Postgres)

```
USERS (from Supabase Auth)
  id, email, created_at

TASKS
  id, user_id (FK), title, due_date, due_time, recurring, completed

EVENTS
  id, user_id (FK), title, start_time, end_time, location

GROCERY_LISTS
  id, user_id (FK), name

GROCERY_ITEMS
  id, list_id (FK -> grocery_lists), name, quantity, category, checked

TRANSACTIONS
  id, user_id (FK), amount, type (income/expense), category, date

BILLS
  id, user_id (FK), name, amount, due_date, recurring, paid

NOTES
  id, user_id (FK), title, body, updated_at

JOURNAL_ENTRIES
  id, user_id (FK), entry_date, body
```

Relationships: every table hangs off `users.id` (one user → many rows), except `grocery_items`, which hangs off `grocery_lists.id`.

## 6. Build Order

**Phase 0 — Foundation**
Auth (Supabase), app shell/navigation, empty dashboard skeleton, light/dark toggle.

**Phase 1 — Core modules**
Build CRUD for all four modules: Planner, Grocery, Finance, Notes. Each module works standalone at this point.

**Phase 2 — The glue**
Wire the Today dashboard to pull live data from all four modules. Add global search. Add the shared notification system.

**Phase 3 — Later / v2**
Budgeting charts, recurring bill automation, shared/family lists, multi-device polish, smart suggestions (auto-categorize expenses, "you usually buy milk" nudges).

## 7. Open Decisions / Not Yet Specified
- Notification delivery method (browser push, email, in-app only)
- Exact calendar library/approach
- Whether grocery items support price estimates in v1 or later

## 8. opencode Setup — Skills & Plugins to Install

Run these once the project is scaffolded:

```
# Vercel's official React/Next.js performance rules
npx skills add vercel-labs/agent-skills --skill vercel-react-best-practices -a opencode

# Anthropic's official frontend design skill
npx skills add anthropics/skills --skill frontend-design -a opencode
```

For Superpowers (workflow methodology — planning, TDD, code review), tell opencode directly in a session:
```
Fetch and follow instructions from https://raw.githubusercontent.com/obra/superpowers/refs/heads/main/.opencode/INSTALL.md
```
Restart opencode after this so the plugin loads.

Verify: `npx skills list` should show the two skills registered for opencode; asking opencode "Tell me about your superpowers" should confirm the plugin is active.
