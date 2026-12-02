// Battle screen view: both fighters on a diagonal, their HP and the message box.

import { createSprite } from "./sprite.js";

// Fighter 1 is the player, bottom left and seen from behind; fighter 2 faces it from the top right.
const SIDES = [
    { id: "battle-fighter-1", spriteView: "back" },
    { id: "battle-fighter-2", spriteView: "front" },
];

const MESSAGES = {
    hp: (hp, maxHp) => `PS: ${hp} / ${maxHp}`,
    start: (first, second) => `¡${first.name} contra ${second.name}!`,
};

function findSideElements({ id }) {
    const root = document.getElementById(id);
    return {
        name: root.querySelector(".battle-name"),
        hpFill: root.querySelector(".hp-bar-fill"),
        hpText: root.querySelector(".battle-hp"),
        spriteSlot: root.querySelector(".battle-sprite-slot"),
    };
}

// The bar is scaled, not resized, so the change can be animated cheaply with CSS.
function renderHp(elements, fighter) {
    elements.hpFill.style.transform = `scaleX(${fighter.hp / fighter.maxHp})`;
    elements.hpText.textContent = MESSAGES.hp(fighter.hp, fighter.maxHp);
}

export function createBattleView(messageElement) {
    const sides = SIDES.map(findSideElements);

    // Called once per battle: names and sprites do not change during it.
    function showFighters(battle) {
        battle.fighters.forEach((fighter, index) => {
            const elements = sides[index];
            elements.name.textContent = fighter.name;
            const url = fighter.sprites[SIDES[index].spriteView];
            elements.spriteSlot.replaceChildren(createSprite(url, fighter.name, "battle-sprite"));
            renderHp(elements, fighter);
        });
        messageElement.textContent = MESSAGES.start(...battle.fighters);
    }

    return { showFighters };
}
