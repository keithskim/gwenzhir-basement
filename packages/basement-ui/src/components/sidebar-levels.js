/**
 * Two-level sidebar. The app owns routes and which page or child is current.
 * Back only changes the list being browsed.
 *
 * Markup:
 *   <aside class="sidebar" data-sidebar-levels data-level="1">
 *     <div class="panel-title-row">
 *       <div class="sidebar-heading">
 *         <div class="sidebar-heading-title">…</div>
 *         <button type="button" class="sidebar-item" data-sidebar-back>…</button>
 *       </div>
 *     </div>
 *     <div class="sidebar-levels">
 *       <div class="sidebar-track">
 *         <nav class="sidebar-nav" data-sidebar-list="root">…</nav>
 *         <nav class="sidebar-nav" data-sidebar-list="projects">…</nav>
 *       </div>
 *     </div>
 *   </aside>
 *
 * show(root, id, { focus }) shows that list. show(root, 'root') goes back.
 */
(function () {
  function setInert(el, on) {
    if (!el) return;
    if (on) el.setAttribute('inert', '');
    else el.removeAttribute('inert');
  }

  function listEl(root, id) {
    if (!root || !id) return null;
    return root.querySelector('[data-sidebar-list="' + id + '"]');
  }

  function currentList(root) {
    if (!root) return 'root';
    if (root.getAttribute('data-level') === '2') {
      var child = root.querySelector('[data-sidebar-list]:not([data-sidebar-list="root"])');
      return (child && child.getAttribute('data-sidebar-list')) || 'root';
    }
    return 'root';
  }

  function focusActive(list) {
    if (!list) return;
    var item =
      list.querySelector('.sidebar-item.is-active, .sidebar-item[aria-current="page"]') ||
      list.querySelector('a.sidebar-item, button.sidebar-item');
    if (!item || typeof item.focus !== 'function') return;
    try {
      item.focus({ preventScroll: true });
    } catch (err) {
      item.focus();
    }
  }

  function applyInert(root, id) {
    var title = root.querySelector('.sidebar-heading-title');
    var back = root.querySelector('[data-sidebar-back]');
    var footer = root.querySelector(':scope > .sidebar-footer');
    var isRoot = id === 'root';
    setInert(title, !isRoot);
    setInert(back, isRoot);
    setInert(footer, !isRoot);
    root.querySelectorAll('[data-sidebar-list]').forEach(function (list) {
      setInert(list, list.getAttribute('data-sidebar-list') !== id);
    });
  }

  function emit(root, id) {
    root.dispatchEvent(
      new CustomEvent('basement-sidebar-levels', {
        bubbles: true,
        detail: { id: id },
      }),
    );
  }

  function show(root, id, options) {
    if (!root) return;
    id = id || 'root';
    var target = id === 'root' ? listEl(root, 'root') : listEl(root, id);
    if (id !== 'root' && !target) return;
    var focus = !options || options.focus !== false;
    var level = id === 'root' ? 1 : 2;
    root.setAttribute('data-level', String(level));
    applyInert(root, id);
    if (focus) focusActive(target || listEl(root, 'root'));
  }

  function wire(root) {
    if (!root || root.__basementSidebarLevels) return;
    root.__basementSidebarLevels = true;
    if (!root.getAttribute('data-level')) {
      show(root, 'root', { focus: false });
    } else {
      applyInert(root, currentList(root));
    }
    root.addEventListener('click', function (event) {
      var back = event.target.closest('[data-sidebar-back]');
      if (!back || !root.contains(back)) return;
      event.preventDefault();
      show(root, 'root');
      emit(root, 'root');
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
      applyInert(el, currentList(el));
    });
  }

  window.BasementSidebarLevels = {
    init: init,
    wire: wire,
    refresh: refresh,
    show: show,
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
