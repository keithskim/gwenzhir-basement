# Gwenzhir Basement

Shared design foundation for Gwenzhir projects. The only package is **Basement UI**: a CSS-first design system of tokens, typography, reusable CSS components, layout patterns, and optional vanilla JavaScript helpers, with a live reference page.

**Reference:** [Basement UI](https://keithskim.github.io/gwenzhir-basement/packages/basement-ui/)

Basement UI is a simplified UI for practical apps. Shared tokens and components compose into layout patterns. The work is project-agnostic, for use across @gwenzhir projects.

## Intent

Basement UI gives Gwenzhir apps and internal tools one look and one set of UI primitives. Importing the library sets the page background, foreground, and default type. The default look is grayscale and sans-serif. Accent is black in light mode and white in dark mode. Affirm, warn, destructive, graph hues, serif, and mono are opt-in on the element that needs them.

The library has no build step. Apps link CSS and optional scripts from this repository.

## Design approach

Basement UI is CSS-first. Color, type, measure, and layout live as custom properties in `src/tokens/tokens.css`. Base styles, typography, components, and patterns consume those tokens. There is no compile step: apps link the stylesheets, and optional vanilla scripts add behavior CSS cannot cover.

The default surface is grayscale and sans-serif (Inter over Pretendard, weight 500). Light mode is black on white; dark mode is white on black via `html.is-dark`. Accent follows the theme foreground. Affirm, warn, destructive, graph hues, serif, and mono stay opt-in on the element that needs them. Importing the library is enough to stay on that default.

Components are classed HTML. Patterns such as App frame compose those components. The live reference page is the catalog: Foundation tokens, then the components and patterns built on them.

A few rules already in the library: translucent tokens fill areas that sit over tinted rows, chips, and hover states; opaque surfaces such as the page, panels, and tooltips occlude what is behind them. Keyboard focus rings are inset by default so overflow parents do not clip them; buttons, inputs, and toggles sit flush to the control. Sheets, toasts, spinners, and similar motion respect `prefers-reduced-motion`. Body text uses `word-break: keep-all` and `line-break: strict` for mixed Korean and Latin.

## What exists now

| Path | What it is |
|---|---|
| [`packages/basement-ui`](packages/basement-ui) | Tokens, base styles, typography, icon utilities, components, patterns, optional scripts, vendored fonts and Solar icons, and the live reference |

The live reference is `packages/basement-ui/index.html`. It covers foundation (colors, typography, measure, motion, layout, icons, graphics), controls, navigation, overlays, feedback, chat chrome, visualization, and patterns such as Page, Layout, App frame, Mockup, Edge fade, Float, and Keyboard. Component markup, subset exports, and script load order are in the [package README](packages/basement-ui/README.md).

This repository contains the design system. Product apps live elsewhere.

## When to build on this library

Build on Basement UI when a project needs the shared Gwenzhir look, or UI that already exists on the reference page: tokens, type, the page column grid, controls, navigation, overlays, tables, chat and activity chrome, or the app frame.

Use the existing tokens and components. Keep routing, authentication, data fetching, and product behavior in the app. Chat, activity, and similar surfaces are presentation chrome; the app owns delivery. Dialog popup preferences, filter remove and clear, and suggestion copy are for the app to persist or wire.

Stay on the default grayscale look. Importing the library is enough to stay on that default.

## When to request an expansion

Ask for Basement UI to be expanded when a project needs a shared, project-agnostic primitive that is missing: a new token, component, pattern, or helper that more than one Gwenzhir project would reuse, or a gap in chrome the library already models.

Open an [issue](https://github.com/keithskim/gwenzhir-basement/issues) on this repository. Product screens, one-off layouts, and application workflows stay in the consuming project.

## Out of scope

Basement UI covers shared presentation. The following stay outside the package:

- Product apps, routing, authentication, and data fetching
- Sending, delivery, and other application workflows
- App-specific screens and one-off layouts
- A JavaScript framework component kit; helpers are optional IIFE scripts on `window.Basement*`
- A separate palette or type system for a single product

## Quick start

```bash
cd packages/basement-ui
npm install
npm run dev
```

Open http://localhost:5173 for the token and component reference. `npm install` is for the palette audit scripts and the automated checks; the reference page itself is static HTML and CSS.

Run the checks locally from `packages/basement-ui`:

```bash
npx playwright install chromium
npm run check
```

They parse CSS, open every reference page under GitHub Pages style serving and under `npm run dev` style serving, including `/avatar` and `/icons` as real page URLs, and assert sidebar, panel, sheet, and keyboard behavior in Chromium. GitHub Actions runs the same checks on pull requests and on `main`.

## Use in an app

```html
<link rel="stylesheet" href="path/to/basement-ui/vendor/source-han/fonts.css">
<link rel="stylesheet" href="path/to/basement-ui/vendor/solar/solar.css">
<link rel="stylesheet" href="path/to/basement-ui/src/index.css">
```

Consume the files from this repository. Subset exports (`tokens`, `components`, `patterns`, `typography`, `fonts`, `icons`, `keyboard`) and optional scripts are documented in the [package README](packages/basement-ui/README.md). Load `theme.js` early in `<head>` when the app uses the theme helper.

Base type is Inter over Pretendard at weight 500; Serif is Source Han Serif (slightly smaller than Sans); Mono is Roboto Mono over Pretendard; Emoji is Noto Emoji. All load from `vendor/source-han/fonts.css`.

## License

ISC. Typefaces are SIL OFL 1.1 (Inter, Pretendard, Source Han Serif, Roboto Mono, Noto Emoji). Icons are [Solar](https://github.com/480-Design/Solar-Icon-Set) by 480 Design ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), vendored under `packages/basement-ui/vendor/solar/`.
