import { pokemonPrefs } from './data.js';

// '' = the offline worlds; each cloud island is a separate collection under its own key.
let STORAGE_KEY = 'pokopia-settings';

export let settings = { owned: {} };

let saveTimeout = null;

// ponytail: numbered islands, no rename/delete. Add when someone needs it.
function initPlace() {
  const select = document.getElementById('place-select');
  const place = Number(localStorage.getItem('pokopia-place')) || 0;
  const count = Math.max(Number(localStorage.getItem('pokopia-islands')) || 1, place);
  select.add(new Option('Offline worlds', 0));
  for (let i = 1; i <= count; i++) select.add(new Option(`Cloud Island ${i}`, i));
  select.add(new Option('+ New Cloud Island', count + 1));
  select.value = place;
  select.addEventListener('change', () => {
    localStorage.setItem('pokopia-place', select.value);
    localStorage.setItem('pokopia-islands', Math.max(count, select.value));
    location.reload();
  });
  if (place) {
    STORAGE_KEY += `:island-${place}`;
    document.body.classList.add('on-island');
  }
}

export function loadSettings() {
  try {
    initPlace();
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      settings = JSON.parse(stored);
    }
    if (!settings.owned) settings.owned = {};
  } catch (e) {
    console.warn('Could not load settings, using defaults');
    settings = { owned: {} };
  }
  updateOwnedBadge();
}

export function saveSettings() {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      showSaveIndicator();
    } catch (e) {
      console.error('Failed to save settings', e);
    }
  }, 300);
}

function showSaveIndicator() {
  const el = document.getElementById('save-indicator');
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 1500);
}

export function addOwned(name, world = '') {
  if (!pokemonPrefs[name]) return;
  settings.owned[name] = { world };
  saveSettings();
  updateOwnedBadge();
}

export function removeOwned(name) {
  delete settings.owned[name];
  saveSettings();
  updateOwnedBadge();
}

export function setWorld(name, world) {
  if (settings.owned[name]) {
    settings.owned[name].world = world;
    saveSettings();
  }
}

export function isOwned(name) {
  return name in settings.owned;
}

export function getWorld(name) {
  return settings.owned[name]?.world || '';
}

export function updateOwnedBadge() {
  const count = Object.keys(settings.owned).length;
  const el = document.getElementById('owned-count-badge');
  if (el) el.textContent = count;
}

export function importSettings(data) {
  if (data && data.owned) {
    settings = data;
    if (!settings.owned) settings.owned = {};
    saveSettings();
    updateOwnedBadge();
  }
}

export function exportSettings() {
  const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'PokemonIOwn.json';
  a.click();
  URL.revokeObjectURL(url);
}
