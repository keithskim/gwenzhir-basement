const SECTION_STORAGE_KEY = 'basement-ui-section';
const COLUMN_OVERLAY_STORAGE_KEY = 'basement-ui-show-columns';
const DEFAULT_SECTION = 'home';
// '' at the domain root, '/<repo>/packages/basement-ui' on GitHub Pages.
const APP_BASE = new URL(document.baseURI).pathname.replace(/\/$/, '');

// <base> does not affect root-absolute links, so new tabs and copied links need the prefix.
if (APP_BASE) {
  document.querySelectorAll('a[href^="/"]').forEach(link => {
    link.setAttribute('href', APP_BASE + link.getAttribute('href'));
  });
}

// ── Section nav ──
const navItems = document.querySelectorAll('.sidebar-item[data-section]');
const sections = document.querySelectorAll('.section');
const sidebarHomeBtn = document.getElementById('sidebarHomeBtn');
const appSidebar = document.getElementById('appSidebar');
const page = document.querySelector('.page');
const narrowMedia = window.matchMedia('(max-width: 43.9375rem)');

function isNarrowViewport() {
  return narrowMedia.matches;
}

function setSidebarOpen(open) {
  if (!appSidebar) return;
  if (window.BasementPanel) {
    if (open) window.BasementPanel.open(appSidebar);
    else window.BasementPanel.close(appSidebar);
  } else {
    appSidebar.classList.toggle('is-open', open);
  }
  syncSidebarLock();
}

function closeSidebar() {
  setSidebarOpen(false);
}

function syncSidebarLock() {
  const open = !!appSidebar?.classList.contains('is-open');
  document.documentElement.classList.toggle('is-sidebar-locked', open && isNarrowViewport());
}

if (appSidebar) {
  new MutationObserver(syncSidebarLock).observe(appSidebar, {
    attributes: true,
    attributeFilter: ['class'],
  });
}

narrowMedia.addEventListener('change', () => {
  if (!isNarrowViewport()) closeSidebar();
  syncSidebarLock();
});
syncSidebarLock();

function sectionPath(sectionId) {
  return `${APP_BASE}/${sectionId === DEFAULT_SECTION ? '' : sectionId}`;
}

function pathInApp() {
  return window.location.pathname.slice(APP_BASE.length).replace(/\/+$/, '') || '/';
}

function sectionFromLocation() {
  const hash = window.location.hash.replace(/^#/, '');
  if (hash) {
    const fromHash = resolveSectionId(hash);
    if (fromHash && document.getElementById(fromHash)) return fromHash;
  }
  const raw = pathInApp();
  if (raw === '/' || raw === '/index.html' || raw === '/home') return DEFAULT_SECTION;
  const fromPath = resolveSectionId(decodeURIComponent(raw.slice(1)));
  if (fromPath && document.getElementById(fromPath)) return fromPath;
  return null;
}

function sectionLabel(sectionId) {
  if (sectionId === DEFAULT_SECTION) return 'Basement UI';
  const heading = document.querySelector(`#${CSS.escape(sectionId)} > .section-label`);
  return heading ? heading.textContent.trim() : sectionId;
}

function syncDocumentTitle(sectionId) {
  document.title = sectionId === DEFAULT_SECTION
    ? 'Basement UI'
    : `${sectionLabel(sectionId)} · Basement UI`;
}

const SECTION_ALIASES = {
  'tabs-overflow': 'tabs',
  'timeline-axis': 'timeline',
  'graph-density': 'graph',
  'mega-menu': 'menu',
  'nav-bar': 'navbar',
  'base': 'basics',
  'visualization': 'data',
  'focus': 'keyboard',
};

const PAGE_SECTIONS = {
  colors: 'foundation',
  typography: 'foundation',
  measure: 'foundation',
  motion: 'foundation',
  layout: 'foundation',
  icons: 'foundation',
  graphics: 'foundation',
  box: 'basics',
  button: 'basics',
  tag: 'basics',
  code: 'basics',
  'status-chip': 'basics',
  pairs: 'basics',
  mention: 'basics',
  avatar: 'basics',
  profile: 'basics',
  'app-icon': 'basics',
  progress: 'basics',
  spinner: 'basics',
  toggle: 'controls',
  rating: 'controls',
  slider: 'controls',
  'text-input': 'controls',
  form: 'controls',
  'settings-list': 'controls',
  datetime: 'controls',
  dropdown: 'controls',
  filter: 'controls',
  player: 'controls',
  tabs: 'navigation',
  menu: 'navigation',
  navbar: 'navigation',
  'tab-bar': 'navigation',
  sidebar: 'navigation',
  footer: 'navigation',
  tooltip: 'overlay',
  dialog: 'overlay',
  sheet: 'overlay',
  toast: 'overlay',
  prompt: 'overlay',
  alert: 'feedback',
  activity: 'feedback',
  'chat-rooms': 'chat',
  messages: 'chat',
  composition: 'chat',
  table: 'data',
  timeline: 'data',
  calendar: 'data',
  graph: 'data',
  'app-frame': 'patterns',
  panel: 'patterns',
  'content-block': 'patterns',
  mockup: 'patterns',
  'edge-fade': 'patterns',
  float: 'patterns',
  keyboard: 'patterns',
};

const SECTION_IDS = new Set([
  'foundation', 'basics', 'controls', 'navigation', 'overlay',
  'feedback', 'chat', 'data', 'patterns',
]);

function resolveSectionId(sectionId) {
  if (!sectionId) return sectionId;
  return SECTION_ALIASES[sectionId] || sectionId;
}

function sidebarListFor(sectionId) {
  if (SECTION_IDS.has(sectionId)) return sectionId;
  return PAGE_SECTIONS[sectionId] || 'root';
}

function syncAppSidebarLevel(sectionId, { focus = false } = {}) {
  if (!appSidebar || !window.BasementSidebarLevels) return;
  const listId = sidebarListFor(sectionId);
  window.BasementSidebarLevels.show(appSidebar, listId, { focus });
}

function activateSection(sectionId) {
  sectionId = resolveSectionId(sectionId);
  const section = document.getElementById(sectionId);
  if (!section) return false;
  if (window.BasementFloat) window.BasementFloat.closeAll();
  navItems.forEach(n => n.classList.toggle('is-active', n.dataset.section === sectionId));
  if (sidebarHomeBtn) {
    sidebarHomeBtn.classList.toggle('is-active', sectionId === DEFAULT_SECTION);
  }
  sections.forEach(s => s.classList.remove('is-active'));
  section.classList.add('is-active');
  window.scrollTo(0, 0);
  syncAppSidebarLevel(sectionId);
  requestAnimationFrame(() => {
    syncColumnOverlay();
    if (window.BasementEdgeFade) {
      section.querySelectorAll('.sidebar-nav').forEach(nav => {
        window.BasementEdgeFade.wire(nav, 'y');
      });
      appSidebar?.querySelectorAll('.sidebar-nav').forEach(nav => {
        window.BasementEdgeFade.wire(nav, 'y');
      });
    }
  });
  return true;
}

function isModifiedClick(event) {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
}

let syncSidebarLevelsDemoFromLocation = () => {};

function navigateToSection(sectionId, { replace = false } = {}) {
  sectionId = resolveSectionId(sectionId);
  if (!activateSection(sectionId)) return;
  closeSidebar();
  const path = sectionPath(sectionId);
  localStorage.setItem(SECTION_STORAGE_KEY, sectionId);
  syncDocumentTitle(sectionId);
  const current = APP_BASE + pathInApp();
  if (current === path && !window.location.hash) return;
  const method = replace ? 'replaceState' : 'pushState';
  history[method](null, '', path);
  if (sectionId === 'sidebar') syncSidebarLevelsDemoFromLocation();
}

navItems.forEach(item => {
  item.addEventListener('click', event => {
    if (item.tagName === 'A' && isModifiedClick(event)) return;
    event.preventDefault();
    navigateToSection(item.dataset.section);
  });
});

document.querySelectorAll('.home-card[data-section], .home-index-label a[data-section]').forEach(card => {
  card.addEventListener('click', event => {
    if (card.tagName === 'A' && isModifiedClick(event)) return;
    event.preventDefault();
    navigateToSection(card.dataset.section);
  });
});

if (sidebarHomeBtn) {
  sidebarHomeBtn.addEventListener('click', event => {
    if (sidebarHomeBtn.tagName === 'A' && isModifiedClick(event)) return;
    event.preventDefault();
    navigateToSection(DEFAULT_SECTION);
  });
}

window.addEventListener('popstate', () => {
  const sectionId = sectionFromLocation() || DEFAULT_SECTION;
  activateSection(sectionId);
  closeSidebar();
  localStorage.setItem(SECTION_STORAGE_KEY, sectionId);
  syncDocumentTitle(sectionId);
});

if (appSidebar) {
  appSidebar.addEventListener('basement-sidebar-levels', event => {
    if (event.detail && event.detail.id === 'root') {
      navItems.forEach(n => {
        if (SECTION_IDS.has(n.dataset.section)) {
          n.classList.toggle('is-active', n.dataset.section === sidebarListFor(
            document.querySelector('.section.is-active')?.id || DEFAULT_SECTION,
          ));
        }
      });
    }
  });
}

// ── Motion demo ──
document.querySelector('[data-motion-play]')?.addEventListener('click', event => {
  const playing = document.getElementById('motion').classList.toggle('is-playing');
  event.currentTarget.setAttribute('aria-pressed', String(playing));
});

// ── Tabs demos ──
document.querySelectorAll('[data-tabs-demo]').forEach(demo => {
  const tablist = demo.querySelector('.tabs[role="tablist"], .tabs');
  const tabs = [...demo.querySelectorAll('[role="tab"]')];

  function activateTab(activeTab, { focus = false } = {}) {
    tabs.forEach(tab => {
      const isActive = tab === activeTab;
      const panelId = tab.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;

      tab.classList.toggle('is-active', isActive);
      tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
      tab.tabIndex = isActive ? 0 : -1;
      if (panel && demo.contains(panel)) panel.hidden = !isActive;
      tab.querySelectorAll('.ph, .ph-fill').forEach(icon => {
        icon.classList.toggle('ph-fill', isActive);
        icon.classList.add('ph');
      });
    });

    if (focus) activeTab.focus();
    if (tablist && window.BasementTabs) window.BasementTabs.sync(tablist);
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', event => {
      const enabledTabs = tabs.filter(candidate =>
        !candidate.disabled && candidate.getAttribute('aria-disabled') !== 'true'
      );
      const currentIndex = enabledTabs.indexOf(tab);
      let nextTab;
      const stacked = tablist?.classList.contains('tabs--stacked');

      if (event.key === 'ArrowRight' || (stacked && event.key === 'ArrowDown')) {
        nextTab = enabledTabs[(currentIndex + 1) % enabledTabs.length];
      } else if (event.key === 'ArrowLeft' || (stacked && event.key === 'ArrowUp')) {
        nextTab = enabledTabs[(currentIndex - 1 + enabledTabs.length) % enabledTabs.length];
      } else if (event.key === 'Home') {
        nextTab = enabledTabs[0];
      } else if (event.key === 'End') {
        nextTab = enabledTabs.at(-1);
      }

      if (!nextTab) return;
      event.preventDefault();
      activateTab(nextTab, { focus: true });
    });
  });
});

// ── Scheme picker ──
function resolveColor(color) {
  const probe = document.createElement('span');
  probe.style.display = 'none';
  probe.style.backgroundColor = color;
  document.body.appendChild(probe);
  const resolved = getComputedStyle(probe).backgroundColor;
  document.body.removeChild(probe);
  return resolved;
}

function getThemeBorderColor() {
  const probe = document.createElement('span');
  probe.style.display = 'none';
  probe.style.borderColor = 'var(--theme-border)';
  document.body.appendChild(probe);
  const resolved = getComputedStyle(probe).borderColor;
  document.body.removeChild(probe);
  return resolved;
}

function colorMatchesPageBackground(color) {
  return resolveColor(color) === getComputedStyle(document.body).backgroundColor;
}

function syncColorChipBorder(el, color) {
  el.style.borderColor = colorMatchesPageBackground(color)
    ? getThemeBorderColor()
    : 'transparent';
}

function syncAllColorChipBorders() {
  document.querySelectorAll('.picker-chip').forEach(chip => {
    syncColorChipBorder(chip, chip.dataset.color);
  });
  document.querySelectorAll('.scheme-swatch').forEach(swatch => {
    syncColorChipBorder(swatch, swatch.style.backgroundColor || swatch.style.background);
  });
}

const palette = [
  { name: 'Black',      var: '--color-black',      light: false },
  { name: 'Gray XD', var: '--color-gray-extra-dark', light: false },
  { name: 'Gray D',  var: '--color-dark-gray',  light: false },
  { name: 'Gray',       var: '--color-gray',       light: false },
  { name: 'Gray L', var: '--color-light-gray', light: true  },
  { name: 'Gray XL', var: '--color-gray-extra-light', light: true },
  { name: 'White',      var: '--color-white',      light: true  },
  { name: 'Red XD',    var: '--color-red-extra-dark',    light: false },
  { name: 'Red D',          var: '--color-red-dark',          light: false },
  { name: 'Red',               var: '--color-red',               light: false },
  { name: 'Red L',         var: '--color-red-light',         light: true  },
  { name: 'Red XL',   var: '--color-red-extra-light',   light: true  },
  { name: 'Green XD',  var: '--color-green-extra-dark',  light: false },
  { name: 'Green D',        var: '--color-green-dark',        light: false },
  { name: 'Green',             var: '--color-green',             light: false },
  { name: 'Green L',       var: '--color-green-light',       light: true  },
  { name: 'Green XL', var: '--color-green-extra-light', light: true  },
  { name: 'Blue XD',   var: '--color-blue-extra-dark',   light: false },
  { name: 'Blue D',         var: '--color-blue-dark',         light: false },
  { name: 'Blue',              var: '--color-blue',              light: false },
  { name: 'Blue L',        var: '--color-blue-light',        light: true  },
  { name: 'Blue XL',  var: '--color-blue-extra-light',  light: true  },
  { name: 'Yellow XD', var: '--color-yellow-extra-dark', light: false },
  { name: 'Yellow D',       var: '--color-yellow-dark',       light: false },
  { name: 'Yellow',            var: '--color-yellow',            light: false },
  { name: 'Yellow L',      var: '--color-yellow-light',      light: true  },
  { name: 'Yellow XL',var: '--color-yellow-extra-light',light: true  },
  { name: 'Pink XD',   var: '--color-pink-extra-dark',   light: false },
  { name: 'Pink D',         var: '--color-pink-dark',         light: false },
  { name: 'Pink',              var: '--color-pink',              light: false },
  { name: 'Pink L',        var: '--color-pink-light',        light: true  },
  { name: 'Pink XL',  var: '--color-pink-extra-light',  light: true  },
  { name: 'Cyan XD',   var: '--color-cyan-extra-dark',   light: false },
  { name: 'Cyan D',         var: '--color-cyan-dark',         light: false },
  { name: 'Cyan',              var: '--color-cyan',              light: false },
  { name: 'Cyan L',        var: '--color-cyan-light',        light: true  },
  { name: 'Cyan XL',  var: '--color-cyan-extra-light',  light: true  },
].map(({ name, var: tokenVar, light }) => ({
  name,
  color: getComputedStyle(document.documentElement).getPropertyValue(tokenVar).trim(),
  light,
}));

document.querySelectorAll('.scheme-picker').forEach(picker => {
  palette.forEach(({ name, color }) => {
    const chip = document.createElement('button');
    chip.className = 'picker-chip';
    chip.title = name;
    chip.dataset.color = color;
    chip.dataset.name = name;
    chip.style.background = color;
    syncColorChipBorder(chip, color);
    picker.appendChild(chip);
  });
});

let activeBtn = null;

document.querySelectorAll('.scheme-btn').forEach(btn => {
  btn.addEventListener('click', e => {
    e.stopPropagation();
    const row = btn.closest('.scheme-row');
    const picker = row.querySelector('.scheme-picker');
    const isOpen = picker.classList.contains('is-open') && activeBtn === btn;
    document.querySelectorAll('.scheme-picker').forEach(p => p.classList.remove('is-open'));
    if (!isOpen) {
      activeBtn = btn;
      picker.classList.add('is-open');
    } else {
      activeBtn = null;
    }
  });
});

document.addEventListener('click', e => {
  if (e.target.matches('.picker-chip') && activeBtn) {
    const chip = e.target;
    const swatch = activeBtn.querySelector('.scheme-swatch');
    const nameSpan = activeBtn.querySelector('.scheme-color-name');
    swatch.style.background = chip.dataset.color;
    syncColorChipBorder(swatch, chip.dataset.color);
    nameSpan.textContent = chip.dataset.name;
    chip.closest('.scheme-picker').classList.remove('is-open');
    activeBtn = null;
    return;
  }
  document.querySelectorAll('.scheme-picker').forEach(p => p.classList.remove('is-open'));
  activeBtn = null;
});

// ── Column overlay ──
const columnOverlay = document.getElementById('columnOverlay');
const columnOverlayToggle = document.getElementById('columnOverlayToggle');

function syncTokenValues() {
  const styles = getComputedStyle(document.documentElement);
  document.querySelectorAll('.token-value[data-token]').forEach(el => {
    el.textContent = styles.getPropertyValue(el.dataset.token).trim().toUpperCase();
  });
}

function syncThemeDependentChrome() {
  syncAllColorChipBorders();
  syncTokenValues();
}

syncThemeDependentChrome();
document.documentElement.addEventListener('basement-theme', syncThemeDependentChrome);

function syncColumnOverlay() {
  const columns = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--columns'), 10);
  columnOverlay.innerHTML = '';
  for (let i = 0; i < columns; i++) {
    const cell = document.createElement('div');
    cell.className = 'column-overlay-cell';
    columnOverlay.appendChild(cell);
  }
}

function setColumnOverlayVisible(visible) {
  columnOverlay.classList.toggle('is-hidden', !visible);
  const label = visible ? 'Hide columns' : 'Show columns';
  columnOverlayToggle.setAttribute('aria-pressed', visible ? 'true' : 'false');
  columnOverlayToggle.setAttribute('aria-label', label);
  const tip = document.getElementById('columnOverlayTooltip');
  if (tip) tip.textContent = label;
}

columnOverlayToggle.addEventListener('click', () => {
  const visible = columnOverlayToggle.getAttribute('aria-pressed') !== 'true';
  setColumnOverlayVisible(visible);
  localStorage.setItem(COLUMN_OVERLAY_STORAGE_KEY, visible ? '1' : '');
});

syncColumnOverlay();
window.addEventListener('resize', syncColumnOverlay);

if (localStorage.getItem(COLUMN_OVERLAY_STORAGE_KEY) === '1') {
  setColumnOverlayVisible(true);
} else {
  setColumnOverlayVisible(false);
}

// ── Table sorting demo ──
function initTableSorting() {
  document.querySelectorAll('.table-demo').forEach(table => {
    const tbody = table.querySelector('tbody');
    const headers = table.querySelectorAll('th[data-sortable]');

    headers.forEach(th => {
      const btn = th.querySelector('.table-sort');
      if (!btn || !tbody) return;

      btn.addEventListener('click', () => {
        const colIndex = [...th.parentElement.children].indexOf(th);
        const sortType = th.dataset.sortType || 'string';
        const current = th.getAttribute('aria-sort');
        const next = current === 'ascending' ? 'descending' : 'ascending';

        headers.forEach(header => {
          if (header === th) return;
          header.setAttribute('aria-sort', 'none');
          const otherBtn = header.querySelector('.table-sort');
          const otherIcon = header.querySelector('.table-sort-icon');
          otherBtn?.classList.remove('is-sorted', 'is-sorted--asc', 'is-sorted--desc');
          if (otherIcon) otherIcon.className = 'ph ph-caret-down table-sort-icon';
        });

        th.setAttribute('aria-sort', next);
        btn.classList.add('is-sorted');
        btn.classList.toggle('is-sorted--asc', next === 'ascending');
        btn.classList.toggle('is-sorted--desc', next === 'descending');
        const icon = btn.querySelector('.table-sort-icon');
        if (icon) {
          icon.className = `ph ph-caret-${next === 'ascending' ? 'up' : 'down'} table-sort-icon`;
        }

        const rows = [...tbody.querySelectorAll('tr')];
        rows.sort((rowA, rowB) => {
          const cellA = rowA.children[colIndex];
          const cellB = rowB.children[colIndex];
          const aVal = cellA.dataset.sortValue ?? cellA.textContent.trim();
          const bVal = cellB.dataset.sortValue ?? cellB.textContent.trim();
          const cmp = sortType === 'number'
            ? Number(aVal) - Number(bVal)
            : aVal.localeCompare(bVal, undefined, { sensitivity: 'base' });
          return next === 'ascending' ? cmp : -cmp;
        });
        rows.forEach(row => tbody.appendChild(row));
      });
    });
  });
}

initTableSorting();

// ── Table selectable rows demo ──
function initTableSelection() {
  document.querySelectorAll('.table-demo-selectable').forEach(table => {
    const rows = table.querySelectorAll('tbody tr');
    rows.forEach(row => {
      row.addEventListener('click', () => {
        rows.forEach(other => {
          other.classList.remove('is-selected');
          other.removeAttribute('aria-selected');
        });
        row.classList.add('is-selected');
        row.setAttribute('aria-selected', 'true');
      });
    });
  });
}

initTableSelection();

// ── Filter remove / clear demo ──
function initFilterDemo() {
  document.querySelectorAll('.filter').forEach(filter => {
    filter.addEventListener('click', event => {
      const remove = event.target.closest('.filter-rule-remove');
      if (remove && filter.contains(remove)) {
        event.preventDefault();
        const row = remove.closest('.filter-row');
        const rule = remove.closest('.filter-rule');
        const target = row || rule;
        const dropdown = rule && rule.classList.contains('dropdown') ? rule : null;
        if (dropdown && window.BasementDropdown) window.BasementDropdown.close(dropdown);
        if (target) target.remove();
        return;
      }
      const clear = event.target.closest('.filter-clear');
      if (clear && filter.contains(clear)) {
        event.preventDefault();
        if (window.BasementDropdown) window.BasementDropdown.closeAll();
        filter.querySelectorAll(':scope .filter-rules > .filter-row, :scope .filter-rules > .filter-rule').forEach(el => {
          if (!el.querySelector('.filter-rule-remove')) return;
          el.remove();
        });
      }
    });
  });
}

initFilterDemo();

function initFilterChoices() {
  document.querySelectorAll('.filter-rule--choices').forEach(rule => {
    const multiple = rule.getAttribute('data-filter-choices') === 'multiple';
    rule.addEventListener('click', event => {
      const choice = event.target.closest('.filter-rule-choice');
      if (!choice || !rule.contains(choice)) return;
      if (multiple) {
        const on = choice.getAttribute('aria-pressed') !== 'true';
        choice.setAttribute('aria-pressed', on ? 'true' : 'false');
        return;
      }
      rule.querySelectorAll('.filter-rule-choice').forEach(button => {
        button.setAttribute('aria-pressed', button === choice ? 'true' : 'false');
      });
    });
  });
}

initFilterChoices();

// ── Chat room switching demo ──
function initChatDemo() {
  function selectRoom(list, room) {
    list.querySelectorAll('.chat-room').forEach(item => {
      const on = item === room;
      item.classList.toggle('is-active', on);
      if (on) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    });
  }

  function onRoomClick(event, list, room, onSelect) {
    if (event.target.closest('.checkbox, .rating-star')) return;
    onSelect(room);
  }

  document.querySelectorAll('[data-chat-demo]').forEach(frame => {
    const list = frame.querySelector('.chat-rooms');
    const panes = [...frame.querySelectorAll('.chat[data-chat-pane]')];
    if (!list) return;
    list.querySelectorAll('.chat-room[data-chat-room]').forEach(room => {
      room.addEventListener('click', event => {
        onRoomClick(event, list, room, () => {
          const id = room.getAttribute('data-chat-room');
          selectRoom(list, room);
          panes.forEach(pane => {
            pane.hidden = pane.getAttribute('data-chat-pane') !== id;
          });
        });
      });
    });
  });

  document.querySelectorAll('.chat-rooms').forEach(list => {
    if (list.closest('[data-chat-demo]')) return;
    list.querySelectorAll('.chat-room').forEach(room => {
      room.addEventListener('click', event => {
        onRoomClick(event, list, room, () => selectRoom(list, room));
      });
    });
  });
}

initChatDemo();

// ── Activity unread demo ──
function initActivityDemo() {
  document.querySelectorAll('#activity .activity-item.is-unread').forEach(item => {
    item.addEventListener('click', () => {
      item.classList.remove('is-unread');
    });
  });
}

initActivityDemo();

// ── Sheet fixed-height demo: details turn into a confirmation, then reset once closed ──
function initSheetStepDemo() {
  document.querySelectorAll('.sheet-host:has([data-sheet-demo-step])').forEach(host => {
    const title = host.querySelector('[data-sheet-demo-title]');
    const show = step => {
      host.querySelectorAll('[data-sheet-demo-step]').forEach(part => {
        part.hidden = part.getAttribute('data-sheet-demo-step') !== step;
      });
      if (title) title.textContent = step === 'done' ? 'Payment complete' : 'Confirm payment';
    };
    host.querySelector('[data-sheet-demo-pay]')?.addEventListener('click', () => {
      show('done');
      host.querySelector('[data-sheet-demo-step="done"] [data-sheet-close]')?.focus({ preventScroll: true });
    });
    host.addEventListener('basement-sheet', event => {
      if (event.detail.state === 'closed') show('details');
    });
  });
}

initSheetStepDemo();

function initOverlayShellDemos() {
  const field = document.getElementById('datetimeValueDemo');
  const readout = document.getElementById('datetimeValueReadout');
  const emptyField = document.getElementById('datetimeValueEmpty');
  const emptyReadout = document.getElementById('datetimeEmptyReadout');
  const sync = () => {
    if (field && readout && window.BasementDatetime) {
      readout.textContent = window.BasementDatetime.getValue(field) || '(empty)';
    }
    if (emptyField && emptyReadout && window.BasementDatetime) {
      emptyReadout.textContent = window.BasementDatetime.getValue(emptyField) || '(empty)';
    }
  };
  field?.addEventListener('change', sync);
  emptyField?.addEventListener('change', sync);
  document.getElementById('datetimeValueSet')?.addEventListener('click', () => {
    window.BasementDatetime?.setValue(field, '2026-01-15');
    sync();
  });
  document.getElementById('datetimeValueClear')?.addEventListener('click', () => {
    window.BasementDatetime?.setValue(field, '');
    sync();
  });
  document.getElementById('datetimeValueRerender')?.addEventListener('click', () => {
    const label = field?.querySelector('.datetime-value');
    if (label) label.textContent = '';
    sync();
    requestAnimationFrame(sync);
  });
  sync();

  document.getElementById('sheetMountOpen')?.addEventListener('click', () => {
    document.getElementById('sheetMountedOpen')?.remove();
    const host = document.createElement('div');
    host.className = 'sheet-host is-sheet-open';
    host.id = 'sheetMountedOpen';
    host.innerHTML = `
      <div class="sheet-backdrop" aria-hidden="true"></div>
      <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheetMountedOpenTitle">
        <div class="sheet-heading">
          <h2 class="sheet-title" id="sheetMountedOpenTitle">Mounted open</h2>
        </div>
        <div class="sheet-body">
          <p class="dialog-description">This sheet was added already open, and it still slides in.</p>
        </div>
        <div class="sheet-actions">
          <button type="button" class="btn btn--xs btn--default" data-sheet-close>Close</button>
        </div>
      </div>`;
    document.body.appendChild(host);
  });
}

initOverlayShellDemos();

// ── Pattern demos: edge fades ──
function initPatternEdgeFades() {
  if (!window.BasementEdgeFade) return;
  document.querySelectorAll('.pattern-fade-x').forEach(el => {
    window.BasementEdgeFade.wire(el, 'x');
  });
  document.querySelectorAll('.pattern-fade-y').forEach(el => {
    window.BasementEdgeFade.wire(el, 'y');
  });
  document.querySelectorAll('.pattern-header-fade').forEach(el => {
    window.BasementEdgeFade.wireHeader(el);
  });
}

initPatternEdgeFades();

// ── App Icon builder ──
const APP_ICON_DEFAULT = 'ph-bounding-box';
const APP_ICON_STORAGE_KEY = 'basement-ui-app-icon';
let currentAppIcon = APP_ICON_DEFAULT;

function appIconPhClass(iconName) {
  return iconName.startsWith('ph-') ? iconName : `ph-${iconName}`;
}

function maskUrlForPhClass(phClass) {
  const probe = document.createElement('i');
  probe.className = `ph ${phClass}`;
  probe.setAttribute('aria-hidden', 'true');
  probe.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;pointer-events:none;';
  document.body.appendChild(probe);
  const style = getComputedStyle(probe);
  const mask = style.webkitMaskImage || style.maskImage;
  probe.remove();
  const match = mask && mask.match(/url\(["']?([^"')]+)["']?\)/);
  return match ? match[1] : '';
}

function loadMaskImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Missing icon image for ${url}`));
    image.src = url;
  });
}

function tokenColor(name, fallback) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function roundRectPath(ctx, x, y, size, radius) {
  const r = Math.min(radius, size / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + size, y, x + size, y + size, r);
  ctx.arcTo(x + size, y + size, x, y + size, r);
  ctx.arcTo(x, y + size, x, y, r);
  ctx.arcTo(x, y, x + size, y, r);
  ctx.closePath();
}

async function renderAppIconCanvas(phClass, size, scheme = 'dark') {
  const maskUrl = maskUrlForPhClass(phClass);
  if (!maskUrl) throw new Error(`Missing glyph for ${phClass}`);
  const icon = await loadMaskImage(maskUrl);

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const black = tokenColor('--color-black', '#1A1B17');
  const white = tokenColor('--color-white', '#FFFFFF');
  const lightGray = tokenColor('--color-light-gray', '#E8E9E2');
  const dark = scheme !== 'light';
  const radius = size * 0.125;
  const mark = size * 0.55;
  const markX = (size - mark) / 2;
  const markY = (size - mark) / 2;

  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = dark ? black : white;
  roundRectPath(ctx, 0, 0, size, radius);
  ctx.fill();

  if (!dark) {
    ctx.strokeStyle = lightGray;
    ctx.lineWidth = Math.max(1, size * (1 / 64));
    roundRectPath(ctx, 0, 0, size, radius);
    ctx.stroke();
  }

  const markCanvas = document.createElement('canvas');
  markCanvas.width = mark;
  markCanvas.height = mark;
  const markCtx = markCanvas.getContext('2d');
  markCtx.fillStyle = dark ? white : black;
  markCtx.fillRect(0, 0, mark, mark);
  markCtx.globalCompositeOperation = 'destination-in';
  markCtx.drawImage(icon, 0, 0, mark, mark);
  ctx.drawImage(markCanvas, markX, markY);
  return canvas;
}

function downloadCanvas(canvas, filename) {
  canvas.toBlob(blob => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }, 'image/png');
}

function slugFromPhClass(phClass) {
  return phClass.replace(/^ph-/, '');
}

function currentAppIconScheme() {
  const checked = document.querySelector('input[name="app-icon-scheme"]:checked');
  return checked?.value === 'light' ? 'light' : 'dark';
}

function setAppIconSelection(phClass, { persist = true } = {}) {
  const className = appIconPhClass(phClass);
  currentAppIcon = className;
  document.querySelectorAll('[data-app-icon-preview] .ph').forEach(icon => {
    icon.className = `ph ${className}`;
  });
  document.querySelectorAll('#appIconPicker .app-icon-picker-item').forEach(item => {
    const selected = item.dataset.icon === className;
    item.classList.toggle('is-selected', selected);
    item.setAttribute('aria-selected', selected ? 'true' : 'false');
  });
  if (persist) localStorage.setItem(APP_ICON_STORAGE_KEY, className);
}

async function applyAppIconFavicon(phClass, scheme = 'dark') {
  const canvas = await renderAppIconCanvas(phClass, 32, scheme);
  let link = document.querySelector('link[data-app-icon-favicon]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/png';
    link.dataset.appIconFavicon = '';
    document.head.appendChild(link);
  }
  link.href = canvas.toDataURL('image/png');
}

function initAppIconBuilder() {
  const picker = document.getElementById('appIconPicker');
  if (!picker) return;

  const catalog = document.querySelectorAll('#icons .col-row--icons > div');
  const seen = new Set();
  catalog.forEach(cell => {
    const icon = cell.querySelector('.ph');
    const label = cell.querySelector('.token-name')?.textContent.trim();
    if (!icon || !label) return;
    const phClass = [...icon.classList].find(c => c.startsWith('ph-'));
    if (!phClass || seen.has(phClass)) return;
    seen.add(phClass);

    const item = document.createElement('div');
    item.className = 'app-icon-picker-item';
    item.dataset.icon = phClass;
    item.setAttribute('role', 'option');
    item.setAttribute('aria-selected', 'false');
    item.tabIndex = 0;
    item.innerHTML = `
      <div class="icon-face icon-face--l"><i class="ph ${phClass}" aria-hidden="true"></i></div>
      <div class="token-name">${label}</div>
    `;
    const choose = () => setAppIconSelection(phClass);
    item.addEventListener('click', choose);
    item.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        choose();
      }
    });
    picker.appendChild(item);
  });

  const stored = localStorage.getItem(APP_ICON_STORAGE_KEY);
  const initial = stored && seen.has(stored) ? stored : APP_ICON_DEFAULT;
  setAppIconSelection(initial);

  document.querySelectorAll('[data-app-icon-download]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const size = Number(btn.dataset.appIconDownload) || 512;
      const scheme = currentAppIconScheme();
      try {
        const canvas = await renderAppIconCanvas(currentAppIcon, size, scheme);
        const kind = size >= 256 ? 'app-icon' : 'favicon';
        downloadCanvas(canvas, `${kind}-${scheme}-${slugFromPhClass(currentAppIcon)}-${size}.png`);
      } catch (err) {
        console.error(err);
      }
    });
  });

  const applyBtn = document.getElementById('appIconApplyFavicon');
  applyBtn?.addEventListener('click', async () => {
    try {
      await applyAppIconFavicon(currentAppIcon, currentAppIconScheme());
    } catch (err) {
      console.error(err);
    }
  });
}

initAppIconBuilder();

const initialSection = sectionFromLocation()
  || localStorage.getItem(SECTION_STORAGE_KEY)
  || DEFAULT_SECTION;
navigateToSection(initialSection, { replace: true });

(function initSidebarLevelsDemo() {
  const demo = document.querySelector('[data-sidebar-demo]');
  const root = demo?.querySelector('[data-sidebar-levels]');
  if (!demo || !root) return;

  const PAGES = {
    inbox: { label: 'Inbox' },
    projects: { label: 'Projects', children: { overview: 'Overview', archive: 'Archive', settings: 'Settings' } },
    team: { label: 'Team', children: { members: 'Members', roles: 'Roles' } },
  };
  const lastChild = {};
  let browsingPages = false;

  function readState() {
    const params = new URLSearchParams(window.location.search);
    const page = PAGES[params.get('page')] ? params.get('page') : 'inbox';
    const childParam = params.get('child');
    const child = PAGES[page].children?.[childParam] ? childParam : null;
    return { page, child };
  }

  function levelsPath(page, child) {
    const params = new URLSearchParams();
    params.set('page', page);
    if (child) params.set('child', child);
    return `${sectionPath('sidebar')}?${params}`;
  }

  function setCurrent(items, match) {
    items.forEach(item => {
      const on = match(item);
      item.classList.toggle('is-active', on);
      if (on) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });
  }

  function writeUrl(page, child, { replace = false } = {}) {
    const path = levelsPath(page, child);
    const current = `${window.location.pathname}${window.location.search}`;
    if (current === path) return;
    history[replace ? 'replaceState' : 'pushState'](null, '', path);
  }

  function paramFromHref(el, name) {
    if (!el || !el.href) return null;
    try {
      return new URL(el.href, window.location.origin).searchParams.get(name);
    } catch (err) {
      return null;
    }
  }

  function paint(page, child, { focus = false, history = false, replace = false } = {}) {
    const pageMeta = PAGES[page] || PAGES.inbox;
    if (pageMeta.children && child) lastChild[page] = child;
    const listId = pageMeta.children && !browsingPages ? page : 'root';
    setCurrent(
      [...root.querySelectorAll('[data-sidebar-list="root"] .sidebar-item[href]')],
      item => paramFromHref(item, 'page') === page,
    );
    setCurrent(
      [...root.querySelectorAll('[data-sidebar-list]:not([data-sidebar-list="root"]) .sidebar-item[href]')],
      item => !!child && paramFromHref(item, 'page') === page && paramFromHref(item, 'child') === child,
    );
    const documentEl = demo.querySelector('[data-sidebar-document]');
    const locationEl = demo.querySelector('[data-sidebar-location]');
    const documentLabel = child ? pageMeta.children[child] : pageMeta.label;
    if (documentEl) documentEl.textContent = documentLabel;
    if (history) writeUrl(page, child, { replace });
    if (locationEl) {
      const address = sectionFromLocation() === 'sidebar'
        ? `${window.location.pathname}${window.location.search}`
        : levelsPath(page, child);
      locationEl.textContent = address.slice(APP_BASE.length);
    }
    if (window.BasementSidebarLevels) {
      window.BasementSidebarLevels.show(root, listId, { focus });
    }
  }

  function applyFromLocation({ focus = false, history = false } = {}) {
    browsingPages = false;
    const { page, child } = readState();
    paint(page, child, { focus, history });
  }

  demo.addEventListener('click', event => {
    if (isModifiedClick(event)) return;
    const opener = event.target.closest('[data-sidebar-list="root"] .sidebar-item[href]');
    if (opener && root.contains(opener)) {
      event.preventDefault();
      const page = paramFromHref(opener, 'page');
      const pageMeta = PAGES[page];
      if (!pageMeta) return;
      browsingPages = false;
      const child = pageMeta.children ? lastChild[page] || null : null;
      paint(page, child, { focus: true, history: true });
      if (!pageMeta.children) window.BasementPanel?.close(root);
      return;
    }
    const childLink = event.target.closest('[data-sidebar-list] .sidebar-item[href]');
    if (childLink && root.contains(childLink)) {
      event.preventDefault();
      browsingPages = false;
      const child = paramFromHref(childLink, 'child');
      paint(paramFromHref(childLink, 'page'), child, { focus: true, history: true });
      window.BasementPanel?.close(root);
    }
  });

  root.addEventListener('basement-sidebar-levels', event => {
    if (event.detail && event.detail.id === 'root') browsingPages = true;
  });

  window.addEventListener('popstate', () => {
    if (sectionFromLocation() !== 'sidebar') return;
    applyFromLocation();
  });

  syncSidebarLevelsDemoFromLocation = () => applyFromLocation();
  if (sectionFromLocation() === 'sidebar') applyFromLocation();
  else paint('inbox', null);
})();

(function initIssuePatternDemos() {
  let menuOpens = 0;
  let drawerToggles = 0;
  const menuHost = document.getElementById('lifecycleMenuHost');
  const menuCount = document.getElementById('lifecycleMenuCount');
  const drawerHost = document.getElementById('lifecycleDrawerHost');
  const drawerCount = document.getElementById('lifecycleDrawerCount');

  function menuMarkup() {
    return (
      '<div class="dropdown" id="lifecycleMenu">' +
        '<button type="button" class="btn btn--xs btn--default dropdown-trigger" aria-expanded="false" aria-haspopup="menu">' +
          'Open lifecycle menu' +
          '<i class="ph ph-caret-down dropdown-caret dropdown-caret--down" aria-hidden="true"></i>' +
          '<i class="ph ph-caret-up dropdown-caret dropdown-caret--up" aria-hidden="true"></i>' +
        '</button>' +
        '<div class="menu" role="menu" hidden>' +
          '<button type="button" class="menu-item" role="menuitem">First</button>' +
          '<button type="button" class="menu-item" role="menuitem">Second</button>' +
        '</div>' +
      '</div>'
    );
  }

  function mountMenu() {
    if (!menuHost) return;
    menuHost.innerHTML = menuMarkup();
    const root = document.getElementById('lifecycleMenu');
    root?.addEventListener('click', event => {
      if (event.target.closest('.dropdown-trigger')) {
        menuOpens += 1;
        if (menuCount) menuCount.textContent = 'Opens: ' + menuOpens;
      }
    });
  }

  document.getElementById('lifecycleMountMenu')?.addEventListener('click', mountMenu);
  document.getElementById('lifecycleRemoveMenu')?.addEventListener('click', () => {
    const root = document.getElementById('lifecycleMenu');
    if (root && window.BasementDropdown) window.BasementDropdown.destroy(root);
    if (menuHost) menuHost.innerHTML = '';
  });
  mountMenu();

  function drawerMarkup() {
    return (
      '<aside class="panel panel--left panel--drawer" id="lifecycleDrawer" style="--panel-width: 10rem;">' +
        '<div class="panel-title-row">' +
          '<h2 class="sidebar-title">Drawer</h2>' +
          '<button type="button" class="btn btn--subtle btn--icon btn--xs panel-close" aria-label="Close panel"><i class="ph ph-x" aria-hidden="true"></i></button>' +
        '</div>' +
        '<nav class="sidebar-nav sidebar-nav--flush"><button type="button" class="sidebar-item">Item</button></nav>' +
      '</aside>' +
      '<div class="panel-host-main">' +
        '<button type="button" class="btn btn--xs btn--default panel-toggle panel-toggle--left" data-panel-toggle="lifecycleDrawer" aria-label="Open drawer">Open drawer</button>' +
      '</div>' +
      '<div class="panel-backdrop" aria-hidden="true"></div>'
    );
  }

  function mountDrawer() {
    if (!drawerHost) return;
    drawerHost.innerHTML = drawerMarkup();
    drawerHost.querySelector('[data-panel-toggle]')?.addEventListener('click', () => {
      drawerToggles += 1;
      if (drawerCount) drawerCount.textContent = 'Toggles: ' + drawerToggles;
    });
  }

  document.getElementById('lifecycleMountDrawer')?.addEventListener('click', mountDrawer);
  mountDrawer();
  document.getElementById('lifecycleRemoveDrawer')?.addEventListener('click', () => {
    const panel = document.getElementById('lifecycleDrawer');
    if (panel && window.BasementPanel) window.BasementPanel.destroy(panel);
    if (drawerHost) drawerHost.innerHTML = '';
  });

  const directory = document.getElementById('directoryWorkspace');
  directory?.addEventListener('click', event => {
    const row = event.target.closest('[data-workspace-row]');
    if (!row || !directory.contains(row)) return;
    const title = row.querySelector('.content-row-title')?.textContent?.trim();
    const meta = row.querySelector('.content-row-meta')?.textContent?.trim();
    const heading = directory.querySelector('[data-workspace-focus]');
    const copy = directory.querySelector('.workspace-detail .type-paragraph');
    if (heading && title) heading.textContent = title;
    if (copy && title) copy.textContent = (meta ? meta + ' · ' : '') + 'Last checked on June 1.';
  });

  const followLog = document.getElementById('followLatestLog');
  document.getElementById('followLatestSend')?.addEventListener('click', () => {
    if (!followLog) return;
    const article = document.createElement('article');
    article.className = 'chat-message chat-message--self';
    article.innerHTML = '<div class="chat-message-body"><p class="chat-message-text">Newest note stays in view when you are at the bottom.</p></div>';
    followLog.appendChild(article);
    if (window.BasementMessages) window.BasementMessages.refresh(followLog);
  });

  const steps = document.getElementById('sheetSteps');
  const nextBtn = document.getElementById('sheetStepsNext');
  const backBtn = steps?.querySelector('[data-sheet-back]');
  function showStep(step) {
    if (!steps) return;
    const plan = steps.querySelector('[data-sheet-step="plan"]');
    const confirm = steps.querySelector('[data-sheet-step="confirm"]');
    const title = document.getElementById('sheetStepsTitle');
    const sub = steps.querySelector('.sheet-subtitle');
    const onConfirm = step === 'confirm';
    if (plan) plan.hidden = onConfirm;
    if (confirm) confirm.hidden = !onConfirm;
    if (backBtn) backBtn.hidden = !onConfirm;
    if (title) title.textContent = onConfirm ? 'Confirm plan' : 'Choose a plan';
    if (sub) sub.textContent = onConfirm ? 'Step 2 of 2' : 'Step 1 of 2';
    if (nextBtn) nextBtn.textContent = onConfirm ? 'Done' : 'Continue';
    title?.focus();
  }
  nextBtn?.addEventListener('click', () => {
    const confirm = steps?.querySelector('[data-sheet-step="confirm"]');
    if (confirm && !confirm.hidden) {
      if (window.BasementSheet) window.BasementSheet.close(steps);
      return;
    }
    showStep('confirm');
  });
  backBtn?.addEventListener('click', () => showStep('plan'));
})();
