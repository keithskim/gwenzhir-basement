/**
 * List/detail workspace. The app owns which row is selected.
 * At a narrow container the detail pane replaces the list; Back restores
 * focus to the row that opened it. Resize keeps the selected row.
 */
(function () {
  function isNarrow(root) {
    return root.getBoundingClientRect().width < 40 * 16;
  }

  function selectedRow(root) {
    return root.querySelector('.workspace-list [aria-current="true"], .workspace-list .is-active, .workspace-list [aria-selected="true"]');
  }

  function sync(root) {
    if (!root) return;
    var detailOpen = root.classList.contains('is-detail-open');
    var narrow = isNarrow(root);
    root.classList.toggle('is-workspace-narrow', narrow);
    var list = root.querySelector('.workspace-list');
    var detail = root.querySelector('.workspace-detail');
    if (!list || !detail) return;
    var active = document.activeElement;
    var focusInList = !!(active && list.contains(active));
    if (narrow && detailOpen) {
      list.setAttribute('inert', '');
      list.setAttribute('aria-hidden', 'true');
      detail.removeAttribute('inert');
      detail.removeAttribute('aria-hidden');
      if (focusInList || root.__basementWorkspaceFocusLost || !visibleFocus(active)) focusDetail(detail);
    } else {
      list.removeAttribute('inert');
      list.removeAttribute('aria-hidden');
      if (narrow && !detailOpen) {
        detail.setAttribute('aria-hidden', 'true');
      } else {
        detail.removeAttribute('inert');
        detail.removeAttribute('aria-hidden');
      }
      if (root.__basementWorkspaceListScroll != null) list.scrollTop = root.__basementWorkspaceListScroll;
      var lost = root.__basementWorkspaceFocusLost || (active && root.contains(active) && !visibleFocus(active));
      if (lost) {
        var row = root.__basementWorkspaceRow || selectedRow(root);
        if (row && typeof row.focus === 'function') row.focus({ preventScroll: true });
      }
    }
    root.__basementWorkspaceFocusLost = false;
  }

  function visibleFocus(el) {
    return !!(el && el.isConnected && !el.closest('[inert]') && el.getClientRects().length);
  }

  function focusDetail(detail) {
    var heading = detail.querySelector('[data-workspace-focus]') || detail.querySelector('h2') || detail.querySelector('[data-workspace-back]');
    if (!heading || typeof heading.focus !== 'function') return;
    if (!heading.hasAttribute('tabindex') && heading.tagName !== 'BUTTON' && heading.tagName !== 'A') {
      heading.setAttribute('tabindex', '-1');
    }
    heading.focus({ preventScroll: true });
  }

  function openDetail(root, row) {
    if (!root) return;
    if (row) root.__basementWorkspaceRow = row;
    root.classList.add('is-detail-open');
    sync(root);
    if (isNarrow(root)) focusDetail(root.querySelector('.workspace-detail'));
  }

  function closeDetail(root) {
    if (!root) return;
    root.classList.remove('is-detail-open');
    sync(root);
    var row = root.__basementWorkspaceRow || selectedRow(root);
    if (row && typeof row.focus === 'function') row.focus();
  }

  function wire(root) {
    if (!root || root.__basementWorkspace) return;
    root.__basementWorkspace = true;
    root.addEventListener('focusin', function (event) {
      root.__basementWorkspaceHadFocus = true;
      if (event.target && root.contains(event.target)) root.__basementWorkspaceFocusEl = event.target;
    });
    root.addEventListener('focusout', function () {
      window.setTimeout(function () {
        if (!root.contains(document.activeElement)) root.__basementWorkspaceFocusLost = !!root.__basementWorkspaceHadFocus;
      }, 0);
    });
    var listEl = root.querySelector('.workspace-list');
    if (listEl) {
      listEl.addEventListener(
        'scroll',
        function () {
          if (listEl.clientHeight > 0) root.__basementWorkspaceListScroll = listEl.scrollTop;
        },
        { passive: true },
      );
    }
    root.addEventListener('click', function (event) {
      var back = event.target.closest('[data-workspace-back]');
      if (back && root.contains(back)) {
        closeDetail(root);
        return;
      }
      var row = event.target.closest('.workspace-list [data-workspace-row], .workspace-list .workspace-row');
      if (row && root.contains(row)) {
        root.querySelectorAll('.workspace-list [data-workspace-row], .workspace-list .workspace-row').forEach(function (el) {
          el.classList.toggle('is-active', el === row);
          if (el.hasAttribute('aria-current') || el === row) {
            el.setAttribute('aria-current', el === row ? 'true' : 'false');
          }
        });
        openDetail(root, row);
      }
    });
    if (typeof ResizeObserver !== 'undefined') {
      root.__basementWorkspaceObs = new ResizeObserver(function () {
        var active = document.activeElement;
        var keep = active && root.contains(active) ? active : null;
        var list = root.querySelector('.workspace-list');
        if (list && list.clientHeight > 0) root.__basementWorkspaceListScroll = list.scrollTop;
        if (root.__basementWorkspaceHadFocus && !root.contains(document.activeElement)) {
          root.__basementWorkspaceFocusLost = true;
        }
        sync(root);
        if (list && root.__basementWorkspaceListScroll != null) list.scrollTop = root.__basementWorkspaceListScroll;
        if (keep && typeof keep.focus === 'function' && visibleFocus(keep)) {
          try {
            keep.focus({ preventScroll: true });
          } catch (err) {
            keep.focus();
          }
        }
      });
      root.__basementWorkspaceObs.observe(root);
    }
    sync(root);
  }

  function init(root) {
    var scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll('.workspace').forEach(wire);
  }

  window.BasementWorkspace = {
    init: init,
    wire: wire,
    refresh: function (root) {
      init(root);
      var scope = root && root.querySelectorAll ? root : document;
      scope.querySelectorAll('.workspace').forEach(sync);
    },
    open: openDetail,
    close: closeDetail,
  };

  function observeLateMounts() {
    if (window.__basementWorkspaceObserve || typeof MutationObserver !== 'function') return;
    window.__basementWorkspaceObserve = true;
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
