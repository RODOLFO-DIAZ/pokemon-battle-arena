// Battle rules: pure data, never touches the DOM.
// There are no turns: either side may attack at any time until one fighter faints.

export const DAMAGE_MIN = 10;
export const DAMAGE_MAX = 25;

// HP bar color bands: above half is high, above a fifth is medium, the rest is low.
export const HP_MEDIUM_RATIO = 0.5;
export const HP_LOW_RATIO = 0.2;

export function getHpLevel(fighter) {
    const ratio = fighter.hp / fighter.maxHp;
    if (ratio > HP_MEDIUM_RATIO) {
        return "high";
    }
    return ratio > HP_LOW_RATIO ? "medium" : "low";
}

// Integer in [DAMAGE_MIN, DAMAGE_MAX], both included.
// `random` returns a number in [0, 1), like Math.random; tests pass fixed values.
export function rollDamage(random = Math.random) {
    return DAMAGE_MIN + Math.floor(random() * (DAMAGE_MAX - DAMAGE_MIN + 1));
}

// Both fighters start at full HP, so the same fighters can be used again for a rematch.
export function createBattle(fighters) {
    if (fighters.length !== 2) {
        throw new RangeError("A battle needs exactly two fighters");
    }
    return {
        fighters: fighters.map((fighter) => ({ ...fighter, hp: fighter.maxHp })),
        lastHit: null,
        winnerIndex: null,
    };
}

// Returns a new battle state; the one passed in is never changed.
// `lastHit.damage` is the HP actually lost, so it never goes past what the target had left.
export function attack(battle, attackerIndex, move, random = Math.random) {
    if (battle.winnerIndex !== null) {
        return battle; // the battle is over: further clicks change nothing
    }
    const targetIndex = 1 - attackerIndex;
    const target = battle.fighters[targetIndex];
    const damage = Math.min(rollDamage(random), target.hp);
    const fighters = [...battle.fighters];
    fighters[targetIndex] = { ...target, hp: target.hp - damage };
    return {
        fighters,
        lastHit: { attackerIndex, targetIndex, move, damage },
        winnerIndex: fighters[targetIndex].hp === 0 ? attackerIndex : null,
    };
}
