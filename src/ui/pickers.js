'use strict';

// Both surfaces live directly inside the panel, above its scrollable editor.
function bindPanelPickers(root) {
  const byId = id => root.getElementById(id);
  const panel = byId('panel');
  const source = byId('resolutionSelect');
  const sizeButton = byId('resolutionButton');
  const menu = byId('resolutionMenu');
  const colors = [byId('textColor'), byId('strokeColor')];
  const picker = byId('colorPicker');
  const hex = byId('colorHex');
  const channels = [...picker.querySelectorAll('input[type="range"]')];
  const doc = panel.ownerDocument;
  const view = doc.defaultView;
  let anchor = null;
  let surface = null;
  let listeners;
  let observer;
  let highlighted = -1;

  function close(restoreFocus = false) {
    if (!anchor) return;
    const previous = anchor;
    listeners.abort();
    observer?.disconnect();
    surface.hidden = true;
    previous.setAttribute('aria-expanded', 'false');
    previous.removeAttribute('aria-activedescendant');
    anchor = null;
    surface = null;
    if (restoreFocus) previous.focus({ preventScroll: true });
  }

  function position() {
    const frame = panel.getBoundingClientRect();
    const rect = anchor.getBoundingClientRect();
    const scrollArea = anchor.closest('#editorSettingsScroll')?.getBoundingClientRect();
    if (anchor.disabled || (scrollArea?.height && (rect.bottom <= scrollArea.top || rect.top >= scrollArea.bottom))) {
      close();
      return;
    }
    const gap = 4;
    const top = Math.max(0, frame.top) + gap;
    const bottom = Math.min(view.innerHeight, frame.bottom) - gap;
    const left = Math.max(0, frame.left) + gap;
    const right = Math.min(view.innerWidth, frame.right) - gap;
    surface.style.width = `${Math.min(right - left, surface === menu ? rect.width : 224)}px`;
    const below = bottom - rect.bottom - gap;
    const above = rect.top - top - gap;
    const upwards = below < surface.scrollHeight + 2 && above > below;
    surface.style.maxHeight = `${Math.max(0, upwards ? above : below)}px`;
    const x = Math.max(left, Math.min(rect.left, right - surface.offsetWidth));
    const y = upwards ? rect.top - gap - surface.offsetHeight : rect.bottom + gap;
    surface.style.left = `${x - frame.left - panel.clientLeft}px`;
    surface.style.top = `${y - frame.top - panel.clientTop}px`;
  }

  function open(button, popup) {
    close();
    anchor = button;
    surface = popup;
    popup.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    listeners = new view.AbortController();
    const capture = { capture: true, signal: listeners.signal };
    function outside(event) {
      const path = event.composedPath();
      if (!path.includes(button) && !path.includes(popup)) close();
    }
    doc.addEventListener('pointerdown', outside, capture);
    doc.addEventListener('focusin', outside, capture);
    root.addEventListener('scroll', event => {
      if (!popup.contains(event.target)) position();
    }, capture);
    view.addEventListener('resize', position, capture);
    root.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      close(true);
    }, capture);
    if (view.ResizeObserver) {
      observer = new view.ResizeObserver(() => {
        if (anchor !== button) return;
        if (!button.getClientRects().length || button.disabled) close();
        else position();
      });
      observer.observe(panel);
      observer.observe(button);
    }
    position();
  }

  function highlight(index) {
    highlighted = Math.max(0, Math.min(index, menu.children.length - 1));
    for (const [i, row] of [...menu.children].entries()) row.classList.toggle('highlighted', i === highlighted);
    const row = menu.children[highlighted];
    if (!row) return;
    sizeButton.setAttribute('aria-activedescendant', row.id);
    if (row.offsetTop < menu.scrollTop) menu.scrollTop = row.offsetTop;
    else if (row.offsetTop + row.offsetHeight > menu.scrollTop + menu.clientHeight) {
      menu.scrollTop = row.offsetTop + row.offsetHeight - menu.clientHeight;
    }
  }

  function renderSize() {
    sizeButton.textContent = source.selectedOptions[0]?.textContent || '--';
    if (surface !== menu) return;
    menu.replaceChildren(...[...source.options].map((option, index) => {
      const row = doc.createElement('div');
      row.id = `resolutionOption${index}`;
      row.setAttribute('role', 'option');
      row.setAttribute('aria-selected', String(option.selected));
      row.textContent = option.textContent;
      return row;
    }));
    position();
    highlight(source.selectedIndex);
  }

  function openSize() {
    if (!source.options.length || source.disabled) return;
    open(sizeButton, menu);
    renderSize();
  }

  function chooseSize(index) {
    close(true);
    if (source.disabled || !source.options[index] || index === source.selectedIndex) return;
    source.selectedIndex = index;
    for (const type of ['input', 'change']) source.dispatchEvent(new view.Event(type, { bubbles: true }));
  }

  sizeButton.addEventListener('click', () => surface === menu ? close() : openSize());
  sizeButton.addEventListener('keydown', event => {
    const key = event.key;
    if (key === 'Tab') { close(); return; }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(key)) return;
    event.preventDefault();
    event.stopPropagation();
    if (surface !== menu) {
      openSize();
      if (key !== 'Home' && key !== 'End') return;
    }
    if (key === 'Enter' || key === ' ') chooseSize(highlighted);
    else if (key === 'Home') highlight(0);
    else if (key === 'End') highlight(menu.children.length - 1);
    else highlight(highlighted + (key === 'ArrowDown' ? 1 : -1));
  });
  menu.addEventListener('pointerover', event => {
    const row = event.target.closest('[role="option"]');
    if (row) highlight([...menu.children].indexOf(row));
  });
  menu.addEventListener('pointerdown', event => event.preventDefault());
  menu.addEventListener('click', event => {
    const row = event.target.closest('[role="option"]');
    if (row) chooseSize([...menu.children].indexOf(row));
  });
  new view.MutationObserver(renderSize).observe(source, { childList: true, subtree: true, characterData: true });
  source.addEventListener('input', renderSize);
  source.addEventListener('change', renderSize);
  renderSize();

  function syncColors() {
    for (const button of colors) button.style.setProperty('--picked-color', button.value);
    if (surface !== picker) return;
    const rawValue = String(anchor.value || '');
    const value = /^#[0-9a-f]{6}$/i.test(rawValue) ? rawValue : '#000000';
    picker.style.setProperty('--picked-color', value);
    hex.value = value.toUpperCase();
    const rgb = channels.map((_, i) => parseInt(value.slice(1 + 2 * i, 3 + 2 * i), 16));
    channels.forEach((channel, i) => {
      channel.value = rgb[i];
      channel.nextElementSibling.value = rgb[i];
      const endpoint = max => rgb.map((v, j) => i === j ? max : v).join(' ');
      channel.style.setProperty('--range-track', `linear-gradient(to right, rgb(${endpoint(0)}), rgb(${endpoint(255)}))`);
    });
  }

  function applyColor(value) {
    if (surface !== picker || anchor.disabled || anchor.value === value) return;
    anchor.value = value;
    anchor.dispatchEvent(new view.Event('input', { bubbles: true }));
    syncColors();
  }

  for (const button of colors) {
    button.addEventListener('click', () => {
      if (anchor === button) { close(); return; }
      open(button, picker);
      picker.setAttribute('aria-label', button.getAttribute('aria-label'));
      syncColors();
      hex.focus({ preventScroll: true });
      hex.select();
    });
  }
  for (const channel of channels) {
    channel.addEventListener('input', () => {
      applyColor('#' + channels.map(input => Number(input.value).toString(16).padStart(2, '0')).join(''));
    });
  }
  hex.addEventListener('input', () => {
    const match = /^#?([a-f0-9]{6})$/i.exec(hex.value);
    if (match) applyColor('#' + match[1].toLowerCase());
  });
  hex.addEventListener('blur', syncColors);
  picker.addEventListener('keydown', event => {
    if (event.key === 'Enter' || (event.key === 'Tab' && (event.shiftKey ? event.target === hex : event.target === channels.at(-1)))) {
      if (event.key === 'Enter') event.preventDefault();
      close(true);
    }
  });
  syncColors();
  return { close, syncColors };
}

module.exports = { bindPanelPickers };
