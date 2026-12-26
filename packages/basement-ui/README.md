# Basement UI

CSS-first design system for Gwenzhir projects: tokens, typography, components, layout patterns, and optional vanilla JavaScript helpers. When to build on this package, and when to request an expansion, is in the [repository README](../../README.md).

## Contents

- `src/tokens/` — Design tokens (colors, typography, measure, motion, layout)
- `src/base/` — Reset, base element styles, and the hairline divider
- `src/typography/` — Heading, body, caption, mono, serif, emoji, link, and tabular-numeral styles
- `src/icons/` — Icon size utilities for Solar Linear and Bold
- `src/components/` — Reusable UI component styles and optional JS helpers
- `src/patterns/` — Composition patterns (Page, Layout, App frame, Edge fade) built on tokens and components
- `src/index.css` — Full library entry (imports all of the above)
- `reference/` — Reference page chrome (sidebar, demos, dev toggles); not part of the published package
- `index.html` — Live token and component reference
- `vendor/source-han/` — Typeface loading CSS: Inter, Pretendard, Source Han Serif, Roboto Mono, Noto Emoji (OFL)
- `vendor/solar/` — Solar Icons (Linear and Bold, CC BY 4.0)

## Usage

### Reference page

Open `index.html` in a browser, or run a local server:

```bash
npm install
npm run dev
```

Then visit http://localhost:5173

### Checks

GitHub Actions runs these on every pull request and on pushes to `main`. They use development-only tools and do not add a build step to the library.

```bash
npm install
npx playwright install chromium
npm run check
```

`npm run check` runs three checks:

- `npm run check:css` parses every CSS file in the repository and fails on syntax errors such as a stray or missing brace.
- `npm run check:pages` serves the repository the way GitHub Pages does, from the repo root under `/gwenzhir-basement/`, including the root `404.html`. It opens every reference page directly, including section pages such as `/navigation` and component pages such as `/avatar` and `/icons`, as real page URLs, and fails on missing files, failed requests, script errors, or a page that does not show its section. The Avatar page must show its samples, and the Icons page must show its gallery. The Avatar failed-image sample is allowed to 404, because that sample falls back to initials. It then repeats the same page loads with `npm run dev` style serving at the domain root.
- `npm run check:behavior` uses Chromium to assert the reference sidebar’s two levels, hide and show, two sidebar levels with the footer staying put, Panel docked and drawer modes, sheets opening and closing, and keyboard focus moving through controls.

`npm test` runs the same checks.

### Import into an app

Link fonts, then the full library:

```html
<link rel="stylesheet" href="path/to/basement-ui/vendor/source-han/fonts.css">
<link rel="stylesheet" href="path/to/basement-ui/vendor/solar/solar.css">
<link rel="stylesheet" href="path/to/basement-ui/src/index.css">
```

Or import subsets via package exports:

```html
<link rel="stylesheet" href="path/to/basement-ui/src/tokens/tokens.css">
<link rel="stylesheet" href="path/to/basement-ui/src/base/base.css">
<link rel="stylesheet" href="path/to/basement-ui/src/patterns/index.css">
<link rel="stylesheet" href="path/to/basement-ui/src/components/index.css">
```

### Scripts

Optional IIFE helpers expose `window.Basement*` APIs. Load order matters for float consumers:

```html
<script src="path/to/basement-ui/src/components/theme.js"></script> <!-- early in <head> to avoid FOUC -->
…
<script src="path/to/basement-ui/src/components/keyboard.js" defer></script>
<script src="path/to/basement-ui/src/components/box-resize.js" defer></script>
<script src="path/to/basement-ui/src/components/edge-fade.js" defer></script>
<script src="path/to/basement-ui/src/components/composer.js" defer></script>
<script src="path/to/basement-ui/src/components/messages.js" defer></script>
<script src="path/to/basement-ui/src/components/panel.js" defer></script>
<script src="path/to/basement-ui/src/components/sidebar-levels.js" defer></script>
<script src="path/to/basement-ui/src/components/dialog.js" defer></script>
<script src="path/to/basement-ui/src/components/sheet.js" defer></script>
<script src="path/to/basement-ui/src/components/toast.js" defer></script>
<script src="path/to/basement-ui/src/components/float.js" defer></script>
<script src="path/to/basement-ui/src/components/dropdown.js" defer></script>
<script src="path/to/basement-ui/src/components/slider.js" defer></script>
<script src="path/to/basement-ui/src/components/datetime.js" defer></script>
<script src="path/to/basement-ui/src/components/tooltip.js" defer></script>
<script src="path/to/basement-ui/src/components/tabs-collapse.js" defer></script>
<script src="path/to/basement-ui/src/patterns/app-frame.js" defer></script>
<script src="path/to/basement-ui/src/patterns/workspace.js" defer></script>
<script src="path/to/basement-ui/src/components/timeline-axis.js" defer></script>
<script src="path/to/basement-ui/src/components/graph-density.js" defer></script>
<script src="path/to/basement-ui/src/components/avatar.js" defer></script>
```

| Script | API | Role |
|---|---|---|
| `theme.js` | `BasementTheme` | Mirrors `prefers-color-scheme` onto `html.is-dark`; wires `[data-theme-toggle]` and persists the choice |
| `keyboard.js` | `BasementKeyboard` | Return activates checkboxes, radios, and switches; pins the table wrap focus ring to the scrollport (other Tab rings ship in the CSS bundle). `refresh(root)` wires wraps that appear later. |
| `box-resize.js` | `BasementBox` | Drag handle for `.box--resizable` |
| `edge-fade.js` | `BasementEdgeFade` | Scroll-aware edge masks for tables/graphs/nav (skips Tabs; load before Panel). `init(root)`, `refresh(el)`, `destroy(el)`. Child changes refresh the mask. |
| `composer.js` | `BasementComposer` | Grows the chat composer field with its text where `field-sizing` is unsupported |
| `messages.js` | `BasementMessages` | Opt-in follow-latest on `.chat-log[data-follow-latest]`; keeps `--keyboard-inset` from the visual viewport |
| `panel.js` | `BasementPanel` | Left/right panels: resize, and one hide/show that works docked or as a drawer; one drawer open at a time per host; late mounts; closed drawers and blurred overlay UI are skipped in the tab order |
| `sidebar-levels.js` | `BasementSidebarLevels` | A full list and its child lists in one column; `data-sidebar-drill` opens one and `data-sidebar-back` returns; `show(root, id)` and `show(root, 'root')` do the same from code |
| `dialog.js` | `BasementDialog` | Centered modal; blurry overlay by default; plain panel option leaves the page clear and clickable; Guide type with Tabs, a rich body, and Close on the heading; Popup type for a one-time notice with close and Don’t show again; `data-overlay-dismiss` is `both` (default), `escape`, `backdrop`, or `none`; `data-dialog-static` keeps a sample from closing; inside `.overlay-root` the host covers that box; overlay UI is not focusable; a host inserted after load is wired automatically; `close()` releases only the inert this dialog set and hides popups it opened |
| `sheet.js` | `BasementSheet` | Bottom panel; content height by default, `.sheet--half` for half the page or root, `.sheet--fixed` for one footprint across steps; scrolling body with pinned actions; same dismiss attribute; `data-sheet-static` keeps a sample from closing; `open()` / `close()` return Promises that settle when the slide ends; host variants `sheet-host--responsive`, `sheet-host--drawer`, and `sheet-host--full` use the same lifecycle |
| `toast.js` | `BasementToast` | Transient status at the bottom center of the page, or of `.overlay-root`; inside `.chat` it stays in the room; `data-toast-duration` in ms, `0` stays until closed |
| `float.js` | `BasementFloat` | Portals Datetime / Tooltip / Dropdown / Tabs menus out of overflow parents. Load it before those helpers. Dialog mode re-places on page scroll and closes if the anchor leaves the clamp box. `align` is `start` (default), `end`, or `center`; `placement` is `bottom` (default), `top`, `end`, or `start`. Stacking uses `--z-float`, above `--z-modal`. `closeWithin(host)` hides popups whose anchor is inside that host |
| `dropdown.js` | `BasementDropdown` | Trigger + Menu: `aria-expanded`, Escape, click-outside, arrow keys; uses Float when present; `data-dropdown-placement="top"` prefers the space above; `data-dropdown-kind="popover"` uses Tab in a `.popover-panel`; `destroy(root)` releases a portal; choosing an item writes `data-value`; `getValue(root)` reads it after a re-render |
| `slider.js` | `BasementSlider` | Single or dual-thumb range; paints the fill and ticks; keeps paired number fields and optional value labels in sync |
| `datetime.js` | `BasementDatetime` | Day and year-month pickers (uses Float when present); the field value is `data-value` / `.value` (`YYYY-MM-DD` or `YYYY-MM`); `getValue` / `setValue` read and write it without a second init |
| `tooltip.js` | `BasementTooltip` | Hover/focus tips via Float |
| `tabs-collapse.js` | `BasementTabs` | Stack or Dropdown overflow (`data-tabs-overflow`; dropdown uses Float when present). `refresh(tabs)` after labels change. |
| `app-frame.js` | `BasementFrame` | Sheet layout helpers; `closeDrawers`, `closeLeft`, and `closeRight` call Panel |
| `workspace.js` | `BasementWorkspace` | List/detail at a narrow container; Back restores the selected row. The app owns selection. |
| `timeline-axis.js` | `BasementTimeline` | Skip/span axis labels |
| `graph-density.js` | `BasementGraphDensity` | Compact labels + horizontal scroll for dense lines |
| `avatar.js` | `BasementAvatar` | Hides a failed Avatar image so initials or the fallback icon stay visible, and marks a two-letter fallback so it stays inside the smallest sizes. `init(root)` and `refresh(root)` wire avatars that appear later. |

**Theme** — Load `theme.js` in `<head>`. Put `data-theme-toggle` on an icon button with Moon and Sun icons (see Button in the reference). Toggles `html.is-dark`, shows Moon in light and Sun in dark, and remembers the choice; until then it follows `prefers-color-scheme`.

**Tag** — Outline, filled, split, and compact labels. `.tag--counter` is a compact Gray XD count. One digit is square (Radius S) at every size; extra digits grow wider. Uses lining proportional digits. Defaults to 2XS; pair with a size class to scale. `.tag-button` is a `<button>` that also has `.tag` classes. It keeps the tag’s type, uses the pointer, dims when disabled, and takes the same focus ring as Button. Static tags stay non-interactive.

**Image** — `img.img-placeholder`, or `.img-placeholder` around an image, turns a picture into a faint high-contrast grayscale on Gray XL. For stand-in photos in prototypes. With no picture, the frame is that pale gray. The reference shows the treatment on photographs under Graphics. Add `.img-placeholder--dither` to the wrapper for a two-tone 4×4 ordered dither in pure CSS: Gray dots on the surface color. `--img-dither-level` sets the dot gray (0.58), `--img-dither-cell` the cell size (1px), and `--img-dither-tone` the photo contrast before dithering (1.4).

**Box** — Lined panel (`.box`). Add `.box--resizable` plus a `.box-resize-handle` (or let `box-resize.js` inject one) to drag the end edge, or move a focused handle with the arrow keys. Clamps via `data-box-min-width` / `data-box-max-width` (`rem`, `px`, or `%` of the parent).

**Button** — `.btn` with size (`--3xs` / `--2xs` / `--xs` / `--s`) and type (`--default` / `--subtle` / `--accent` / `--ghost`). `.btn--icon` is square; `.btn--round` is circular. `.btn--float` pins a filled control above everything else (`position: fixed`, end-bottom, `z-index` above Dialog). Add a text label beside the icon; omit `.btn--accent` for a filled Default surface. Hover stays opaque (Gray Extra Light / Extra Dark), never alpha. `data-presentation-state="hover"` or `"active"` paints that control’s hover or active look for a reference, walkthrough, test, or recording. It does not press, toggle, or move focus.

**Button group** — `.btn-group` joins buttons in a row; `.btn-group--column` stacks them. Shared outer radius, square inner corners, overlapping borders. Not a segmented choice — each control stays a Button.

**Segmented select** — `.segmented-select` for two to four short choices. The selected choice uses the same outline as Tabs. `.segmented-select--stacked` stacks the choices and start-aligns the labels. `.segmented-select--icon` places an icon beside the label, including when the choices are stacked.

**Rating** — `.rating-star` is a Gray outline star that turns theme foreground and filled on hover, active, or selected. `.rating` is a row of five; fill runs through the chosen (or hovered) star. CSS only — checkbox for one star, radios for five.

**Panel** — Left or right side chrome (`.panel--left` / `.panel--right`): bordered surface, optional `.panel--drawer` (left at or below a 37.5rem host, right at or below 56.25rem) sliding to a defined width with translucent backdrop. The breakpoint sets `--panel-mode` to `docked` or `drawer` on the panel, and the helper reads it; read it, do not set it. Docked collapse (`BasementPanel.collapse`, `data-panel-collapse`) slides the panel past the host edge and the main content fills the space. A collapsed panel keeps its width, so check `.is-collapsed` and not a zero width. A collapsed panel still opens as a drawer on a narrow host. For the slide, `--panel-min-width`, `--panel-width`, and `--panel-max-width` must be lengths or percentages. Add `.panel--collapsible` for hide and show at every width: `.panel-close` hides, and a `.panel-toggle` with `data-panel-toggle="id"` shows, whether the panel is docked or a drawer. While a docked panel is showing, its `.panel-toggle` gives up its space so the title beside it sits flush; in a flex row, set `--panel-toggle-gap` to the row’s gap. A `data-panel-toggle` button without the `.panel-toggle` class stays put and toggles. Focus moves to the button that undoes the click. Panels without `.panel--collapsible` keep their current docked look. `BasementPanel.toggle`, `collapse`, `expand`, and `toggleCollapse` act on the current mode; `close` only closes a drawer, so an app can call it after a choice without hiding a docked panel. `data-panel-collapse` and `data-panel-expand` still work, in both modes. Opening a drawer closes any other open drawer in the same host. Changing between drawer and docked widths keeps focus that was inside the panel. Add `.panel--drawer-full` for a host-covering drawer. Toggle via `data-panel-toggle`; a closed drawer is skipped in the tab order until the toggle is activated. While a drawer overlay is up, blurred UI behind it is not focusable. Optional `.panel--resizable` with an edge drag handle (arrow keys move a focused handle). Resizing writes `--panel-width` on the panel; save and restore that value, not `style.width`. Host with `.panel-host` (App frame is also a host).

**Dialog** — `.dialog-host` + `.dialog`. Default uses a blurry overlay. `.dialog-host--plain` omits the overlay so the page stays visible and clickable around the panel. `.dialog--guide` is a wider panel with Tabs and a scrolling rich body (Content Block, copy) for onboarding or help; put Close on `.dialog-heading`, outside the body, so it is not clipped. `.dialog--popup` is a one-time notice with a close control and a Don’t show again checkbox; apps persist the preference. `data-overlay-dismiss` is `both` (default), `escape`, `backdrop`, or `none`. `data-dialog-static` is `none` and also keeps the sample from closing. A direct child of `.overlay-root` covers that box instead of the page. Escape closes the topmost allowed surface in the focused region first, then on the page.

**Overlay root** — `.overlay-root` is a box the app sizes (`position: relative`, isolated, overflow hidden). It has no size of its own. Dialog, Sheet, and Toast hosts that are direct children cover only that box. Toasts sit above the content and do not block it. Sheet and Dialog share `--z-modal`; a later sibling paints above an earlier one. Floated popups use `--z-float`, above that modal layer, including when the popup was opened from a control inside a sheet or dialog. An open modal makes the rest of the root inert.

**Sheet** — `.sheet-host` + `.sheet`, anchored to the bottom. A heading can hold Back and Close while the title stays centered; `.sheet-subtitle` and `.sheet-note` add a line under the title and above the actions. Swap steps with `hidden` and move focus to the new heading. Phone width (`23.4375rem`) and centered on a wide page; in an `.overlay-root` it fills the region with a full border and top-corner radius; the container clips the side and bottom borders so only the top edge shows, and the overlay is a flat scrim. Title is centered. `.sheet-heading--start` aligns the title to the start, with an optional `.sheet-heading-icon` and a dismiss button on the end; the title stays clear of the button. `.sheet-actions` (and a `.btn-group` in the sheet) is a full-width button group. Those rules apply only inside `.sheet`. Content height hugs the content up to a cap that leaves a strip of the surface behind visible. `.sheet--half` is half the height of the page or overlay root. `.sheet-body` scrolls; `.sheet-heading` and `.sheet-actions` stay put. `.sheet-body--sections` uses the section gap (`--spacing-s`), larger than the default field gap, for a description followed by groups in `.sheet-section`. Closed, it takes no flow space. Same `data-overlay-dismiss` values as Dialog. `data-sheet-static` keeps a sample from closing. A page sheet moves to `document.body` while open so it covers the sidebar, and moves back once it has slid out. `.sheet--fixed` holds `--sheet-height` (13rem) so a transaction keeps one footprint when details become a confirmation: heading and actions hold their places and long details scroll. `.sheet-body--center` centers a single status (safe centering, so a long one still scrolls from the top); `hidden` on a `.sheet-body` or `.sheet-actions` swaps steps.

*Overlay variants.* `.sheet-host--responsive` is a bottom sheet below 44rem (`--overlay-wide-min`, the medium band) and a centered dialog at and above that width. The switch is CSS on the same host, so an open panel does not remount and keeps focus when the viewport changes. On the wide presentation the panel does not travel vertically. `.sheet-host--drawer` is a modal side drawer: full height, slides in from the end edge at every viewport width, with backdrop, close control, focus, and inert. It does not use the Panel drawer breakpoints. `.sheet-host--full` fills the screen with no side inset, card radius, or floating border, and keeps the sheet lifecycle. Opening commits the closed pose below the bottom edge (or past the end edge for a drawer), then slides. A host moved to `document.body` and a host mounted already marked open follow the same path.

*Sheet lifecycle.* The panel slides up from the bottom and back down over `--motion-slide` (240 ms, shared with side panels, Sidebar levels, and `.mockup-keyboard`); with reduced motion it moves at once. Mount the host closed and call `BasementSheet.open(host)`: it commits the closed pose, slides in, focuses the panel, and makes siblings inert up to `.overlay-root` (or the page). `BasementSheet.close(host)` returns focus and releases the content at once, keeps the panel inert while it slides out, hides popups the sheet opened, and resolves `true` once the panel is below the edge and the host is hidden; `false` means a later open or close interrupted it. Unmount only after `true`. `data-sheet-state` reads `opening`, `open`, `closing`, or `closed`, and each change fires a bubbling `basement-sheet` event with `detail.state`. A host mounted with `is-sheet-open` still slides in: CSS holds the closed pose until `open()` runs. A host inserted after `sheet.js` loads is wired automatically. In a framework, mount the host closed (or already marked open), call `open()`, keep the last content rendered until `close()` resolves, then unmount:

```tsx
function usePresentedSheet(open: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  useLayoutEffect(() => {
    const host = ref.current;
    if (!host) return;
    if (open) BasementSheet.open(host);
    else BasementSheet.close(host).then(done => { if (done) setMounted(false); });
  }, [open, mounted]);
  return { ref, mounted };
}
// {mounted && <div ref={ref} className="sheet-host" data-overlay-dismiss="none">…</div>}
```

**Toast** — `.toast-host` + `.toast` (`role="status"`). A translucent Gray chip with white text, no border, and no shadow, in both themes. Pinned to the bottom center of the page, or of an overlay root. Inside `.chat` it stays in that room, above the composer or menu. The host does not block pointer events around the chip. `data-toast-duration` is milliseconds; `0` or omitting it leaves the toast up until the app closes it. `data-toast-close` may name a host id.

**Mockup** — `.mockup--phone` (21rem × 45.5rem), `.mockup--tablet` (48rem × 64rem), `.mockup--desktop` (80rem × 45rem). `.mockup--landscape` swaps phone and tablet and insets the screen from the side borders; desktop stays a landscape window. Phone and tablet are a hairline frame with Radius L and no inner padding. In portrait the screen is flush with the frame; a full-width bar such as a chat header or `.mockup-keyboard` pads the edge it meets. Sideways, the screen stays inset from the side borders. Desktop uses Radius M and a 2rem title bar (`.mockup-bar` / `.mockup-title`). `.mockup-screen` is the slot; add `.overlay-root` so sheets, dialogs, and toasts stay on the screen. Content lays out at the logical size. `.mockup-stage` scales the frame down with `zoom` to fit a sized parent and never past 1:1. `--mockup-zoom` is that scale. `--hairline` is `max(1px, 1px / var(--mockup-zoom))` inside the frame, so a one-pixel line does not paint thinner than that. Grayscale and the sans base face; no device hardware. Control markers sit on the screen. `.control-marker--tap` is a translucent gray circle with no border that pulses in place. `.control-marker--drag` is the same circle: it fades in like the tap, then travels from the start to the end. Set `--x` and `--y` from 0 to 100 across and down the screen; a drag also sets `--x2` and `--y2`. `.mockup-status` is the phone status row: a time, then signal and battery icons. `.mockup-keyboard` sits along the bottom of `.mockup-screen`: rows of unlabeled keys and a wider bar, with no letters or icons. `.mockup-keyboard-body` clips the motion and `.mockup-keyboard-pad` is the deck. Keys, borders, and the deck follow the page theme. The keyboard is open by default. Add `.is-closed` to slide it out; remove the class to slide it back in.

**App frame** — Arranges a Sidebar, the sheet, and an optional right Panel (`.app-frame`). The left pane is the Sidebar markup, `.panel.panel--left.panel--drawer.sidebar`, with anything Sidebar offers: two levels, the footer, and `.panel--collapsible`. Put its `.panel-toggle` first in `.sheet-bar`. Optional `.app-frame--nav` with `.app-frame-panes` puts a Nav bar above the panes so drawers stay under the bar. Header actions in `.sheet-bar` use `.sheet-actions` as a compact cluster, not the Sheet full-width group. Hide, show, drawers, and resize come from Panel; backdrop is scoped to the pane host. In the right detail pane, wrap the title row and Tabs in `.panel-sticky` so the header under-fade sits below tab chrome (Tabs overflow is stack/dropdown, not horizontal scroll + fade). `.app-frame--shell` is a column shell. `.app-tab-bar` is a bottom bar that holds `.tabs` and one primary `.app-tab-bar-action` on one row, with padding for the home indicator. The action belongs in the bar; `.btn--float` stays available when a control really should float. The frame pads for safe areas (`--safe-area-*`) and, in a standalone or fullscreen display, `--safe-area-standalone-extra`. Use `viewport-fit=cover` so those insets are non-zero. The shell fills the screen; it does not paint a separate status strip. Footer remains a quiet page end and is not replaced by the tab bar.

**Datetime value** — Read the chosen day from the field: `field.dataset.value`, `field.value`, or `BasementDatetime.getValue(field)` (`YYYY-MM-DD`; year-month mode uses `YYYY-MM`). Choosing a day, including a day from an adjacent month on the grid, writes that value and then fires `change`. `BasementDatetime.setValue(field, value)` updates the label and the next popup; pass `''` to clear. A second init is not required. After a framework re-render that leaves `.datetime-value` empty, the field paints the current value again.

**Dropdown** — `.dropdown` wraps a `.dropdown-trigger` and a `.menu` panel. Load `dropdown.js` after `float.js`. Placement: `dropdown--end` / `dropdown--center`, or `data-dropdown-align`. Side flyout: `dropdown--side` or `data-dropdown-placement="end"|"start"`. `data-dropdown-placement="top"` prefers a menu above a bottom-edge trigger; a tall menu scrolls so the first and last items stay reachable. A popover uses `data-dropdown-kind="popover"` and `.popover-panel` with prose and links; Tab moves through those links. If the anchor scrolls out of the clamp box, Float closes the panel. Sidebar items default to a side flyout. Tabs overflow builds its own control and is not auto-wired. Choosing an item writes `data-value` on the root (`data-value` on the item, otherwise its label). `BasementDropdown.getValue(root)` reads that choice after a re-render. Put the visible label in `.dropdown-label` if the helper should restore it.

**Tooltip** — `.tooltip` with `.tooltip-content`. Placement: `.tooltip--top` / `--right` / `--bottom` / `--left`. Sizes `.tooltip--2xs` / `--xs` / `--s` / `--m` / `--l` (default 2XS) change type, padding, max width, and space between blocks. Copy uses compact leading (`.type-compact`: size + 0.25rem). Copy may include `strong` / `em`, `.code`, `.link`, compact Tags, and `ul` / `ol` (use a `div` for the tip when it contains a list). A long note can mix a title, several paragraphs, and a list — pair it with S, M, or L. The tip stays black-on-white so nested chrome does not follow the page theme. Load `tooltip.js` after `float.js` so a formatted tip stays open while the pointer moves onto a link. `data-tooltip-tap` on the root is for a help trigger with no action of its own: a tap opens the tip above the trigger, and a second tap or a tap elsewhere closes it.

**Slider** — `.slider` is a track with a draggable thumb. Add a second `.slider-input` (and `.slider--range`) for a min–max span. `.slider--stepped` draws tick marks from the input’s `min` / `max` / `step`; add `.slider--labels` for a value under each stop. Optional `.slider-value` shows the live number at the end. Load `slider.js` to paint the fill, ticks, and values; keep thumbs from crossing; and sync number fields inside `.filter-range` (and the Filter chip label when the slider is in a criterion). Click the track to jump the nearest thumb.

**Filter** — `.filter` is a wrapping row of criteria for lists and tables. Each `.filter-rule` is a Dropdown: property, operator, and value on the trigger, a small circular remove control inside the chip, and a Menu to edit. Omit `.filter-rule-remove` to keep a criterion; Clear leaves those in place and hides when nothing is removable. `.filter-rule--choices` lists options as joined buttons on the chip instead of a menu; the selected option uses `aria-pressed`. Value menus can be a single option, checkboxes (`data-dropdown-keep-open` so the menu stays open), a `.filter-range` of Slider plus number inputs, or Datetime duration. Criteria combine with And. Empty state shows Filter; with rules it shows Add filter and Clear. `.filter-add` with `.btn--icon` is a compact Add (Funnel when empty, Plus with rules). `.filter--list` stacks rows with a leading Where / And. `.filter-group` stacks a Filter above a Table. Remove and Clear are for apps to wire.

**Progress** — `.progress` is a track and fill. Set `--progress` to the fill amount. Optional `.progress-value` sits at the end of the track; `.progress-status` is a longer note under it. `.progress--stepped` is a row of equal segments, like a shorts paginator. Set `--progress` on each track: `100%` for a finished segment, a partial value for the current one, and leave it unset for upcoming segments.

**Spinner** — `.spinner` is a Gray L ring with an open gap. Sizes `.spinner--s` / `--m` / `--l` (default M). `.spinner--dots` is three smaller dots; the rest is a faint Gray and the lit dot turns foreground. Put a span inside for each dot.

**Chat rooms** — `.chat-rooms` is the conversation list (portrait, name, preview, time, optional unread Tag). It hugs its columns (XS inline padding, `max-content` width). Optional `.chat-room-group` / `.chat-room-label` cluster rooms; a leading `.checkbox` then `.rating-star` select and star. A checked room uses the same highlight as `.is-active`. When a room has those controls, the row is a `div`, `.chat-room-main` opens the thread, and the line is name, optional label, time, then optional unread counter. Times are Gray, lighter than the preview.

**Messages** — `.chat` is a thread: header and a scrollable log. Messages use Avatar, name, time, and body; `.chat-message--follow` hides the portrait and name for a run from the same person, and may omit the avatar while keeping the sender gutter. Put a visually hidden sender name on that follow row. `.chat-message--meta-below` or `.chat-message-time--below` places the time under the content; `.chat-message--self` places the portrait, name, and time on the trailing edge. In Bubble, every note uses the same white surface and border, including outgoing notes. `.chat--bubble` wraps every note in a surface only as wide as the note, including when the note wraps. Message text uses compact leading (size + 0.25rem). Times are Gray, as in Chat rooms. `.chat-message--meta-inline` places `.chat-message-time` in its own column beside `.chat-message-text`, inside `.chat-message-row`: after the note for others, before it for yours. Your own beside notes skip the portrait and name; add `.chat-message--identified` to show them. `--chat-bubble-max` caps the note (16rem). `--chat-meta-gap` is the space between the surface and the time. The time column is the time’s own width, so a short wrapped note does not stretch to the log. `.chat-typing` is a log row that holds a Dots spinner (`aria-label` on the row names who is typing). An empty log uses `.chat-empty`. A rich note is a `.chat-card` (optional `.chat-card-media` or centered `.chat-card-mark`, title, copy, optional Pairs, `.chat-card-actions` stacked or `.chat-card-actions--row`). `--chat-card-max` caps it at 16rem, and the body inset is XS. A `.btn--default` in the log is Subtle; Accent and Ghost still opt in. `.chat-choice` uses that same Subtle surface. `.chat-card--list` is a header, rows of `.chat-card-thumb`, `.chat-card-label`, and `.chat-card-value`, then a footer total. Padding matches a bubble. `--chat-card-thumb` sets the thumbnail (1.75rem). `.chat-card--compact` hugs the content; without it the card keeps the usual width. `.chat-attachment-rail` is a horizontal row of cards in the message, starting after the avatar. `.chat-attachment-rail--bleed` extends the scrollport through the log’s trailing padding to the room edge. Cards snap; `--chat-card-basis` sets each card’s width (7rem). Titles on the rail are XS. Load `edge-fade.js` so the rail fades only while it overflows. `.chat-choices` is a stack of `.chat-choice` buttons in the thread: a label, an optional `.chat-choice-value`, and `.chat-choice-index` in a fixed column when there are two or more. A single choice omits the number. Nothing is selected by default. Disabled choices dim. Focus matches Button. `.chat-choices--stack` joins the choices into one compact list: shared edges overlap and the choice under the pointer or focus rises so its whole outline shows. `.chat-choice--icon` puts an icon in the index column, even for a single choice. `.chat-header-actions` holds trailing header buttons; `.chat-header--center` centers the title between a leading back button and those actions (`--chat-header-side`, 4rem each). `.chat--wrap-anywhere` lets Korean and other CJK notes break anywhere and wrap `pretty` instead of `balance`, so a wrapped bubble fits its text (`--chat-text-wrap` sets the wrap for any room). `--chat-name-gap` (0.25rem) spaces the name from a beside note, card, rail, or choices. `.chat-attachment-rail--tight` closes the rail gap to 0.25rem (`--chat-rail-gap`). `.chat-composing` pairs the typing dots with an optional `.chat-composing-label` in Gray; inside `.chat-typing` in Bubble they share one surface. `.chat-menu` is a panel pinned to the bottom of `.chat`, not a message. `.chat-menu-list` is full-width text rows with no icons. `.chat-menu-grid` is a rich menu (icon over label): three columns by default, `.chat-menu-grid--1` for one column, one or two rows; items past that are not shown. `.chat-menu` has a full border and top-corner radius; the chat clips the side and bottom borders so the toggle shows a rounded top. `.chat-menu-toggle` is a short full-width bar; it reads Menu unless the app sets another label. `.is-collapsed` hides the body and leaves that toggle. A `.toast-host` in the room sits at the bottom center, above the composer or the menu. A rich note stays within `--chat-card-max`.

**Composition** — `.chat-composer` is the field under a thread. `.chat-composer-bar` keeps leading and trailing actions on the end of a growing field so Send stays visible. The field grows a line at a time up to `--chat-composer-lines` (5), then scrolls; `composer.js` does the sizing where `field-sizing` is unsupported. `.chat-suggestions` is a wrapping row of short reply chips; `.chat-suggestions--rail` is a single-line scroller. `.chat-log[data-follow-latest]` keeps the newest note in view only while the reader is at the bottom. `.screen` is the same header / scrolling body / bottom bar for a settings form. The frame follows `--visual-viewport-height`, so the last field and the bottom action stay reachable when the software keyboard shrinks the visual viewport. `--keyboard-inset` is the covered height for apps that pad their own chrome. `.chat-frame` places Chat rooms beside a thread. Chrome only — apps own sending and delivery.

**Activity** — `.activity` is a feed of events and notifications. Each `.activity-item` is a row: leading Avatar or `.activity-icon`, actor plus action, time, optional preview, optional unread dot. `.is-unread` uses the same highlight as a current Chat room. `.activity-group` / `.activity-group-label` cluster by day. `.activity--compact` tightens padding. Nested in a Menu (bell dropdown) the list drops its own frame. Chrome only — apps own delivery. Click-to-read is for apps to wire.

**Avatar** — `.avatar` is a square portrait. Default is a circle; `.avatar--squircle` is a superellipse (a true squircle), not a rounded square. The photo, initials, and fallback icon share that outline. Where CSS masks are missing, the squircle falls back to a rounded square. Sizes `.avatar--2xs` / `--xs` / `--s` / `--m` / `--l` / `--xl` / `--2xl` (default XS). Put a photo in `.avatar-image` (cropped to fill, centered). A dithered stand-in goes in `.avatar-photo.img-placeholder--dither` so the filter stays off the border. Initials go in `.avatar-fallback` and show only when there is no photo, or the image fails. The markup chooses one letter or two; size does not change the letters. With neither, use a Solar icon such as `ph-user`. A failed image hides and the initials or icon show; load `avatar.js` for that, and so two letters stay inside 2XS, XS, and M. `.avatar-badge` is a corner badge with an icon, for a role such as admin or owner. `.avatar-notice` is a corner dot, or a count when it has text. Circle notices and counts scale with the avatar. A squircle dot stays one size. Both sit on circle and squircle. Label a meaningful avatar with `role="img"` and `aria-label`. Hide a decorative one with `aria-hidden="true"` when the name is already beside it.

**Profile** — `.profile-item` pairs Avatar with a name and an optional second-line `.profile-item-meta`. Sizes `.profile-item--xs` / `--s` / `--m` / `--l` (default XS) change padding only; Avatar size is independent. With meta or a Tag, use a larger Avatar by default. A Tag on the meta line keeps the same line height as plain meta.

**Sidebar** — Vertical nav (`.sidebar` / `.sidebar-nav`). `[data-sidebar-levels]` keeps a full list and any number of child lists in one column: the full list slides aside for destinations within a page. Lists use `[data-sidebar-list="id"]`, and the full list is `root`. An item with `[data-sidebar-drill="id"]` opens that list; it can be a link, and the app or the browser still follows it. `[data-sidebar-back]` returns to the full list, on the item that opened it, without changing the page. `BasementSidebarLevels.show(root, id)` and `show(root, 'root')` do the same from code; pass `{ focus: false }` to leave focus alone. `.sidebar-footer` is a child of `.sidebar`, after `.sidebar-levels`: it stays in place and usable at every level, and long lists scroll above it. `data-level` lives on the root. Drill and Back clicks send `basement-sidebar-levels` with the list id in `detail.id`; `show` does not. The app owns the current page and child selection. Offscreen lists and header controls use `inert`. Hide and show come from `.panel--collapsible` (see Panel): a round 2XS caret-left `.panel-close` in the title row, and a matching caret-right `.panel-toggle` before the page title. Add `.panel--drawer` and a `.panel-backdrop` so the same buttons work it as a drawer on a narrow host. A hidden list is inert. Wrap a `.sidebar-item` trigger in Dropdown for sub-menus; the Menu portals above the sidebar clip. `.sidebar-item--fixed` is a child of `.sidebar` (not the scrolling nav): it sits below the list at the bottom, with Default button surface and border. `.sidebar-profile` is a pinned `.box` wrapping a Profile item; place it above the nav (after the title) so it stays put while the list scrolls. XS snaps to item icons and labels; S / M / L keep Profile spacing. Load `edge-fade.js` so the nav fades at clipped edges.

**Menu** — Compact action list (`.menu` / `.menu-item`), or organized variant `.menu--mega` with `.menu-grid--2` / `--3`, `.menu-section` headings, and items that can take a short description, icon, external mark, or an avatar and username (My menu). Open either from a Dropdown. Menu and Sidebar items share their row, slots, and hover in `item.css`; if you import component files one by one, load it before `menu.css` and `sidebar.css`.

**Nav bar** — Horizontal product chrome (`.navbar`): `.navbar-brand` (Solar mark + name), `.navbar-nav` items, optional Dropdown + Menu per item, and `.navbar-end` for icon-only search and notifications plus the account cluster. `.navbar--compact` tightens bar and item padding; its start inset matches a left Panel sidebar so brand and items line up. Below 36rem the destinations move to a second row under the brand and actions, so items stay full size and do not overlap.

**Tab bar** — Mobile bottom destinations (`.tab-bar`) as a `nav` of links. Tabs share the width equally. Each `.tab-bar-item` holds a `.tab-bar-icon` (Solar Linear, plus the matching Bold icon so the current page can switch) and an optional small `.tab-bar-label`. Labels are not required. The labeled bar stays close to the icon-only height. Mark the current page with `aria-current="page"`. Icon-only tabs need an `aria-label`. A `.tab-bar-badge` sits on the top right of the icon: empty for a notice dot, or the count text the app supplies (`3`, `99+`). Keep that text from covering the next tab; the badge does not move the icon or label. Name the badge for a screen reader (`aria-label` on an icon-only tab, or visually hidden text beside a visible label). Bottom padding follows the safe area. The app owns fixed placement and routing. This is page navigation, not `.tabs` and not App frame’s `.app-tab-bar`.

**Footer** — Quiet page-end row (`.footer`): `.footer-copy` then `.footer-nav` links, sitting together. 2XS, secondary color. `.footer--border` adds a hairline on top; `.footer--between` puts copy on the start and links on the end. Links have no underline; they pick up the theme foreground on hover. CSS only. The tab bar is a separate shell control; Footer stays valid as a quiet page end.

**Table columns** — `.table--selectable`, `.num`, and `.col-narrow` keep their current behavior. `.col-narrow` stays content-sized (`width: 1%`). `.table--columns` uses a shared fixed layout so sibling tables with the same column roles line up. Roles: `.col-flex` takes the remaining width; `.col-date`, `.col-amount`, `.col-status`, `.col-meta`, and `.col-fixed` use `--table-col-*` tokens (override on the table). Keep an empty cell in the row so later columns do not shift; `.col-keep` marks that kept column. Fixed columns do not grow for a long value; text truncates on one line. The flexible column may wrap.

**List row** — `.list-row` is a row with `.list-row-icon` and `.list-row-title` on the start and `.list-row-trail` on the end. Trailing items sit in a small gap (`--list-row-gap`). Use a `button` or an `a`. The title takes the space between; trailing items stay on the end and do not wrap under the title unless the title itself wraps.

**Settings list** — `.settings-list` is a `ul` of `.settings-item` rows. Each row is a `.settings-item-copy` (label, optional description, optional tooltip) and a `.settings-item-control` that holds one control. The control keeps its own markup and helper. Load `settings-list.js` so a wrapped label or a control taller than one line stays at the top of the row. `.settings` stacks sections and caps the width at `--settings-max-width` (44rem). `.settings-section` is a `.settings-section-heading` (`.settings-section-title`, optional `.field-hint`) above a list. Rows have no rules by default. Add `.settings-list--divided` to draw a rule between rows, never above the first or below the last. Add `.settings-list--compact` for tighter rows. Add `.box` to the list for a lined panel.

```html
<div class="settings">
  <section class="settings-section" aria-labelledby="general">
    <div class="settings-section-heading">
      <h2 class="settings-section-title" id="general">General</h2>
      <p class="field-hint">Everyone in the workspace sees these.</p>
    </div>
    <ul class="settings-list" role="list">
      <li class="settings-item">
        <div class="settings-item-copy">
          <label class="field-label" for="digest">Weekly digest</label>
          <p class="field-hint" id="digest-hint">One email with open work and what changed.</p>
        </div>
        <div class="settings-item-control">
          <input class="toggle-switch" id="digest" type="checkbox" role="switch" aria-describedby="digest-hint">
        </div>
      </li>
      <li class="settings-item">
        <div class="settings-item-copy">
          <div class="settings-item-heading">
            <span class="field-label" id="theme-label">Theme</span>
            <span class="tooltip" data-tooltip-tap>
              <button type="button" class="tooltip-trigger btn btn--2xs btn--ghost btn--icon btn--round" aria-label="About theme" aria-describedby="theme-tip">
                <i class="ph ph-question icon--s" aria-hidden="true"></i>
              </button>
              <span class="tooltip-content" id="theme-tip" role="tooltip">System follows this device.</span>
            </span>
          </div>
        </div>
        <div class="settings-item-control">
          <fieldset class="segmented-select" role="radiogroup" aria-labelledby="theme-label">…</fieldset>
        </div>
      </li>
    </ul>
  </section>
</div>
```

*Choosing a control.* Text or a number: `.input`, or `.text-input` with an icon or button. On or off: `.toggle-switch`. Two to four short choices: `.segmented-select`; in a row its choice wears the active outline of Tabs. Five or more choices, or long ones: `.dropdown` with a `.btn--subtle` trigger and a `.dropdown-label`. A day: `.datetime`. A rough amount: `.slider`. An action: `.btn--subtle`. Read only: `.settings-item-value`, alone or beside a button in a `.cluster`. Long text: `.textarea` in a `.settings-item--stacked` row, which keeps the control on its own line.

*Layout.* Text, dropdown, date, segmented, and slider controls share `--settings-control-width` (12rem) so both edges line up; a segmented control grows past it when its labels need more. Everything else hugs the end edge. A single line of text beside a one-row control sits in the middle of that control, so the space above and below looks even. A label or control taller than one line stays at the top of the row. Default rows use a little more space than the compact option. A field moves below its label and fills the line when the label would have less than `--settings-label-min` (14rem); toggles and short buttons stay beside it. On a coarse pointer controls are 2.75rem tall, and toggles and tooltip triggers answer a 2.75rem square. Set the custom properties on `.settings-list`.

*States.* `.is-disabled` on the row dims the label; disable the control as well. The description stays readable, so use it for the reason. `.is-invalid` colors the control border; put a `.settings-item-error` after the control in the same slot and set `aria-invalid` on a text field.

*Accessibility.* Tie the label with `for`, or with `aria-labelledby` for a segmented control, dropdown, or date (point a dropdown or date at the label and its value). Point `aria-describedby` at the description and the error. A tooltip only adds background: requirements, consequences, and errors belong in the description.

**Text input** — Compact type on a fine pointer. On a coarse pointer, fields use `--input-touch-size` (1rem) so focusing a field does not zoom the page.

**Helper lifecycle** — Load `float.js` before Dropdown, Datetime, Tooltip, and Tabs overflow. Helpers expose `init(root)`, and where a node can leave the document, `refresh(root)` and `destroy(node)`. Sheet, Dialog, Dropdown, Datetime, Tooltip, Panel, Tabs, Edge fade, Keyboard, Messages, Sidebar levels, and Workspace watch the document and wire markup that appears after the script loads. Mount, then call `open()` or read the value; do not poll. Removing an open menu calls teardown: the portal returns, observers disconnect, and focus handling stops. Changing items or child content refreshes menu targets, tab overflow, and edge fades. Dialog `close()` removes the inert that dialog set and leaves inert that another open overlay still owns. Sheet `close()` still resolves when the slide out ends. The signatures are the `window.Basement*` methods named here.

**Page** — `.page` is the column grid: 7 / 9 / 11 / 13 columns at the narrow, medium, wide, and extra-wide bands, with a 1rem gap and page padding. Below 44rem a `.panel.sidebar` is an overlay and `.page-main` uses every column; from medium up the sidebar reserves 2 columns. `.page.panel-host` keeps the grid when the page is also a Panel host. `.page-grid` inside `.page-main` uses the content column count; `.page-grid--full` uses the page column count when there is no sidebar. `.col-row` is a subgrid row. `.col-row--equal` gives each child one column. `.col-row--fill-2` grows each child from one column to four as the viewport widens. `.col-row--fill-4` splits four children across the row. `.col-row--span-2` / `--span-3` / `--span-4` set a fixed span. `.col-row--5` / `--6` / `--7` are one-column spans for token rows.

**Layout** — `.stack` is a vertical column (gap S; `.stack--xs` / `--m` / `--l`). `.cluster` is a wrapping row (gap XS; `.cluster--s` / `--m`; `.cluster--end` packs to the end). `.toolbar` is a wrapping title and action row: `.toolbar-title`, `.toolbar-meta`, `.toolbar-spacer`, `.toolbar-start`, `.toolbar-end`, and `.toolbar-actions`. `.toolbar--bar` adds surface and a hairline. `.toolbar--sticky` pins the row in a scrolling pane. A search field in the toolbar is 12rem wide and goes full width below 37.5rem. `.page-header` holds crumbs, a wrapping title, a description, and trailing actions for document and list pages. `.content-row` shares spacing for a link, radio, checkbox, or disclosure, with an optional independent trailing action. `.workspace` is a list/detail or comparison layout; the consumer owns selection, and resize keeps that state. `.table--document` wraps multilingual cells, row headers, and lists without page-wide overflow.

**Motion** — Three durations in `tokens.css`: `--motion-fast` (0.15s: hover, press, small reveals), `--motion-fade` (0.2s: appears in place, such as Dialog and Toast), and `--motion-slide` with `--motion-slide-ease` (0.24s ease-in-out: anything that travels). A backdrop or heading uses the timing of the panel it belongs to. Things that travel move with `transform`. Menus and popovers open at once. Class, `inert`, `aria-expanded`, and focus change on the action; only `visibility` waits for an exit. Opening and closing use transitions, so either can turn back midway; only Sheet reports when it ends. With `prefers-reduced-motion`, `tokens.css` sets all three durations to `0s`, so a component that uses them needs no rule of its own. Set your own values on `:root`: a value set lower down stays on under reduced motion. A keyframe loop still needs its own reduced-motion rule.

**Divider** — `.divider` is a hairline rule on `--theme-border`. It spans a column grid when the parent is one. CSS only.

**Tabs** — `.tabs` / `.tab`. Default hugs its pages. `.tabs--full` is the full-width type: equal pages fill the available width. Default uses XS type to match Filter and Button. `.tabs--s` uses S type.

**Tabs overflow** — default stacks into a vertical list when labels exceed the parent width. Use `data-tabs-overflow="dropdown"` for a Dropdown + Menu control (uses Float when present; put `data-float-boundary` on a nearer frame to clamp there instead of the viewport), or `"off"` / `data-tabs-collapse="off"` to opt out. Force stacked with `tabs--stacked`. Do not put scroll edge fades on Tabs.

**Tabular numerals** — add `.tnum` on the base face for equal-width digits (amounts, ISO dates, counts). Prefer this over Mono for dense numeric UI.

**Typefaces** — Base text is Inter over Pretendard at weight 500. Pretendard Hangul loads slightly larger (`size-adjust: 103%`) so it optically matches Inter Latin/numerals in mixed runs. Serif is Source Han Serif at 600 (`type-serif`), loaded slightly smaller than Sans (`size-adjust: 94%`). Mono is Roboto Mono over Pretendard (`type-mono`), slightly smaller (`size-adjust: 97%`) with letter spacing −0.01em. Emoji is Noto Emoji (`type-emoji`): monochrome and tintable with text color. `.type-emoji` sets `font-variant-emoji: text`; avoid `U+FE0F` in content (use `U+FE0E` or bare codepoints) or browsers will prefer system color emoji. Noto Emoji is also listed after each family so emoji codepoints resolve there via unicode-range subsets. Load `vendor/source-han/fonts.css` in every project so the faces resolve; it declares faces with absolute CDN URLs and `font-display: block` (no nested `@import`, no fallback flash). Preload Inter and Pretendard WOFF2s in `<head>` when possible. Icons are Solar Linear (default) and Bold (`ph-fill`), vendored at `vendor/solar/`. Existing `ph` / `ph-*` class names still work. The CSS covers the catalog and in-repo names in `scripts/icon-map.json`, not the previous full Phosphor font. Linear stroke-width is 1.8 on a 24×24 canvas. Regenerate with `npm run generate:icons`.

### Moving from Sidebar stack

Sidebar stack (`sidebar-stack.js`, `BasementSidebarStack`, `data-sidebar-stack`) is gone. Sidebar levels does the same job, with a slide. Load `sidebar-levels.js` instead and change the markup.

Before:

```html
<aside class="sidebar">
  <nav class="sidebar-nav sidebar-stack" data-sidebar-stack>
    <div class="sidebar-stack-pane" data-stack-pane="root">
      <button type="button" class="sidebar-item" data-sidebar-drill="mail">Mail</button>
    </div>
    <div class="sidebar-stack-pane" data-stack-pane="mail" hidden>
      <button type="button" class="sidebar-item" data-sidebar-back>Back</button>
      <button type="button" class="sidebar-item">Archive</button>
    </div>
  </nav>
</aside>
```

After:

```html
<aside class="sidebar" data-sidebar-levels data-level="1">
  <div class="sidebar-levels">
    <div class="sidebar-track">
      <nav class="sidebar-nav" data-sidebar-list="root" aria-label="Pages">
        <button type="button" class="sidebar-item" data-sidebar-drill="mail">Mail</button>
      </nav>
      <nav class="sidebar-nav" data-sidebar-list="mail" aria-label="Mail">
        <button type="button" class="sidebar-item" data-sidebar-back>Back</button>
        <button type="button" class="sidebar-item">Archive</button>
      </nav>
    </div>
  </div>
</aside>
```

- `data-sidebar-drill` and `data-sidebar-back` keep their names. Back can stay in the child list, or move to `.sidebar-heading` in the title row so it takes the title’s place.
- `BasementSidebarStack.show(stack, id, focusEl)` becomes `BasementSidebarLevels.show(root, id, { focus })`, where `root` is the `.sidebar`.
- To start on a child list, set `data-level="2"` and put `hidden` on the other child lists.

### Palette audit

```bash
npm run audit:colors
npm run audit:colors:fix
```

Translucent (`-a`) tokens match each solid color when composited over the page background (white in light mode, black in dark mode). Regenerate them after solid palette edits:

```bash
npm run generate:alpha
```

Area fills use the translucent tokens so they layer over tinted rows, chips, and hover states instead of masking them: `--theme-bg-subtle`, `--theme-bg-affirm`, `--theme-bg-warn`, `--theme-bg-destructive`, button hover fills, and graph bar fills. Opaque surfaces stay solid — `--theme-bg`, `--theme-surface`, and floating panels such as tooltips must occlude whatever is behind them.

## Intended use

Import tokens and components into any Gwenzhir app or internal tool. Build on the existing primitives when they cover the UI. Request an expansion of this package when a shared, project-agnostic primitive is missing. Application logic stays in the app: this package has no opinion about routing, auth, or data fetching. Chat, activity, and similar surfaces are presentation chrome; the app owns delivery.

The default look is grayscale and sans-serif. Importing the library sets the page background, foreground, and `--font-base-family` (Inter, then Pretendard, then `sans-serif`). Accent is black in light mode and white in dark mode. Apps do not add CSS or retoken to stay on that default. Affirm, warn, destructive, graph hues, serif, and mono are opt-in on the element that needs them.

## License

ISC for Basement UI. Typefaces are SIL OFL 1.1 (Inter, Pretendard, Source Han Serif, Roboto Mono, Noto Emoji); see `vendor/source-han/NOTICE`. [Solar Icons](https://github.com/480-Design/Solar-Icon-Set) by 480 Design are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); see `vendor/solar/NOTICE`. Linear icons use stroke-width 1.8 in place of the original 1.5.
