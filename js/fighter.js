// Turns a PokéAPI Pokémon into a fighter: pure data, never touches the DOM.

import { formatName } from "./names.js";

export const MOVES_PER_FIGHTER = 4;

// Partial Fisher-Yates on a copy: picks `count` distinct items without changing `items`.
// `random` returns a number in [0, 1), like Math.random; tests pass a fixed sequence.
export function pickRandom(items, count, random = Math.random) {
    const pool = [...items];
    const picked = Math.min(count, pool.length);
    for (let index = 0; index < picked; index++) {
        const swapIndex = index + Math.floor(random() * (pool.length - index));
        [pool[index], pool[swapIndex]] = [pool[swapIndex], pool[index]];
    }
    return pool.slice(0, picked);
}

function getBaseHp(stats) {
    const hpStat = stats.find((entry) => entry.stat.name === "hp");
    if (hpStat === undefined) {
        throw new TypeError("Pokémon data has no hp stat");
    }
    return hpStat.base_stat;
}

// The player's fighter is seen from behind; not every Pokémon has a back sprite.
// null means no sprite at all, and the view shows a placeholder image instead.
function getSprites(sprites) {
    const front = sprites?.front_default ?? null;
    return { front, back: sprites?.back_default ?? front };
}

export function createFighter(pokemon, random = Math.random) {
    const hp = getBaseHp(pokemon.stats);
    const moveNames = pokemon.moves.map((entry) => entry.move.name);
    return {
        id: pokemon.id,
        name: formatName(pokemon.name),
        maxHp: hp,
        hp,
        sprites: getSprites(pokemon.sprites),
        moves: pickRandom(moveNames, MOVES_PER_FIGHTER, random).map(formatName),
    };
}
