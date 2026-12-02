// Fighter card view: sprite, name, HP and moves of a loaded fighter.

import { createSprite } from "./sprite.js";

const MESSAGES = {
    hp: (hp) => `PS: ${hp}`,
    moves: "Movimientos",
    noMoves: "Sin movimientos",
};

function createMoveList(moves) {
    if (moves.length === 0) {
        const empty = document.createElement("p");
        empty.className = "fighter-moves-empty";
        empty.textContent = MESSAGES.noMoves;
        return empty;
    }
    const list = document.createElement("ul");
    list.className = "fighter-moves";
    list.setAttribute("aria-label", MESSAGES.moves);
    for (const move of moves) {
        const item = document.createElement("li");
        item.className = "fighter-move";
        item.textContent = move;
        list.append(item);
    }
    return list;
}

// The card's aria-labelledby in the HTML points to `${card.id}-name`.
export function renderFighterCard(card, fighter) {
    const name = document.createElement("h4");
    name.id = `${card.id}-name`;
    name.className = "fighter-name";
    name.textContent = fighter.name;

    const hp = document.createElement("p");
    hp.className = "fighter-hp";
    hp.textContent = MESSAGES.hp(fighter.maxHp);

    const info = document.createElement("div");
    info.className = "fighter-info";
    info.append(name, hp, createMoveList(fighter.moves));

    const sprite = createSprite(fighter.sprites.front, fighter.name, "fighter-sprite");
    card.replaceChildren(sprite, info);
    card.hidden = false;
}

export function clearFighterCard(card) {
    card.replaceChildren();
    card.hidden = true;
}
