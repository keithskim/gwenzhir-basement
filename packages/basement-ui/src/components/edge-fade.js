/**
 * Scroll-aware edge fades — mask clipped edges instead of hard-cutting.
 */
(function () {
  function update(el, axis) {
    if (!el) return;
    if (axis === 'y') {
      var maxY = el.scrollHeight - el.clientHeight;
      el.classList.toggle('vfade-t', el.scrollTop > 1);
      el.classList.toggle('vfade-b', el.scrollTop < maxY - 1);
    } else {
      var maxX = el.scrollWidth - el.clientWidth;
      el.classList.toggle('fade-l', el.scrollLeft > 1);
      el.classList.toggle('fade-r', el.scrollLeft < maxX - 1);
    }
  }

  function wire(el, axis) {
    if (!el) return;
    /* Tabs overflow is stack/dropdown — never horizontal scroll masks */
    if (el.classList && el.classList.contains('tabs')) return;
    axis = axis === 'y' ? 'y' : 'x';
    el.classList.add(axis === 'y' ? 'vedge-fade' : 'edge-fade');
    if (!el.__edgeFade) {
      el.__edgeFade = true;
      el.__edgeFadeAxis = axis;
      el.addEventListener(
        'scroll',
        function () {
          update(el, el.__edgeFadeAxis || axis);
        },
        { passive: true },
      );
      if (window.ResizeObserver) {
        el.__edgeFadeResize = new ResizeObserver(function () {
          update(el, el.__edgeFadeAxis || axis);
        });
        el.__edgeFadeResize.observe(el);
      }
      if (typeof MutationObserver === 'function') {
        el.__edgeFadeMut = new MutationObserver(function () {
          update(el, el.__edgeFadeAxis || axis);
        });
        el.__edgeFadeMut.observe(el, { childList: true, subtree: true, characterData: true });
      }
    }
    update(el, axis);
  }

  function refresh(el, axis) {
    if (!el) return;
    axis = axis || el.__edgeFadeAxis || 'x';
    update(el, axis);
  }

  function destroy(el) {
    if (!el) return;
    if (el.__edgeFadeResize) {
      el.__edgeFadeResize.disconnect();
      el.__edgeFadeResize = null;
    }
    if (el.__edgeFadeMut) {
      el.__edgeFadeMut.disconnect();
      el.__edgeFadeMut = null;
    }
    el.__edgeFade = false;
  }

  function wireHeader(scroller, target) {
    if (!scroller || scroller.__headerFade) return;
    scroller.__headerFade = true;
    target = target || scroller;
    var sync = function () {
      target.classList.toggle('scrolled', scroller.scrollTop > 0);
    };
    scroller.addEventListener('scroll', sync, { passive: true });
    sync();
  }

  function init(root) {
    var scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll('.sidebar-nav').forEach(function (nav) {
      wire(nav, 'y');
    });
    scope.querySelectorAll('.chat-attachment-rail, .chat-suggestions--rail').forEach(function (rail) {
      wire(rail, 'x');
    });
    scope.querySelectorAll('.edge-fade, .vedge-fade').forEach(function (el) {
      refresh(el);
    });
  }

  window.BasementEdgeFade = {
    wire: wire,
    update: update,
    refresh: refresh,
    destroy: destroy,
    wireHeader: wireHeader,
    init: init,
  };

  function observeLateMounts() {
    if (window.__basementEdgeFadeObserve || typeof MutationObserver !== 'function') return;
    window.__basementEdgeFadeObserve = true;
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
