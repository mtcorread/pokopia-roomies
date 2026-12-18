import { getHabitat, catUrl, getSerebiiUrl } from '../data.js';

export function esc(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function worldToClass(world) {
  const map = {
    'Withered Wasteland': 'wasteland',
    'Bleak Beach': 'beach',
    'Rocky Ridges': 'ridges',
    'Sparkling Skylands': 'skylands',
    'Pallet Town': 'pallet',
    'Bubbly Basin': 'basin',
  };
  return map[world] || 'unassigned';
}

export function habitatBadge(name) {
  const h = getHabitat(name);
  if (!h) return '';
  return `<span class="habitat-badge habitat-${h.toLowerCase()}">${esc(h)}</span>`;
}

// Category tag linking to the Serebii page that lists its items
export function catLink(cat, className, label = cat) {
  return `<a class="${className}" href="${esc(catUrl[cat])}" target="_blank" rel="noopener" title="See items on Serebii">${esc(label)}</a>`;
}

// Pokemon name that opens its Serebii page
export function pokemonNameLink(name) {
  return `<a class="name-link" href="${esc(getSerebiiUrl(name))}" target="_blank" rel="noopener" title="Open on Serebii">${esc(name)}</a>`;
}

export function renderTags(container, items, onRemove) {
  container.innerHTML = items.map((item, i) =>
    `<span class="tag">${esc(item)}<button data-index="${i}">&times;</button></span>`
  ).join('');
  container.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => onRemove(parseInt(btn.dataset.index)));
  });
}
