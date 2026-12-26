/**
 * Panel — left/right chrome with resize handle and optional drawer.
 *
 * Markup:
 *   <div class="panel-host">
 *     <aside id="nav" class="panel panel--left panel--drawer panel--resizable">
 *       …
 *       <button type="button" class="panel-close" aria-label="Close">…</button>
 *       <button type="button" class="panel-resize-handle" aria-label="Resize"></button>
 *     </aside>
 *     <main>
 *       <button type="button" class="panel-toggle panel-toggle--left" data-panel-toggle="nav">…</button>
 *     </main>
 *     <aside id="detail" class="panel panel--right panel--drawer panel--resizable">…</aside>
 *     <div class="panel-backdrop" aria-hidden="true"></div>
 *   </div>
 *
 * Add panel--drawer-full for a host-covering drawer (default is a defined slide-in width).
 * CSS decides docked or drawer and sets --panel-mode on the panel; this file reads it.
 *
 * Add panel--collapsible so the same two buttons also hide and show the panel while it is
 * docked. The script adds is-collapsible to its .panel-toggle buttons, and is-tucked while
 * the docked panel is showing and the button is not needed.
 */
(function () {
  function hostFor(panel) {
    return (
      panel.closest('.panel-host, .app-frame') ||
      panel.parentElement ||
      document.body
    );
  }

  function isRight(panel) {
    return panel.classList.contains('panel--right');
  }

  /* The breakpoints live in CSS. They set --panel-mode, so the script and the layout agree. */
  function isDrawer(panel) {
    return (
      panel.classList.contains('panel--drawer') &&
      getComputedStyle(panel).getPropertyValue('--panel-mode').trim() === 'drawer'
    );
  }

  function isHidden(panel) {
    return isDrawer(panel)
      ? !panel.classList.contains('is-open')
      : panel.classList.contains('is-collapsed');
  }

  function parseCssLength(value, percentBase) {
    if (value == null || value === '') return null;
    var str = String(value).trim();
    var num = parseFloat(str);
    if (Number.isNaN(num)) return null;
    if (str.endsWith('%')) return (num / 100) * percentBase;
    if (str.endsWith('rem')) {
      var root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      return num * root;
    }
    return num;
  }

  function clampPanelWidth(panel, widthPx) {
    var hostW = hostFor(panel).getBoundingClientRect().width;
    var cs = getComputedStyle(panel);
    var min = parseCssLength(cs.getPropertyValue('--panel-min-width'), hostW);
    var max = parseCssLength(cs.getPropertyValue('--panel-max-width'), hostW);
    if (min == null) min = 0;
    if (max == null) max = Infinity;
    max = Math.min(max, hostW);
    return Math.max(min, Math.min(max, widthPx));
  }

  function isCollapsible(panel) {
    return panel.classList.contains('panel--collapsible');
  }

  function targetId(btn, attr) {
    return (btn.getAttribute(attr) || (attr === 'data-panel-toggle' && btn.getAttribute('aria-controls')) || '')
      .replace(/^#/, '');
  }

  /* Buttons outside or inside the panel that name it: data-panel-toggle, -collapse, or -expand. */
  function controlsFor(panel, attr) {
    return Array.prototype.filter.call(document.querySelectorAll('[' + attr + ']'), function (btn) {
      var id = targetId(btn, attr);
      return id ? document.getElementById(id) === panel : btn.closest('.panel') === panel;
    });
  }

  function hideButton(panel) {
    return [panel.querySelector('.panel-close')]
      .concat(controlsFor(panel, 'data-panel-collapse'))
      .filter(isShown)[0];
  }

  function showButton(panel) {
    return controlsFor(panel, 'data-panel-toggle')
      .concat(controlsFor(panel, 'data-panel-expand'))
      .filter(isShown)[0];
  }

  function isShown(el) {
    return !!(el && el.getClientRects().length && !el.closest('[inert]'));
  }

  function focusOn(el) {
    if (!el || typeof el.focus !== 'function') return;
    try {
      el.focus({ preventScroll: true });
    } catch (err) {
      el.focus();
    }
  }

  function syncControls(panel) {
    var hidden = isHidden(panel);
    var tuck = isCollapsible(panel) && !isDrawer(panel) && !hidden;
    var lostFocus = false;
    controlsFor(panel, 'data-panel-toggle').forEach(function (btn) {
      btn.setAttribute('aria-expanded', hidden ? 'false' : 'true');
      if (!btn.classList.contains('panel-toggle')) return;
      btn.classList.toggle('is-collapsible', isCollapsible(panel));
      btn.classList.toggle('is-tucked', tuck);
      if (tuck) {
        if (btn === document.activeElement) lostFocus = true;
        btn.setAttribute('inert', '');
        btn.setAttribute('aria-hidden', 'true');
      } else if (!btn.hasAttribute('data-basement-overlay-inert')) {
        btn.removeAttribute('inert');
        btn.removeAttribute('aria-hidden');
      }
    });
    ['data-panel-collapse', 'data-panel-expand'].forEach(function (attr) {
      controlsFor(panel, attr).forEach(function (btn) {
        btn.setAttribute('aria-expanded', hidden ? 'false' : 'true');
      });
    });
    if (lostFocus) focusOn(hideButton(panel));
  }

  function panelsForHost(host) {
    if (!host) return [];
    return Array.prototype.slice.call(host.querySelectorAll('.panel--drawer')).filter(function (panel) {
      return hostFor(panel) === host;
    });
  }

  function setOverlayInert(el, on) {
    if (!el || el.nodeType !== 1) return;
    if (on) {
      el.setAttribute('inert', '');
      el.setAttribute('data-basement-overlay-inert', '');
    } else if (el.hasAttribute('data-basement-overlay-inert')) {
      el.removeAttribute('data-basement-overlay-inert');
      if (!(el.classList.contains('panel') && isHidden(el))) {
        el.removeAttribute('inert');
      }
    }
  }

  function clearOverlayInert(host) {
    if (!host) return;
    host.querySelectorAll('[data-basement-overlay-inert]').forEach(function (el) {
      setOverlayInert(el, false);
    });
  }

  function overlayKeepers(host, openPanels) {
    var keepers = openPanels.slice();
    host.querySelectorAll('.panel-toggle').forEach(function (btn) {
      if (getComputedStyle(btn).display === 'none') return;
      var panel = document.getElementById(targetId(btn, 'data-panel-toggle'));
      if (panel && hostFor(panel) === host) keepers.push(btn);
    });
    var backdrop = host.querySelector(':scope > .panel-backdrop');
    if (backdrop) keepers.push(backdrop);
    return keepers;
  }

  function nodeContainsKeeper(node, keepers) {
    for (var i = 0; i < keepers.length; i++) {
      if (node === keepers[i] || node.contains(keepers[i])) return true;
    }
    return false;
  }

  function inertNonKeepers(node, keepers) {
    if (!node || node.nodeType !== 1) return;
    if (keepers.indexOf(node) !== -1) return;
    if (nodeContainsKeeper(node, keepers)) {
      Array.prototype.forEach.call(node.children, function (child) {
        inertNonKeepers(child, keepers);
      });
      return;
    }
    setOverlayInert(node, true);
  }

  function syncOverlayInert(host) {
    if (!host) return;
    clearOverlayInert(host);
    var openPanels = panelsForHost(host).filter(function (panel) {
      return panel.classList.contains('is-open') && isDrawer(panel);
    });
    if (!openPanels.length) return;
    var keepers = overlayKeepers(host, openPanels);
    Array.prototype.forEach.call(host.children, function (child) {
      inertNonKeepers(child, keepers);
    });
    var active = document.activeElement;
    if (!active || !host.contains(active) || !active.closest('[inert]')) return;
    var panel = openPanels[0];
    var next =
      (panel && panel.querySelector('.panel-close')) ||
      keepers.filter(function (el) {
        return el.classList && el.classList.contains('panel-toggle');
      })[0] ||
      panel;
    focusOn(next);
  }

  function syncHostOpen(host) {
    if (!host) return;
    var anyOpen = panelsForHost(host).some(function (panel) {
      return panel.classList.contains('is-open');
    });
    host.classList.toggle('is-panel-open', anyOpen);
    syncOverlayInert(host);
  }

  function syncInert(panel) {
    if (!panel) return;
    if (isHidden(panel)) {
      panel.setAttribute('inert', '');
      panel.setAttribute('aria-hidden', 'true');
    } else {
      panel.removeAttribute('inert');
      panel.removeAttribute('aria-hidden');
    }
  }

  /* One drawer at a time in a host. */
  function closeOthers(panel) {
    panelsForHost(hostFor(panel)).forEach(function (other) {
      if (other !== panel && other.classList.contains('is-open') && isDrawer(other)) close(other);
    });
  }

  function open(panel) {
    if (!panel) return;
    if (isDrawer(panel)) closeOthers(panel);
    panel.classList.add('is-open');
    syncInert(panel);
    syncControls(panel);
    syncHostOpen(hostFor(panel));
  }

  function close(panel) {
    if (!panel) return;
    var leaving =
      panel.classList.contains('is-open') && isDrawer(panel) && panel.contains(document.activeElement);
    var active = document.activeElement;
    panel.classList.remove('is-open');
    syncControls(panel);
    syncHostOpen(hostFor(panel));
    if (leaving) moveFocusOut(panel, active);
    syncInert(panel);
  }

  function moveFocusOut(panel, active) {
    var next = showButton(panel);
    if (next) focusOn(next);
    else if (typeof active.blur === 'function') active.blur();
  }

  function setCollapsed(panel, on) {
    var active = document.activeElement;
    var leaving = on && panel.contains(active);
    panel.classList.toggle('is-collapsed', on);
    if (!on) syncInert(panel);
    syncControls(panel);
    if (leaving) moveFocusOut(panel, active);
    if (on) syncInert(panel);
  }

  /* Hide and show act on whichever mode the panel is in. */
  function setHidden(panel, hide) {
    if (!panel) return;
    if (!isDrawer(panel)) setCollapsed(panel, hide);
    else if (hide) close(panel);
    else open(panel);
  }

  function toggleHidden(panel) {
    if (panel) setHidden(panel, !isHidden(panel));
  }

  function toggle(panel) {
    if (!panel) return;
    if (isDrawer(panel) || isCollapsible(panel) || isHidden(panel)) toggleHidden(panel);
  }

  /* A click moves focus to the button that undoes it, even where clicks do not focus buttons. */
  function followFocus(panel, btn) {
    if (!isCollapsible(panel)) return;
    if (isHidden(panel)) focusOn(showButton(panel));
    else if (!isShown(btn) || isDrawer(panel)) focusOn(hideButton(panel));
  }

  function resizeLimits(panel) {
    var hostW = hostFor(panel).getBoundingClientRect().width;
    var cs = getComputedStyle(panel);
    var min = parseCssLength(cs.getPropertyValue('--panel-min-width'), hostW);
    var max = parseCssLength(cs.getPropertyValue('--panel-max-width'), hostW);
    if (min == null) min = 0;
    if (max == null) max = Infinity;
    max = Math.min(max, hostW);
    return { min: min, max: max };
  }

  function keyStepPx() {
    var root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    return root / 2;
  }

  function setPanelWidth(panel, handle, widthPx) {
    var next = clampPanelWidth(panel, widthPx);
    panel.style.width = '';
    panel.style.setProperty('--panel-width', next + 'px');
    if (!isRight(panel)) {
      var frame = panel.closest('.app-frame--nav');
      if (frame) frame.style.setProperty('--panel-width', next + 'px');
    }
    syncResizeAria(panel, handle);
    return next;
  }

  function syncResizeAria(panel, handle) {
    if (!handle) return;
    var limits = resizeLimits(panel);
    handle.setAttribute('role', 'separator');
    handle.setAttribute('aria-orientation', 'vertical');
    handle.setAttribute('aria-valuemin', String(Math.round(limits.min)));
    handle.setAttribute('aria-valuemax', String(Math.round(limits.max)));
    handle.setAttribute('aria-valuenow', String(Math.round(panel.getBoundingClientRect().width)));
  }

  function canResize(panel) {
    return !isDrawer(panel);
  }

  function ensureResizeHandle(panel) {
    var handle = panel.querySelector(':scope > .panel-resize-handle');
    if (handle) return handle;
    handle = document.createElement('button');
    handle.type = 'button';
    handle.className = 'panel-resize-handle';
    handle.setAttribute('aria-label', 'Resize panel');
    panel.appendChild(handle);
    return handle;
  }

  function wireResize(panel) {
    if (!panel || !panel.classList.contains('panel--resizable') || panel.__basementPanelResize) {
      return;
    }
    panel.__basementPanelResize = true;
    var handle = ensureResizeHandle(panel);
    var right = isRight(panel);
    syncResizeAria(panel, handle);

    handle.addEventListener('pointerdown', function (event) {
      if (event.button != null && event.button !== 0) return;
      /* Only block resize when this panel is actually in drawer mode */
      if (!canResize(panel)) return;
      event.preventDefault();
      var startX = event.clientX;
      var startW = panel.getBoundingClientRect().width;
      panel.classList.add('is-resizing');
      handle.setPointerCapture(event.pointerId);

      var onMove = function (ev) {
        var delta = ev.clientX - startX;
        setPanelWidth(panel, handle, startW + (right ? -delta : delta));
      };
      var onUp = function (ev) {
        panel.classList.remove('is-resizing');
        try {
          handle.releasePointerCapture(ev.pointerId);
        } catch (err) {
          /* already released */
        }
        handle.removeEventListener('pointermove', onMove);
        handle.removeEventListener('pointerup', onUp);
        handle.removeEventListener('pointercancel', onUp);
      };

      handle.addEventListener('pointermove', onMove);
      handle.addEventListener('pointerup', onUp);
      handle.addEventListener('pointercancel', onUp);
    });

    handle.addEventListener('keydown', function (event) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (!canResize(panel)) return;
      event.preventDefault();
      var step = keyStepPx();
      var current = panel.getBoundingClientRect().width;
      var delta = event.key === 'ArrowRight' ? step : -step;
      setPanelWidth(panel, handle, current + (right ? -delta : delta));
    });
  }

  /* Crossing the breakpoint swaps one resting pose for another. Skip the slide between them. */
  function settleMode(panel) {
    var mode = isDrawer(panel) ? 'drawer' : 'docked';
    var changed = panel.__basementPanelMode && panel.__basementPanelMode !== mode;
    panel.__basementPanelMode = mode;
    if (!changed) return;
    var backdrop = hostFor(panel).querySelector(':scope > .panel-backdrop');
    var parts = [panel].concat(backdrop || [], controlsFor(panel, 'data-panel-toggle'));
    parts.forEach(function (el) {
      el.classList.add('is-panel-instant');
    });
    requestAnimationFrame(function () {
      parts.forEach(function (el) {
        el.classList.remove('is-panel-instant');
      });
    });
  }

  function wireDrawer(panel) {
    if (!panel || !panel.classList.contains('panel--drawer') || panel.__basementPanelDrawer) {
      return;
    }
    panel.__basementPanelDrawer = true;
    var host = hostFor(panel);

    function syncWide() {
      settleMode(panel);
      var active = document.activeElement;
      var focusInside = !!(active && panel.contains(active));
      if (!isDrawer(panel)) {
        panel.classList.remove('is-open');
        syncInert(panel);
        syncControls(panel);
        syncHostOpen(hostFor(panel));
        if (focusInside && active && typeof active.focus === 'function') {
          try {
            active.focus({ preventScroll: true });
          } catch (err) {
            active.focus();
          }
        }
      } else {
        if (focusInside) {
          closeOthers(panel);
          panel.classList.add('is-open');
        }
        syncInert(panel);
        syncControls(panel);
        syncHostOpen(hostFor(panel));
        if (focusInside && active && typeof active.focus === 'function' && panel.classList.contains('is-open')) {
          try {
            active.focus({ preventScroll: true });
          } catch (err) {
            active.focus();
          }
        }
      }
    }

    if (typeof ResizeObserver !== 'undefined') {
      panel.__basementPanelResizeObs = new ResizeObserver(syncWide);
      panel.__basementPanelResizeObs.observe(host);
    } else {
      panel.__basementPanelOnResize = syncWide;
      window.addEventListener('resize', syncWide);
    }

    var backdrop = host.querySelector(':scope > .panel-backdrop');
    if (backdrop && !backdrop.__basementPanelBackdrop) {
      backdrop.__basementPanelBackdrop = true;
      backdrop.addEventListener('click', function () {
        panelsForHost(host).forEach(close);
      });
    }

    syncWide();
    syncHostOpen(host);
  }

  function wireNavFade(panel) {
    if (!panel || !window.BasementEdgeFade) return;
    panel.querySelectorAll('.sidebar-nav').forEach(function (nav) {
      window.BasementEdgeFade.wire(nav, 'y');
    });
  }

  function wireControls(panel) {
    var found = !panel.__basementPanelControls;
    if (found && !panel.classList.contains('panel--drawer')) syncInert(panel);
    panel.__basementPanelControls = true;

    function onClick(btn, act) {
      if (btn.__basementPanelControl === panel) return;
      btn.__basementPanelControl = panel;
      found = true;
      btn.addEventListener('click', function () {
        if (btn.__basementPanelControl !== panel || !panel.isConnected) return;
        act();
        followFocus(panel, btn);
      });
    }

    panel.querySelectorAll('.panel-close').forEach(function (btn) {
      if (btn.closest('.panel') !== panel) return;
      onClick(btn, function () {
        setHidden(panel, true);
      });
    });
    controlsFor(panel, 'data-panel-toggle').forEach(function (btn) {
      if (!btn.getAttribute('aria-controls') && panel.id) btn.setAttribute('aria-controls', panel.id);
      onClick(btn, function () {
        toggle(panel);
      });
    });
    controlsFor(panel, 'data-panel-collapse').forEach(function (btn) {
      onClick(btn, function () {
        toggleHidden(panel);
      });
    });
    controlsFor(panel, 'data-panel-expand').forEach(function (btn) {
      onClick(btn, function () {
        setHidden(panel, false);
      });
    });

    if (found) syncControls(panel);
  }

  function wire(panel) {
    if (!panel) return;
    wireResize(panel);
    wireControls(panel);
    wireDrawer(panel);
    wireNavFade(panel);
  }

  function refresh(root) {
    var scope = root && root.querySelectorAll ? root : document;
    if (root && root.classList && root.classList.contains('panel')) wireNavFade(root);
    scope.querySelectorAll('.panel').forEach(wireNavFade);
    scope.querySelectorAll('.sidebar-nav').forEach(function (nav) {
      if (window.BasementEdgeFade) window.BasementEdgeFade.wire(nav, 'y');
      if (window.BasementEdgeFade) window.BasementEdgeFade.update(nav, 'y');
    });
  }

  function destroy(panel) {
    if (!panel) return;
    if (panel.classList.contains('is-open')) close(panel);
    if (panel.__basementPanelResizeObs) {
      panel.__basementPanelResizeObs.disconnect();
      panel.__basementPanelResizeObs = null;
    }
    if (panel.__basementPanelOnResize) {
      window.removeEventListener('resize', panel.__basementPanelOnResize);
      panel.__basementPanelOnResize = null;
    }
    panel.__basementPanelDrawer = false;
    panel.__basementPanelResize = false;
  }

  var livePanels = new Set();

  function track(panel) {
    if (panel) livePanels.add(panel);
  }

  function sweepDisconnected() {
    Array.from(livePanels).forEach(function (panel) {
      if (!panel.isConnected) {
        destroy(panel);
        livePanels.delete(panel);
      }
    });
  }

  function init(root) {
    var scope = root && root.querySelectorAll ? root : document;
    sweepDisconnected();
    scope.querySelectorAll('.panel').forEach(function (panel) {
      wire(panel);
      track(panel);
    });
  }

  if (!window.__basementPanelEsc) {
    window.__basementPanelEsc = true;
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      document.querySelectorAll('.panel--drawer.is-open').forEach(close);
    });
  }

  window.BasementPanel = {
    init: init,
    wire: wire,
    refresh: refresh,
    destroy: destroy,
    open: open,
    close: close,
    toggle: toggle,
    collapse: function (panel) {
      setHidden(panel, true);
    },
    expand: function (panel) {
      setHidden(panel, false);
    },
    toggleCollapse: toggleHidden,
  };

  function observeLateMounts() {
    if (window.__basementPanelObserve || typeof MutationObserver !== 'function') return;
    window.__basementPanelObserve = true;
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
