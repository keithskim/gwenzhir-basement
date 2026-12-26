/**
 * Two-level sidebar. The app owns routes and which page or child is current.
 * Back only changes the list being browsed.
 *
 * Markup:
 *   <aside class="sidebar" data-sidebar-levels>
 *     <div class="panel-title-row">
 *       <div class="sidebar-heading" data-level="1">
 *         <div class="sidebar-heading-title">…</div>
 *         <button type="button" class="sidebar-item" data-sidebar-levels-back>…</button>
 *       </div>
 *     </div>
 *     <div class="sidebar-levels">
 *       <div class="sidebar-track" data-level="1">
 *         <nav class="sidebar-nav" data-sidebar-levels-root>…</nav>
 *         <nav class="sidebar-nav" data-sidebar-levels-children>…</nav>
 *       </div>
 *     </div>
 *     <div class="sidebar-footer">…</div>
 *   </aside>
 */
(function () {
  function setInert(el, on) {
    if (!el) return;
    if (on) el.setAttribute('inert', '');
    else el.removeAttribute('inert');
  }

  function getLevel(root) {
    return root && root.getAttribute('data-level') === '2' ? 2 : 1;
  }

  function focusActive(list) {
    if (!list) return;
    var item = list.querySelector('.sidebar-item.is-active, .sidebar-item[aria-current="page"]');
    if (!item || typeof item.focus !== 'function') return;
    try {
      item.focus({ preventScroll: true });
    } catch (err) {
      item.focus();
    }
  }

  function applyInert(root, level) {
    var title = root.querySelector('.sidebar-heading-title');
    var back = root.querySelector('[data-sidebar-levels-back]');
    var full = root.querySelector('[data-sidebar-levels-root]');
    var children = root.querySelector('[data-sidebar-levels-children]');
    var footer = root.querySelector(':scope > .sidebar-footer');
    setInert(title, level === 2);
    setInert(back, level !== 2);
    setInert(full, level === 2);
    setInert(children, level !== 2);
    setInert(footer, level === 2);
  }

  function setLevel(root, level, options) {
    if (!root) return;
    level = level === 2 ? 2 : 1;
    var focus = !options || options.focus !== false;
    var heading = root.querySelector('.sidebar-heading');
    var track = root.querySelector('.sidebar-track');
    root.setAttribute('data-level', String(level));
    if (heading) heading.setAttribute('data-level', String(level));
    if (track) track.setAttribute('data-level', String(level));
    applyInert(root, level);
    if (!focus) return;
    if (!root.__basementSidebarLevelsMoving) return;
    root.__basementSidebarLevelsMoving = false;
    focusActive(
      root.querySelector(level === 2 ? '[data-sidebar-levels-children]' : '[data-sidebar-levels-root]'),
    );
  }

  function wire(root) {
    if (!root || root.__basementSidebarLevels) return;
    root.__basementSidebarLevels = true;
    if (!root.getAttribute('data-level')) {
      var track = root.querySelector('.sidebar-track');
      var fromTrack = track && track.getAttribute('data-level') === '2' ? 2 : 1;
      setLevel(root, fromTrack, { focus: false });
    } else {
      applyInert(root, getLevel(root));
    }
    root.addEventListener('click', function (event) {
      var back = event.target.closest('[data-sidebar-levels-back]');
      if (!back || !root.contains(back)) return;
      event.preventDefault();
      root.__basementSidebarLevelsMoving = true;
      setLevel(root, 1);
      root.dispatchEvent(
        new CustomEvent('basement:sidebar-levels', {
          bubbles: true,
          detail: { level: 1 },
        }),
      );
    });
  }

  function init(root) {
    var scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll('[data-sidebar-levels]').forEach(wire);
  }

  function refresh(root) {
    init(root);
    var scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll('[data-sidebar-levels]').forEach(function (el) {
      applyInert(el, getLevel(el));
    });
  }

  window.BasementSidebarLevels = {
    init: init,
    wire: wire,
    refresh: refresh,
    setLevel: setLevel,
    getLevel: getLevel,
  };

  function observeLateMounts() {
    if (window.__basementSidebarLevelsObserve || typeof MutationObserver !== 'function') return;
    window.__basementSidebarLevelsObserve = true;
    var observer = new MutationObserver(function () {
      init(document);
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      init(document);
      observeLateMounts();
    });
  } else {
    init(document);
    observeLateMounts();
  }
})();
