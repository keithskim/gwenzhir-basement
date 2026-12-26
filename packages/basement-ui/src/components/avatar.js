/**
 * Hide a failed Avatar image so initials or the fallback icon stay visible,
 * and mark a two-letter fallback so it stays inside the smallest sizes.
 * init(root) and refresh(root) wire avatars that appear later.
 */
(function () {
  function imageOf(avatar) {
    return avatar.querySelector(':scope > img, :scope > .avatar-image, :scope > .avatar-photo > img, :scope > .avatar-photo > .avatar-image');
  }

  function failed(img) {
    return img.complete && img.naturalWidth === 0 && !!img.getAttribute('src');
  }

  function hideFailed(img) {
    img.hidden = true;
  }

  function wireImage(img) {
    if (!img || img.__basementAvatar) return;
    img.__basementAvatar = true;
    img.addEventListener('error', function () {
      hideFailed(img);
    });
    if (failed(img)) hideFailed(img);
  }

  function markPairs(scope) {
    var fallbacks = [];
    if (scope.matches && scope.matches('.avatar-fallback')) fallbacks.push(scope);
    if (scope.querySelectorAll) {
      scope.querySelectorAll('.avatar-fallback').forEach(function (fallback) {
        fallbacks.push(fallback);
      });
    }
    fallbacks.forEach(function (fallback) {
      fallback.classList.toggle('avatar-fallback--pair', fallback.textContent.trim().length > 1);
    });
  }

  function init(root) {
    var scope = root && root.querySelectorAll ? root : document;
    markPairs(scope);
    if (scope.matches && scope.matches('.avatar')) wireImage(imageOf(scope));
    scope.querySelectorAll('.avatar').forEach(function (avatar) {
      wireImage(imageOf(avatar));
    });
  }

  function refresh(root) {
    init(root);
  }

  if (typeof MutationObserver === 'function') {
    var observer = new MutationObserver(function (records) {
      records.forEach(function (record) {
        record.addedNodes.forEach(function (node) {
          if (node.nodeType !== 1) return;
          init(node);
        });
      });
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      init(document);
    });
  } else {
    init(document);
  }

  window.BasementAvatar = { init: init, refresh: refresh };
}());
