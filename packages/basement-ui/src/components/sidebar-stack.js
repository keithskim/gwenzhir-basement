/**
 * Drill-in sidebar lists. App owns routes and which pane is current.
 *
 * Markup:
 *   <nav class="sidebar-nav sidebar-stack" data-sidebar-stack>
 *     <div class="sidebar-stack-pane" data-stack-pane="root">
 *       <button type="button" class="sidebar-item" data-sidebar-drill="mail">Mail</button>
 *     </div>
 *     <div class="sidebar-stack-pane" data-stack-pane="mail" hidden>
 *       <button type="button" class="sidebar-item" data-sidebar-back>Back</button>
 *       …
 *     </div>
 *   </nav>
 */
(function () {
  function panes(stack) {
    return Array.prototype.slice.call(stack.querySelectorAll(':scope > .sidebar-stack-pane'));
  }

  function pane(stack, id) {
    return stack.querySelector(':scope > .sidebar-stack-pane[data-stack-pane="' + id + '"]');
  }

  function setPaneState(el, visible) {
    if (!el) return;
    if (visible) {
      el.hidden = false;
      el.removeAttribute('inert');
      el.removeAttribute('aria-hidden');
    } else {
      el.hidden = true;
      el.setAttribute('inert', '');
      el.setAttribute('aria-hidden', 'true');
    }
  }

  function show(stack, id, focusEl) {
    if (!stack) return;
    var next = pane(stack, id) || pane(stack, 'root');
    panes(stack).forEach(function (el) {
      setPaneState(el, el === next);
    });
    stack.setAttribute('data-stack-current', next ? next.getAttribute('data-stack-pane') : 'root');
    var target =
      focusEl ||
      (next && next.querySelector('.sidebar-item, [data-sidebar-back], button, a'));
    if (target && typeof target.focus === 'function') {
      try {
        target.focus({ preventScroll: true });
      } catch (err) {
        target.focus();
      }
    }
  }

  function wire(stack) {
    if (!stack || stack.__basementSidebarStack) return;
    stack.__basementSidebarStack = true;
    if (!stack.getAttribute('data-stack-current')) {
      var current = panes(stack).filter(function (el) {
        return !el.hidden;
      })[0];
      panes(stack).forEach(function (el) {
        setPaneState(el, el === current);
      });
    }
    stack.addEventListener('click', function (event) {
      var drill = event.target.closest('[data-sidebar-drill]');
      if (drill && stack.contains(drill)) {
        var id = drill.getAttribute('data-sidebar-drill');
        stack.__basementSidebarReturn = drill;
        show(stack, id);
        return;
      }
      var back = event.target.closest('[data-sidebar-back]');
      if (back && stack.contains(back)) {
        var restore = stack.__basementSidebarReturn;
        show(stack, 'root', restore);
      }
    });
  }

  function init(root) {
    var scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll('[data-sidebar-stack]').forEach(wire);
  }

  function refresh(root) {
    init(root);
    var scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll('[data-sidebar-stack]').forEach(function (stack) {
      var id = stack.getAttribute('data-stack-current') || 'root';
      var current = pane(stack, id);
      panes(stack).forEach(function (el) {
        setPaneState(el, el === current);
      });
    });
  }

  window.BasementSidebarStack = {
    init: init,
    wire: wire,
    refresh: refresh,
    show: show,
  };

  function observeLateMounts() {
    if (window.__basementSidebarStackObserve || typeof MutationObserver !== 'function') return;
    window.__basementSidebarStackObserve = true;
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
