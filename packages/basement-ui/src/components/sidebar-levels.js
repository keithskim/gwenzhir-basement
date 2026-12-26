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
 *         <nav class="sidebar-nav" data-sidebar-list="root">
 *           <a href="/projects" class="sidebar-item" data-sidebar-drill="projects">Projects</a>
 *         </nav>
 *         <nav class="sidebar-nav" data-sidebar-list="projects">…</nav>
 *         <nav class="sidebar-nav" data-sidebar-list="team">…</nav>
 *       </div>
 *     </div>
 *     <div class="sidebar-footer">…</div>
 *   </aside>
 *
 * The footer sits outside the lists, so it stays in place and usable at every level.
 * Any number of child lists share the second level. data-sidebar-drill="id" opens one, and
 * data-sidebar-back returns to the item that opened it. Both send basement-sidebar-levels.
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

  function childLists(root) {
    return Array.prototype.slice.call(
      root.querySelectorAll('[data-sidebar-list]:not([data-sidebar-list="root"])'),
    );
  }

  /* The child list that is not hidden is the one on the second level. */
  function currentList(root) {
    if (!root || root.getAttribute('data-level') !== '2') return 'root';
    var lists = childLists(root);
    var child = lists.filter(function (list) {
      return !list.hidden;
    })[0] || lists[0];
    return (child && child.getAttribute('data-sidebar-list')) || 'root';
  }

  function openerFor(root, id) {
    return root.querySelector('[data-sidebar-list="root"] [data-sidebar-drill="' + id + '"]');
  }

  function focusActive(list, opener) {
    if (!list) return;
    var item =
      opener ||
      list.querySelector('.sidebar-item.is-active, .sidebar-item[aria-current="page"]') ||
      list.querySelector('a.sidebar-item, button.sidebar-item');
    if (!item || typeof item.focus !== 'function') return;
    try {
      item.focus({ preventScroll: true });
    } catch (err) {
      item.focus();
    }
  }

  /* Going back leaves the last child list in place, so it can slide out. */
  function applyLists(root, id) {
    var title = root.querySelector('.sidebar-heading-title');
    var back = root.querySelector('[data-sidebar-back]');
    var isRoot = id === 'root';
    setInert(title, !isRoot);
    setInert(back, isRoot);
    setInert(listEl(root, 'root'), !isRoot);
    childLists(root).forEach(function (list) {
      var current = list.getAttribute('data-sidebar-list') === id;
      setInert(list, !current);
      if (!isRoot) list.hidden = !current;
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
    var opener = id === 'root' ? openerFor(root, currentList(root)) : null;
    root.setAttribute('data-level', id === 'root' ? '1' : '2');
    applyLists(root, id);
    if (focus) focusActive(target, opener);
  }

  function wire(root) {
    if (!root || root.__basementSidebarLevels) return;
    root.__basementSidebarLevels = true;
    if (!root.getAttribute('data-level')) {
      show(root, 'root', { focus: false });
    } else {
      applyLists(root, currentList(root));
    }
    root.addEventListener('click', function (event) {
      var back = event.target.closest('[data-sidebar-back]');
      if (back && root.contains(back)) {
        event.preventDefault();
        show(root, 'root');
        emit(root, 'root');
        return;
      }
      /* A drill item may be a link. The app or the browser still follows it. */
      var drill = event.target.closest('[data-sidebar-drill]');
      if (!drill || !root.contains(drill)) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      var id = drill.getAttribute('data-sidebar-drill');
      if (!listEl(root, id)) return;
      show(root, id);
      emit(root, id);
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
      applyLists(el, currentList(el));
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
