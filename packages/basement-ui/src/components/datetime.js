const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

const yearMonthFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
});

function parseDateValue(value) {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

function parseYearMonthValue(value) {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, 1);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDateValue(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

function formatYearMonthValue(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
  ].join('-');
}

function fieldFrom(el) {
  if (!el) return null;
  if (el.classList && (el.classList.contains('datetime-field') || el.classList.contains('datetime'))) {
    if (el.classList.contains('datetime--duration')) {
      return el.querySelector('.datetime-field');
    }
    return el;
  }
  return el.closest ? (el.closest('.datetime-field') || el.closest('.datetime')) : null;
}

function readStoredValue(field) {
  if (!field) return '';
  if (typeof field.value === 'string' && field.dataset.basementDatetimeValue === '1') {
    return field.value;
  }
  return field.getAttribute('data-value') || '';
}

function sameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear()
    && a.getMonth() === b.getMonth()
    && a.getDate() === b.getDate()
  );
}

function sameMonth(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function formatDate(date) {
  return dateFormatter.format(date);
}

function formatYearMonth(date) {
  return yearMonthFormatter.format(date);
}

function useFloat() {
  return Boolean(window.BasementFloat);
}

function getDatetimePopup(field) {
  return field._datetimePopup || field.querySelector('.datetime-popup');
}

function closeAllDatetimes(exceptField) {
  document.querySelectorAll('.datetime-field.is-open, .datetime.is-open').forEach(field => {
    if (field === exceptField) return;
    if (typeof field._closeDatetime === 'function') {
      field._closeDatetime();
      return;
    }
    field.classList.remove('is-open');
    const input = field.querySelector('.datetime-input');
    const popup = getDatetimePopup(field);
    if (input) input.setAttribute('aria-expanded', 'false');
    if (popup) {
      if (useFloat()) window.BasementFloat.close(popup);
      popup.hidden = true;
    }
  });
}

function createNavButton(direction) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn--xs btn--ghost btn--icon datetime-nav';
  button.dataset.nav = direction;
  button.setAttribute(
    'aria-label',
    direction === 'prev' ? 'Previous' : 'Next',
  );
  const icon = document.createElement('i');
  icon.className = `ph ph-caret-${direction === 'prev' ? 'left' : 'right'} icon--m`;
  icon.setAttribute('aria-hidden', 'true');
  button.appendChild(icon);
  return button;
}

function renderDayPopup(field, state) {
  const popup = getDatetimePopup(field);
  const { viewDate, selectedDate } = state;
  const today = new Date();
  const monthStart = startOfMonth(viewDate);
  const startOffset = monthStart.getDay();
  const gridStart = new Date(monthStart);
  gridStart.setDate(gridStart.getDate() - startOffset);

  popup.replaceChildren();

  const header = document.createElement('div');
  header.className = 'datetime-popup-header';
  header.append(
    createNavButton('prev'),
    Object.assign(document.createElement('div'), {
      className: 'datetime-popup-label',
      textContent: yearMonthFormatter.format(viewDate),
    }),
    createNavButton('next'),
  );
  popup.appendChild(header);

  const weekdays = document.createElement('div');
  weekdays.className = 'datetime-weekdays';
  WEEKDAYS.forEach(label => {
    const cell = document.createElement('div');
    cell.className = 'datetime-weekday';
    cell.textContent = label;
    weekdays.appendChild(cell);
  });
  popup.appendChild(weekdays);

  const days = document.createElement('div');
  days.className = 'datetime-days';
  days.setAttribute('role', 'grid');

  for (let index = 0; index < 42; index += 1) {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'datetime-day';
    button.textContent = String(date.getDate());
    button.dataset.date = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-');

    if (date.getMonth() !== viewDate.getMonth()) {
      button.classList.add('datetime-day--outside');
    }
    if (sameDay(date, today)) {
      button.classList.add('is-today');
    }
    if (selectedDate && sameDay(date, selectedDate)) {
      button.classList.add('is-selected');
      button.setAttribute('aria-selected', 'true');
    }

    days.appendChild(button);
  }

  popup.appendChild(days);

  if (useFloat() && floatStateHas(popup)) {
    window.BasementFloat.place(field.querySelector('.datetime-input'), popup);
  }
}

function renderYearMonthPopup(field, state) {
  const popup = getDatetimePopup(field);
  const { viewDate, selectedDate } = state;
  popup.replaceChildren();
  popup.classList.add('datetime-popup--year-month');

  const header = document.createElement('div');
  header.className = 'datetime-popup-header';
  header.append(
    createNavButton('prev'),
    Object.assign(document.createElement('div'), {
      className: 'datetime-popup-label',
      textContent: String(viewDate.getFullYear()),
    }),
    createNavButton('next'),
  );
  popup.appendChild(header);

  const months = document.createElement('div');
  months.className = 'datetime-months';
  months.setAttribute('role', 'grid');

  MONTHS_SHORT.forEach((label, monthIndex) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'datetime-month';
    button.textContent = label;
    button.dataset.month = String(monthIndex);

    const monthDate = new Date(viewDate.getFullYear(), monthIndex, 1);
    if (selectedDate && sameMonth(monthDate, selectedDate)) {
      button.classList.add('is-selected');
      button.setAttribute('aria-selected', 'true');
    }

    months.appendChild(button);
  });

  popup.appendChild(months);

  if (useFloat() && floatStateHas(popup)) {
    window.BasementFloat.place(field.querySelector('.datetime-input'), popup);
  }
}

function floatStateHas(panel) {
  return Boolean(panel && panel.classList.contains('is-float-open'));
}

function storedValueFor(state, date) {
  if (!date) return '';
  return state.variant === 'year-month' ? formatYearMonthValue(date) : formatDateValue(date);
}

function writeStoredValue(field, value) {
  field.dataset.basementDatetimeSilent = '1';
  if (value) field.setAttribute('data-value', value);
  else field.setAttribute('data-value', '');
  try {
    field.value = value;
  } catch (e) {
    /* Host may already define value. */
  }
  field.dataset.basementDatetimeValue = '1';
  delete field.dataset.basementDatetimeSilent;
}

function setFieldValue(field, state, date) {
  state.selectedDate = date;
  const stored = storedValueFor(state, date);
  writeStoredValue(field, stored);
  paintFieldValue(field, state);
}

function paintFieldValue(field, state) {
  const input = field.querySelector('.datetime-input');
  const valueEl = field.querySelector('.datetime-value');
  if (!input || !valueEl) return;
  const date = state.selectedDate;

  if (date) {
    const label = state.variant === 'year-month'
      ? formatYearMonth(date)
      : formatDate(date);
    if (valueEl.textContent !== label) valueEl.textContent = label;
    input.classList.add('has-value');
  } else {
    if (valueEl.textContent !== '') valueEl.textContent = '';
    input.classList.remove('has-value');
  }
}

function applyStoredValue(field, state, raw) {
  const value = raw == null ? '' : String(raw).trim();
  const date = state.variant === 'year-month'
    ? parseYearMonthValue(value)
    : parseDateValue(value);
  state.selectedDate = date;
  if (date) state.viewDate = new Date(date);
  writeStoredValue(field, storedValueFor(state, date));
  paintFieldValue(field, state);
  const popup = getDatetimePopup(field);
  if (popup && field.classList.contains('is-open')) {
    if (state.variant === 'year-month') renderYearMonthPopup(field, state);
    else renderDayPopup(field, state);
  }
}

function closeAllDropdowns(exceptField) {
  if (window.BasementDropdown) {
    window.BasementDropdown.closeAll(exceptField);
    return;
  }
  document.querySelectorAll('.dropdown.is-open, .dropdown-demo.is-open').forEach(demo => {
    if (exceptField && (demo.contains(exceptField) || (demo._dropdownPanel && demo._dropdownPanel.contains(exceptField)))) {
      return;
    }
    demo.classList.remove('is-open');
    const trigger = demo.querySelector('.dropdown-trigger');
    const menu = demo.querySelector('.menu');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
    if (menu) menu.hidden = true;
  });
}

function openField(field, state) {
  closeAllDatetimes(field);
  closeAllDropdowns(field);
  field.classList.add('is-open');
  const input = field.querySelector('.datetime-input');
  const popup = getDatetimePopup(field);
  if (input) input.setAttribute('aria-expanded', 'true');
  if (popup) popup.hidden = false;

  if (state.variant === 'year-month') {
    renderYearMonthPopup(field, state);
  } else {
    renderDayPopup(field, state);
  }

  if (useFloat() && input && popup) {
    window.BasementFloat.open({
      anchor: input,
      panel: popup,
      mode: 'dialog',
      onClose: () => {
        field.classList.remove('is-open');
        if (input) input.setAttribute('aria-expanded', 'false');
        popup.hidden = true;
      },
    });
  }
}

function closeField(field) {
  const popup = getDatetimePopup(field);
  if (useFloat() && popup) {
    window.BasementFloat.close(popup);
  }
  field.classList.remove('is-open');
  const input = field.querySelector('.datetime-input');
  if (input) input.setAttribute('aria-expanded', 'false');
  if (popup) popup.hidden = true;
}

function bindValueProperty(field, state) {
  if (field._datetimeValueBound) return;
  field._datetimeValueBound = true;
  try {
    Object.defineProperty(field, 'value', {
      configurable: true,
      enumerable: true,
      get() {
        return field.getAttribute('data-value') || '';
      },
      set(next) {
        applyStoredValue(field, field._datetimeState || state, next);
      },
    });
  } catch (e) {
    /* Leave a native value alone. */
  }
}

function restoreFieldChrome(field) {
  const state = field._datetimeState;
  if (!state) return;
  const popup = field.querySelector('.datetime-popup');
  if (popup) field._datetimePopup = popup;
  paintFieldValue(field, state);
}

function observeField(field) {
  if (field._datetimeObserver || typeof MutationObserver !== 'function') return;
  field._datetimeObserver = new MutationObserver(() => {
    if (field.dataset.basementDatetimeSilent === '1') return;
    const state = field._datetimeState;
    if (!state) return;
    const attr = field.getAttribute('data-value') || '';
    const current = storedValueFor(state, state.selectedDate);
    if (attr !== current) {
      applyStoredValue(field, state, attr);
      return;
    }
    restoreFieldChrome(field);
  });
  field._datetimeObserver.observe(field, {
    attributes: true,
    attributeFilter: ['data-value'],
    childList: true,
    subtree: true,
    characterData: true,
  });
}

function initDatetimeField(field, variant) {
  const input = field.querySelector('.datetime-input');
  const popup = field.querySelector('.datetime-popup') || field._datetimePopup;
  if (!input || !popup) {
    if (field._datetimeState) restoreFieldChrome(field);
    return;
  }

  if (field._datetimeState) {
    if (field._datetimePopup !== popup) {
      const kept = field.getAttribute('data-value') || storedValueFor(field._datetimeState, field._datetimeState.selectedDate);
      field._datetimeState = null;
      field._datetimePopup = null;
      field._datetimeValueBound = false;
      if (field._datetimeObserver) {
        field._datetimeObserver.disconnect();
        field._datetimeObserver = null;
      }
      field.setAttribute('data-value', kept);
      initDatetimeField(field, variant);
      return;
    }
    restoreFieldChrome(field);
    return;
  }

  field._datetimePopup = popup;

  const initialValue = field.getAttribute('data-value') || '';
  const selectedDate = variant === 'year-month'
    ? parseYearMonthValue(initialValue)
    : parseDateValue(initialValue);

  const state = {
    variant,
    selectedDate,
    viewDate: selectedDate ? new Date(selectedDate) : new Date(),
  };
  field._datetimeState = state;
  bindValueProperty(field, state);

  if (selectedDate) {
    setFieldValue(field, state, selectedDate);
  } else {
    writeStoredValue(field, '');
    paintFieldValue(field, state);
  }

  field._closeDatetime = () => closeField(field);
  observeField(field);

  input.addEventListener('click', event => {
    event.stopPropagation();
    const live = field._datetimeState || state;
    const isOpen = field.classList.contains('is-open');
    if (isOpen) {
      closeField(field);
      return;
    }
    if (live.selectedDate) {
      live.viewDate = new Date(live.selectedDate);
    }
    openField(field, live);
  });

  popup.addEventListener('click', event => {
    event.stopPropagation();
    const live = field._datetimeState || state;

    const navButton = event.target.closest('.datetime-nav');
    if (navButton) {
      event.stopPropagation();
      const direction = navButton.dataset.nav === 'prev' ? -1 : 1;
      if (live.variant === 'year-month') {
        live.viewDate = new Date(
          live.viewDate.getFullYear() + direction,
          live.viewDate.getMonth(),
          1,
        );
        renderYearMonthPopup(field, live);
      } else {
        live.viewDate = new Date(
          live.viewDate.getFullYear(),
          live.viewDate.getMonth() + direction,
          1,
        );
        renderDayPopup(field, live);
      }
      return;
    }

    const dayButton = event.target.closest('.datetime-day');
    if (dayButton) {
      event.stopPropagation();
      const date = parseDateValue(dayButton.dataset.date);
      if (!date) return;
      setFieldValue(field, live, date);
      closeField(field);
      field.dispatchEvent(new Event('change', { bubbles: true }));
      return;
    }

    const monthButton = event.target.closest('.datetime-month');
    if (monthButton) {
      event.stopPropagation();
      const monthIndex = Number(monthButton.dataset.month);
      const date = new Date(live.viewDate.getFullYear(), monthIndex, 1);
      setFieldValue(field, live, date);
      closeField(field);
      field.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
}

function initDatetime(root) {
  if (!root) return;
  if (root.classList.contains('datetime-field') && !root.classList.contains('datetime')) {
    initDatetimeField(root, 'date');
    return;
  }
  if (root.classList.contains('datetime--duration')) {
    root.querySelectorAll('.datetime-field').forEach(field => {
      initDatetimeField(field, 'date');
    });
    return;
  }

  const variant = root.classList.contains('datetime--year-month')
    ? 'year-month'
    : 'date';
  initDatetimeField(root, variant);
}

function initAll(scope) {
  const root = scope && scope.querySelectorAll ? scope : document;
  root.querySelectorAll('.datetime').forEach(initDatetime);
}

function getValue(fieldOrRoot) {
  const field = fieldFrom(fieldOrRoot);
  if (!field) return '';
  return field.getAttribute('data-value') || '';
}

function setValue(fieldOrRoot, value) {
  const field = fieldFrom(fieldOrRoot);
  if (!field) return;
  if (!field._datetimeState) initDatetime(field.closest('.datetime') || field);
  const state = field._datetimeState;
  if (!state) return;
  applyStoredValue(field, state, value);
}

document.addEventListener('click', () => {
  closeAllDatetimes();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeAllDatetimes();
  }
});

window.BasementDatetime = {
  init: initDatetime,
  initAll: initAll,
  closeAll: closeAllDatetimes,
  getValue: getValue,
  setValue: setValue,
};

function observeLateMounts() {
  if (window.__basementDatetimeObserve || typeof MutationObserver !== 'function') return;
  window.__basementDatetimeObserve = true;
  const observer = new MutationObserver(() => {
    initAll(document);
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initAll(document);
    observeLateMounts();
  });
} else {
  initAll(document);
  observeLateMounts();
}
