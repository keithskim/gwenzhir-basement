/**
 * Overflow-safe floating panels — portal to body with flip/shift placement.
 * `placement` is `bottom` (default), `top`, `end`, or `start`.
 * `top` prefers the side above the anchor and flips only when that side cannot fit.
 * Dialog mode locks nested scroll parents and re-places on page scroll/resize;
 * if the anchor leaves the clamp box, the panel closes. Tooltip mode closes on scroll.
 */
(function () {
  var floatState = new WeakMap();
  var openFloatPanels = new Set();
  var FLOAT_GAP = 8;
  var FLOAT_MARGIN = 8;

  function scrollParents(el) {
    var out = [];
    for (var n = el && el.parentElement; n && n !== document.documentElement; n = n.parentElement) {
      var s = getComputedStyle(n);
      if (/(auto|scroll|overlay)/.test(s.overflow + s.overflowY + s.overflowX)) {
        out.push(n);
      }
    }
    return out;
  }

  /** Viewport box, optionally tightened to [data-float-boundary] around the anchor. */
  function clampBox(anchor) {
    var left = FLOAT_MARGIN;
    var top = FLOAT_MARGIN;
    var right = window.innerWidth - FLOAT_MARGIN;
    var bottom = window.innerHeight - FLOAT_MARGIN;
    var boundary =
      anchor && anchor.closest ? anchor.closest('[data-float-boundary]') : null;
    if (boundary) {
      var br = boundary.getBoundingClientRect();
      left = Math.max(left, br.left + FLOAT_MARGIN);
      top = Math.max(top, br.top + FLOAT_MARGIN);
      right = Math.min(right, br.right - FLOAT_MARGIN);
      bottom = Math.min(bottom, br.bottom - FLOAT_MARGIN);
    }
    return { left: left, top: top, right: right, bottom: bottom };
  }

  function place(anchor, panel) {
    panel.style.position = 'fixed';
    panel.style.visibility = 'hidden';
    panel.style.left = '0';
    panel.style.top = '0';
    // Measure natural size, then shrink to the side that keeps the panel
    // adjacent to the anchor (never slide over the trigger when space tightens).
    panel.style.maxHeight = '';
    panel.style.overflowY = '';
    var ar = anchor.getBoundingClientRect();
    var pr = panel.getBoundingClientRect();
    var pw = pr.width;
    var naturalH = Math.max(pr.height, panel.scrollHeight);
    var box = clampBox(anchor);
    var state = floatState.get(panel);
    var align = (state && state.align) || 'start';
    var placement = (state && state.placement) || 'bottom';
    var shrinkable = panel.classList.contains('menu') || panel.classList.contains('popover-panel');

    if (placement === 'end' || placement === 'start') {
      var rtl = getComputedStyle(anchor).direction === 'rtl';
      var preferEnd = placement === 'end';
      if (rtl) preferEnd = !preferEnd;
      var spaceEnd = Math.max(0, box.right - (ar.right + FLOAT_GAP));
      var spaceStart = Math.max(0, ar.left - FLOAT_GAP - box.left);
      var useEnd;
      if (preferEnd) {
        if (pw <= spaceEnd) useEnd = true;
        else if (pw <= spaceStart) useEnd = false;
        else useEnd = spaceEnd >= spaceStart;
      } else if (pw <= spaceStart) {
        useEnd = false;
      } else if (pw <= spaceEnd) {
        useEnd = true;
      } else {
        useEnd = spaceEnd >= spaceStart;
      }
      var availH = Math.max(0, box.bottom - box.top);
      if (shrinkable && availH > 0 && naturalH > availH) {
        panel.style.maxHeight = Math.floor(availH) + 'px';
        panel.style.overflowY = 'auto';
        pr = panel.getBoundingClientRect();
        pw = pr.width;
        naturalH = pr.height;
      }
      var ph = shrinkable ? panel.getBoundingClientRect().height : naturalH;
      var left = useEnd ? ar.right + FLOAT_GAP : ar.left - FLOAT_GAP - pw;
      left = Math.min(left, box.right - pw);
      left = Math.max(box.left, left);
      var top = ar.top;
      if (align === 'end') top = ar.bottom - ph;
      else if (align === 'center') top = ar.top + ar.height / 2 - ph / 2;
      if (top + ph > box.bottom) top = box.bottom - ph;
      if (top < box.top) top = box.top;
      panel.style.top = top + 'px';
      panel.style.left = left + 'px';
      panel.style.zIndex = 'var(--z-float, 1200)';
      panel.style.visibility = '';
      return;
    }

    var spaceBelow = Math.max(0, box.bottom - (ar.bottom + FLOAT_GAP));
    var spaceAbove = Math.max(0, ar.top - FLOAT_GAP - box.top);
    var placeBelow = true;
    if (placement === 'top') {
      if (spaceAbove >= 48 || spaceAbove >= spaceBelow) {
        placeBelow = false;
      } else if (naturalH <= spaceBelow) {
        placeBelow = true;
      } else {
        placeBelow = spaceBelow > spaceAbove;
      }
    } else if (naturalH <= spaceBelow) {
      placeBelow = true;
    } else if (naturalH <= spaceAbove) {
      placeBelow = false;
    } else {
      placeBelow = spaceBelow >= spaceAbove;
    }
    var avail = placeBelow ? spaceBelow : spaceAbove;
    // Menus shrink+scroll. Fixed-layout popups (datetime) flip/shift instead —
    // max-height + overflow breaks their grids.
    if (shrinkable && avail > 0 && naturalH > avail) {
      panel.style.maxHeight = Math.floor(avail) + 'px';
      panel.style.overflowY = 'auto';
      pr = panel.getBoundingClientRect();
      pw = pr.width;
    }
    var ph = shrinkable ? panel.getBoundingClientRect().height : naturalH;
    if (!shrinkable && naturalH > avail && avail > 0) {
      // Still prefer the roomier side; allow painting past the boundary edge
      // rather than covering the anchor or crushing the layout.
      ph = naturalH;
    }
    var top = placeBelow ? ar.bottom + FLOAT_GAP : ar.top - FLOAT_GAP - ph;
    var left = ar.left;
    if (align === 'end') {
      left = ar.right - pw;
    } else if (align === 'center') {
      left = ar.left + ar.width / 2 - pw / 2;
    }
    left = Math.min(left, box.right - pw);
    left = Math.max(box.left, left);
    panel.style.top = top + 'px';
    panel.style.left = left + 'px';
    panel.style.zIndex = 'var(--z-float, 1200)';
    panel.style.visibility = '';
  }

  function schedulePlace(state, anchor, panel) {
    if (state._placeRaf) return;
    state._placeRaf = requestAnimationFrame(function () {
      state._placeRaf = 0;
      if (floatState.has(panel)) place(anchor, panel);
    });
  }

  function open(opts) {
    var anchor = opts.anchor;
    var panel = opts.panel;
    var mode = opts.mode || 'dialog';
    var onClose = opts.onClose || null;
    if (floatState.has(panel)) close(panel);
    var parent = panel.parentNode;
    var next = panel.nextSibling;
    var state = {
      parent: parent,
      next: next,
      mode: mode,
      anchor: anchor,
      locked: [],
      onScroll: null,
      onResize: null,
      onClose: onClose,
      align: opts.align || 'start',
      placement: opts.placement || 'bottom',
      _placeRaf: 0,
    };
    document.body.appendChild(panel);
    panel.hidden = false;
    panel.classList.add('is-float-open');
    floatState.set(panel, state);
    openFloatPanels.add(panel);
    place(anchor, panel);
    if (mode === 'dialog') {
      // Lock nested scrollers so the anchor doesn’t drift under a clipped pane.
      // Document/window scroll is left alone — re-place instead so the panel
      // stays glued to the trigger (Tabs overflow menus, long reference pages).
      scrollParents(anchor).forEach(function (sp) {
        state.locked.push({
          el: sp,
          overflow: sp.style.overflow,
          overflowY: sp.style.overflowY,
          overflowX: sp.style.overflowX,
        });
        sp.style.overflow = 'hidden';
        sp.style.overflowY = 'hidden';
        sp.style.overflowX = 'hidden';
      });
      state.onScroll = function (event) {
        if (!floatState.has(panel)) return;
        // Ignore scrolling inside the panel itself (e.g. tall menus).
        if (event && event.target && event.target.nodeType === 1 && panel.contains(event.target)) return;
        if (!anchor.isConnected) {
          close(panel);
          return;
        }
        var ar = anchor.getBoundingClientRect();
        var box = clampBox(anchor);
        var gone =
          ar.bottom < box.top ||
          ar.top > box.bottom ||
          ar.right < box.left ||
          ar.left > box.right;
        if (gone) {
          close(panel);
          return;
        }
        schedulePlace(state, anchor, panel);
      };
      window.addEventListener('scroll', state.onScroll, true);
    } else {
      state.onScroll = function () {
        close(panel);
      };
      window.addEventListener('scroll', state.onScroll, true);
    }
    state.onResize = function () {
      schedulePlace(state, anchor, panel);
    };
    window.addEventListener('resize', state.onResize);
  }

  function close(panel) {
    var state = floatState.get(panel);
    if (!state) return;
    floatState.delete(panel);
    openFloatPanels.delete(panel);
    if (state._placeRaf) {
      cancelAnimationFrame(state._placeRaf);
      state._placeRaf = 0;
    }
    state.locked.forEach(function (L) {
      L.el.style.overflow = L.overflow;
      L.el.style.overflowY = L.overflowY;
      L.el.style.overflowX = L.overflowX;
    });
    if (state.onScroll) window.removeEventListener('scroll', state.onScroll, true);
    if (state.onResize) window.removeEventListener('resize', state.onResize);
    panel.classList.remove('is-float-open');
    panel.style.position = '';
    panel.style.top = '';
    panel.style.left = '';
    panel.style.zIndex = '';
    panel.style.visibility = '';
    panel.style.maxHeight = '';
    panel.style.overflowY = '';
    if (state.parent) {
      if (state.next && state.next.parentNode === state.parent) {
        state.parent.insertBefore(panel, state.next);
      } else {
        state.parent.appendChild(panel);
      }
    }
    if (state.onClose) state.onClose();
  }

  function closeAll() {
    Array.from(openFloatPanels).forEach(close);
  }

  /* Close popups whose anchor sits inside a modal that is leaving. */
  function closeWithin(root) {
    if (!root) return;
    Array.from(openFloatPanels).forEach(function (panel) {
      var state = floatState.get(panel);
      if (!state || !state.anchor) return;
      if (root === state.anchor || root.contains(state.anchor)) close(panel);
    });
  }

  document.addEventListener('pointerdown', function (event) {
    if (!openFloatPanels.size) return;
    var panels = Array.from(openFloatPanels);
    var hitIndex = -1;
    panels.forEach(function (panel, i) {
      var state = floatState.get(panel);
      if (panel.contains(event.target)) {
        hitIndex = i;
        return;
      }
      if (state && state.anchor && (state.anchor === event.target || state.anchor.contains(event.target))) {
        hitIndex = i;
      }
    });
    panels.forEach(function (panel, i) {
      var state = floatState.get(panel);
      if (!state || state.mode !== 'dialog') return;
      if (hitIndex >= 0 && i <= hitIndex) return;
      close(panel);
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && openFloatPanels.size) {
      closeAll();
    }
  });

  window.BasementFloat = {
    open: open,
    close: close,
    closeAll: closeAll,
    closeWithin: closeWithin,
    place: place,
  };
})();
