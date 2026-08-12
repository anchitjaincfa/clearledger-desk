# ClearLedger Desk

> **This is an illustrative demo built on synthetic data. It is not connected to any real accounting system, does not use AI/LLM generation, and does not constitute tax, accounting, payroll, or legal advice. Nothing here is a reasonable-compensation determination or a filing calculation. All findings are generated from deterministic rules applied to fabricated transactions for one fictional company.**

ClearLedger Desk is an offline-first product concept for a solo professional-services S-corp. Dana Kim and Kim Strategy Group are fictional; any resemblance to a real business is coincidental.

## What it demonstrates

- An honest synthetic-data loader with no bank, QuickBooks, Xero, or Plaid connection.
- Deterministic merchant categorization with confidence shown in the ledger.
- Six rule-based finding families: possible duplicates, category spend spikes, owner-pay timing patterns, uncategorized outflows, reserve-transfer timing gaps, and round-dollar transaction prompts.
- A dashboard that ranks three next steps by `impact × urgency × confidence`.
- Inline rule provenance: thresholds, actual values, source transaction IDs, and safe next-step language.
- Local-only completion, dismissal, assumption edits, reset behavior, and a visible demo change log.

## Architecture

The app is a Vite + React + TypeScript single-page app with no backend, database, analytics, remote fonts, API keys, or runtime network calls. The seed ledger is bundled in `src/data/seed.ts`; pure functions in `src/engine` calculate all findings and illustrative totals. Local browser state is versioned and validated under `clearledger_desk_v1`, with an in-memory fallback when browser storage is unavailable.

All amounts are integer cents. Dates are fixed to the fictional Aug 2025–Jul 2026 snapshot. The tax set-aside is a flat editable demo assumption, not a tax liability calculation. Owner-pay output describes timing patterns only; it is not a reasonable-compensation determination.

## Run it

```bash
npm ci
npm run dev
```

Quality gates:

```bash
npm run typecheck
npm run lint
npm test
npm run verify:no-network
npm run build
```

## Deployment

This repository is intended to remain private. Vercel can import it directly with the Vite preset, `npm ci` as the install command, `npm run build` as the build command, and `dist` as the output directory. No environment variables are required. `vercel.json` adds a client-side SPA fallback, noindex headers, and a restrictive CSP with `connect-src 'none'`.

## Known limitations

This is a single-company demo with no login, real integrations, file uploads, payroll, e-filing, billing, notifications, or professional accounting workflow. Local changes live only in the current browser profile and are not shared with another viewer. The rule engine is intentionally transparent and illustrative; it should not be pointed at real financial data without a separate security, privacy, legal, and accounting review.
