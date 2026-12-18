import { pokemonPrefs, catToPokemon, getHabitat, getFamily, familyLine, getUnderwater } from '../data.js';
import { isOwned, getWorld, addOwned } from '../settings.js';
import { setupAutocomplete } from './autocomplete.js';
import { esc, worldToClass, habitatBadge, catLink, pokemonNameLink } from './helpers.js';
import { switchTab } from './tabs.js';
import { spriteImg } from '../sprites.js';

// Cloud islands have no worlds, so there is none to be missing
function noWorldLabel() {
  return document.body.classList.contains('on-island') ? 'Owned' : 'Owned (no world)';
}

export function showPokemonInfo(name) {
  switchTab('info');
  document.getElementById('info-input').value = name;
  renderPokemonInfo(name);
}

export function showPokemonPopup(name) {
  if (!pokemonPrefs[name]) return;
  const modal = document.getElementById('pokemon-modal');
  const body = document.getElementById('pokemon-modal-body');
  const cats = [...pokemonPrefs[name]].sort();
  const owned = isOwned(name);
  const world = getWorld(name);

  body.innerHTML = `
    <button class="modal-close">&times;</button>
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
      ${spriteImg(name, 'sprite-lg')}
      <h3>${pokemonNameLink(name)}</h3>
    </div>
    <p style="color: var(--text-dim); margin-bottom: 16px; font-size: 14px;">
      Likes ${cats.length} categories
      ${getHabitat(name) ? ` &middot; ${habitatBadge(name)} habitat` : ''}
      ${getUnderwater(name) ? ` &middot; Underwater: ${getUnderwater(name).toLowerCase()}` : ''}
      ${getFamily(name) >= 0 ? ` &middot; Family: ${esc(familyLine(name))}` : ''}
      ${owned ? ` &middot; <span class="owned-marker ${world ? 'world-' + worldToClass(world) : 'world-unassigned'}" style="padding:3px 10px;border-radius:12px;font-size:12px;">${esc(world) || noWorldLabel()}</span>` : ''}
    </p>
    <div class="info-cats">
      ${cats.map(c => {
        return catLink(c, 'info-cat', `${c} (${catToPokemon[c].size})`);
      }).join('')}
    </div>
  `;

  modal.classList.add('open');

  const close = () => modal.classList.remove('open');
  body.querySelector('.modal-close').addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
}

export function renderPokemonInfo(name) {
  const container = document.getElementById('info-results');
  if (!pokemonPrefs[name]) {
    container.innerHTML = `<div class="empty-state">Pokemon not found</div>`;
    return;
  }
  const cats = [...pokemonPrefs[name]].sort();
  const owned = isOwned(name);
  const world = getWorld(name);

  container.innerHTML = `
    <div class="info-card">
      <div style="display:flex;align-items:center;gap:10px;">
        ${spriteImg(name, 'sprite-lg')}
        <h3>${pokemonNameLink(name)}</h3>
      </div>
      <p style="color: var(--text-dim); margin-bottom: 16px;">
        Likes ${cats.length} categories
        ${getHabitat(name) ? ` &middot; ${habitatBadge(name)} habitat` : ''}
        ${getUnderwater(name) ? ` &middot; Underwater: ${getUnderwater(name).toLowerCase()}` : ''}
        ${getFamily(name) >= 0 ? ` &middot; Family: ${esc(familyLine(name))}` : ''}
        ${owned ? ` &middot; <span class="owned-marker ${world ? 'world-' + worldToClass(world) : 'world-unassigned'}" style="padding:3px 10px;border-radius:12px;font-size:12px;">${esc(world) || noWorldLabel()}</span>` : ''}
        ${!owned ? ` &middot; <button class="btn btn-sm btn-success" data-action="add-owned" data-pokemon="${esc(name)}">Add to My Pokemon</button>` : ''}
      </p>
      <div class="info-cats">
        ${cats.map(c => {
          return catLink(c, 'info-cat', `${c} (${catToPokemon[c].size})`);
        }).join('')}
      </div>
    </div>
  `;

  container.querySelector('[data-action="add-owned"]')?.addEventListener('click', () => {
    addOwned(name);
    renderPokemonInfo(name);
  });
}

export function initInfoTab() {
  setupAutocomplete(
    document.getElementById('info-input'),
    document.getElementById('info-autocomplete'),
    (name) => {
      document.getElementById('info-input').value = name;
      renderPokemonInfo(name);
    }
  );
}
