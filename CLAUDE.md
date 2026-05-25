# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev        # Start dev server (Turbopack)
pnpm build      # Production build
pnpm start      # Run production server
pnpm lint       # ESLint
```

## Architecture

Single-page Next.js 15 app — Italian municipal trash collection calendar. No backend, no API, no database.

**Data flow:** Static schedule in `src/lib/calendarData.ts` (`"YYYY-MM-DD" → string[]`) → utility functions in `src/lib/utils.ts` → single client component `src/app/page.tsx`.

**Rendering:** Entire app is one `"use client"` component (`WasteScheduleApp`). Two views controlled by `step` state: `HOME` (tomorrow + week overview) and `CALENDAR` (interactive date picker).

**UI stack:** shadcn/ui (New York style) + Tailwind CSS dark theme. Shadcn components live in `src/components/ui/`. Add new shadcn components via `pnpm dlx shadcn@latest add <component>`.

**Locale:** Italian throughout — `date-fns` uses `it` locale, UI strings are Italian ("Raccolta Differenziata").

**Waste type → visual mapping** is defined inline in `page.tsx` (`colorMatch` array): maps category name → Tailwind color class + Lucide icon.

## Path Alias

`@/*` → `./src/*` (configured in `tsconfig.json`)
