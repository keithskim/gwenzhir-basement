/**
 * Chat log follow-latest, and a screen frame that keeps the last field
 * reachable when the visual viewport shrinks (software keyboard).
 *
 * Opt in with `.chat-log[data-follow-latest]` or `.chat[data-follow-latest]`.
 * Screen frames: `.screen` with `.screen-body` and a bottom `.screen-bar`.
 */
(function () {
  var THRESHOLD = 48;

  function logOf(el) {
    if (!el) return null;
    if (el.classList && el.classList.contains('chat-log')) return el;
    return el.querySelector && el.querySelector('.chat-log');
  }

  function nearBottom(log) {
    return log.scrollHeight - log.scrollTop - log.clientHeight <= THRESHOLD;
  }

  function scrollToEnd(log) {
    log.scrollTop = log.scrollHeight;
  }

  function wireLog(log) {
    if (!log || log.__basementFollowLatest) return;
    log.__basementFollowLatest = true;
    log.__basementFollowPinned = nearBottom(log) || log.scrollTop === 0;
    if (log.__basementFollowPinned) scrollToEnd(log);
    log.addEventListener(
      'scroll',
      function () {
        log.__basementFollowPinned = nearBottom(log);
      },
      { passive: true },
    );
    if (typeof MutationObserver === 'function') {
      log.__basementFollowMut = new MutationObserver(function () {
        if (log.__basementFollowPinned) scrollToEnd(log);
      });
      log.__basementFollowMut.observe(log, { childList: true, subtree: true });
    }
    if (typeof ResizeObserver === 'function') {
      log.__basementFollowResize = new ResizeObserver(function () {
        if (log.__basementFollowPinned) scrollToEnd(log);
      });
      log.__basementFollowResize.observe(log);
    }
  }

  function refreshLog(log) {
    if (!log) return;
    if (!log.__basementFollowLatest) wireLog(log);
    if (log.__basementFollowPinned) scrollToEnd(log);
  }

  function destroyLog(log) {
    if (!log) return;
    if (log.__basementFollowMut) {
      log.__basementFollowMut.disconnect();
      log.__basementFollowMut = null;
    }
    if (log.__basementFollowResize) {
      log.__basementFollowResize.disconnect();
      log.__basementFollowResize = null;
    }
    log.__basementFollowLatest = false;
  }

  function applyViewport() {
    var vv = window.visualViewport;
    var inset = 0;
    var height = window.innerHeight;
    if (vv) {
      height = vv.height;
      inset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    }
    document.documentElement.style.setProperty('--visual-viewport-height', height + 'px');
    document.documentElement.style.setProperty('--keyboard-inset', inset + 'px');
  }

  function scrollFocusedIntoScreen(event) {
    var el = event.target;
    if (!el || !el.closest) return;
    var screen = el.closest('.screen, .chat');
    if (!screen) return;
    var body = screen.querySelector('.screen-body, .chat-log') || screen;
    if (typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    if (body && body !== el && typeof body.scrollTop === 'number') {
      var er = el.getBoundingClientRect();
      var br = body.getBoundingClientRect();
      if (er.bottom > br.bottom) body.scrollTop += er.bottom - br.bottom + 8;
      if (er.top < br.top) body.scrollTop -= br.top - er.top + 8;
    }
  }

  function logsIn(root) {
    var found = [];
    if (root && root.classList && root.classList.contains('chat-log')) found.push(root);
    var scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll('.chat-log[data-follow-latest], .chat[data-follow-latest] .chat-log').forEach(function (log) {
      if (found.indexOf(log) === -1) found.push(log);
    });
    return found;
  }

  function init(root) {
    logsIn(root).forEach(wireLog);
    applyViewport();
  }

  function refresh(root) {
    logsIn(root).forEach(refreshLog);
    applyViewport();
  }

  window.BasementMessages = {
    init: init,
    refresh: refresh,
    destroy: destroyLog,
    follow: function (log) {
      log = logOf(log);
      if (!log) return;
      log.setAttribute('data-follow-latest', '');
      wireLog(log);
      log.__basementFollowPinned = true;
      scrollToEnd(log);
    },
  };

  function observeLateMounts() {
    if (window.__basementMessagesObserve || typeof MutationObserver !== 'function') return;
    window.__basementMessagesObserve = true;
    var observer = new MutationObserver(function () {
      init(document);
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', applyViewport);
    window.visualViewport.addEventListener('scroll', applyViewport);
  }
  window.addEventListener('resize', applyViewport);
  document.addEventListener('focusin', scrollFocusedIntoScreen);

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
