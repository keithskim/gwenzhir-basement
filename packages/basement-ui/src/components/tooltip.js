/**
 * Wire `.tooltip` triggers through BasementFloat (hover / keyboard focus / Escape).
 * Pointer click focus does not keep the tip open — only :hover and :focus-visible do.
 * `data-tooltip-tap` on the root is for a help trigger that has no action of its own:
 * a tap opens the tip, and a second tap or a tap elsewhere closes it. It opens above, clear of
 * the description that usually sits under the label.
 * Marks wired roots with data-basement-float="tooltip" so CSS hover does not double-show.
 */
(function () {
  function wireTooltip(el) {
    if (el.dataset.basementFloat) return;
    var trigger = el.querySelector('.tooltip-trigger');
    var content = el.querySelector('.tooltip-content');
    if (!trigger || !content) return;
    if (!window.BasementFloat) return;

    el.dataset.basementFloat = 'tooltip';
    ['2xs', 'xs', 's', 'm', 'l'].forEach(function (size) {
      if (el.classList.contains('tooltip--' + size)) {
        content.classList.add('tooltip-content--' + size);
      }
    });
    var tap = el.hasAttribute('data-tooltip-tap');
    var open = false;
    var openAtPress = false;
    var hideTimer = 0;

    var pressOutside = function (event) {
      if (!trigger.contains(event.target) && !content.contains(event.target)) hide();
    };

    var show = function () {
      clearTimeout(hideTimer);
      if (open) return;
      open = true;
      if (tap) document.addEventListener('pointerdown', pressOutside);
      window.BasementFloat.open({
        anchor: trigger,
        panel: content,
        mode: 'tooltip',
        placement: tap ? 'top' : 'bottom',
        onClose: function () {
          open = false;
          document.removeEventListener('pointerdown', pressOutside);
        },
      });
    };

    var hide = function () {
      clearTimeout(hideTimer);
      if (!open) return;
      open = false;
      window.BasementFloat.close(content);
    };

    var shouldStayOpen = function () {
      return (
        trigger.matches(':hover') ||
        content.matches(':hover') ||
        trigger.matches(':focus-visible') ||
        (content.contains(document.activeElement) &&
          document.activeElement &&
          document.activeElement.matches(':focus-visible'))
      );
    };

    var scheduleHide = function () {
      clearTimeout(hideTimer);
      hideTimer = setTimeout(function () {
        if (shouldStayOpen()) return;
        hide();
      }, 80);
    };

    trigger.addEventListener('mouseenter', show);
    trigger.addEventListener('focus', function () {
      // Defer so :focus-visible is resolved (skip click-induced focus).
      requestAnimationFrame(function () {
        if (trigger.matches(':focus-visible')) show();
      });
    });
    // Touch fires mouseenter before click, so the press records what the tap started from.
    trigger.addEventListener('pointerdown', function (event) {
      openAtPress = open && event.pointerType !== 'mouse';
    });
    trigger.addEventListener('click', function () {
      if (tap) {
        if (openAtPress) hide();
        else show();
        openAtPress = false;
        return;
      }
      // Selected / pressed toggles keep focus; dismiss tip for pointer users.
      requestAnimationFrame(function () {
        if (!trigger.matches(':focus-visible')) hide();
      });
    });
    content.addEventListener('mouseenter', function () {
      clearTimeout(hideTimer);
    });
    trigger.addEventListener('mouseleave', scheduleHide);
    content.addEventListener('mouseleave', scheduleHide);
    trigger.addEventListener('blur', scheduleHide);
  }

  function init(root) {
    var scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll('.tooltip').forEach(wireTooltip);
  }

  window.BasementTooltip = { init: init, wire: wireTooltip };

  function observeLateMounts() {
    if (window.__basementTooltipObserve || typeof MutationObserver !== 'function') return;
    window.__basementTooltipObserve = true;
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

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape' || !window.BasementFloat) return;
    document.querySelectorAll('.tooltip-content.is-float-open').forEach(function (panel) {
      window.BasementFloat.close(panel);
    });
  });
})();
