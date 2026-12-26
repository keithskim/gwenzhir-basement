/**
 * Mark a settings row when its label or control is taller than one line,
 * so that row stays top-aligned. A single line keeps the centered spacing
 * from the stylesheet.
 */
(function () {
  var itemSelector = '.settings-item';

  function controlHeight(item) {
    var list = item.closest('.settings-list') || item;
    var raw = getComputedStyle(list).getPropertyValue('--settings-control-height').trim();
    var probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;visibility:hidden;height:' + (raw || '0px');
    list.appendChild(probe);
    var height = probe.getBoundingClientRect().height;
    probe.remove();
    return height;
  }

  function labelLine(label) {
    var line = parseFloat(getComputedStyle(label).lineHeight);
    return Number.isFinite(line) ? line : label.getBoundingClientRect().height;
  }

  function sync(item) {
    var label = item.querySelector('.settings-item-heading, .field-label');
    var control = item.querySelector('.settings-item-control');
    if (!label || !control) return;
    var tallLabel = label.getBoundingClientRect().height > labelLine(label) + 1;
    var tallControl = control.getBoundingClientRect().height > controlHeight(item) + 1;
    item.classList.toggle('settings-item--tall', tallLabel || tallControl);
  }

  var resizeObserver = typeof ResizeObserver === 'function'
    ? new ResizeObserver(function (entries) {
        for (var i = 0; i < entries.length; i += 1) {
          var target = entries[i].target;
          var item = target.matches(itemSelector) ? target : target.closest(itemSelector);
          if (item) sync(item);
        }
      })
    : null;

  function watch(item) {
    if (!item || item.__basementSettingsItem) return;
    item.__basementSettingsItem = true;
    if (resizeObserver) resizeObserver.observe(item);
    sync(item);
  }

  function scan(root) {
    var scope = root && root.querySelectorAll ? root : document;
    if (scope.matches && scope.matches(itemSelector)) watch(scope);
    scope.querySelectorAll(itemSelector).forEach(watch);
  }

  function start() {
    scan(document);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { scan(document); });
    }
    if (typeof MutationObserver === 'function') {
      new MutationObserver(function (records) {
        for (var i = 0; i < records.length; i += 1) {
          var nodes = records[i].addedNodes;
          for (var j = 0; j < nodes.length; j += 1) {
            if (nodes[j].nodeType === 1) scan(nodes[j]);
          }
        }
      }).observe(document.documentElement, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }

  window.BasementSettingsList = { refresh: scan };
})();
