// Auto mode must place every Pokemon exactly once (it used to duplicate, drop and hang).
import { initData, allPokemon } from '../src/data.js';
import { planWithPool } from '../src/optimizer.js';

initData();
for (const pool of [allPokemon, allPokemon.filter((_, i) => i % 2 === 0)]) {
  const { houses, leftover } = planWithPool(pool, 'auto', true, false);
  const out = [...houses.flat(), ...leftover].sort();
  if (out.join() !== [...pool].sort().join()) throw new Error(`bad plan for ${pool.length} Pokemon`);
}
console.log('ok');
