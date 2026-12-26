# AGENTS.md

## Cursor Cloud specific instructions

Gwenzhir Basement is a monorepo. The only runnable project today is the
`packages/basement-ui` design system; `apps/basement-projects` is a README-only
placeholder with no code yet.

### Basement UI (`packages/basement-ui`)

A zero-build-step, static CSS design system with a live reference page
(`index.html`) that links `src/` CSS modules, `reference/` chrome, and the
vendored Solar icon CSS. Node dependencies are only needed for the palette
audit script and icon regeneration.

- Run dev server: `npm run dev` (serves the reference page at
  http://localhost:5173 via `npx serve --single`, so paths like `/avatar`
  and `/icons` load the same page). This is the primary "app".
- Lint/check: `npm run audit:colors` (WCAG/APCA/OKLCH palette audit). Running it
  rewrites `scripts/palette-audit-report.md` with the current date — that
  regeneration is an expected side effect, not a source change to commit.
- Auto-fix palette foregrounds: `npm run audit:colors:fix`.
- Automated checks: `npx playwright install chromium` once, then `npm run check`
  (or `npm test`). CSS parse, Pages-style and dev-style page loads, and Chromium
  behavior assertions.

Notes:

- Commands must be run from `packages/basement-ui` (scripts and `serve` resolve
  paths relative to that directory).
- The reference page pulls the Pretendard font from a CDN; other assets (CSS,
  Solar icons) are local, so the page renders fine offline aside from the
  webfont.
