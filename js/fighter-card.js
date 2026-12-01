// Fighter card view: sprite, name, HP and moves of a loaded fighter.

const PLACEHOLDER_SPRITE = "assets/placeholder-sprite.svg";
const SPRITE_SIZE = 96; // PokéAPI default sprites are 96 × 96

const MESSAGES = {
    sprite: (name) => `Imagen de ${name}`,
    noSprite: (name) => `${name} no tiene imagen`,
    hp: (hp) => `PS: ${hp}`,
    moves: "Movimientos",
    noMoves: "Sin movimientos",
};

function createSprite(fighter) {
    const image = document.createElement("img");
    image.className = "fighter-sprite";
    image.width = SPRITE_SIZE;
    image.height = SPRITE_SIZE;
    const showPlaceholder = () => {
        image.src = PLACEHOLDER_SPRITE;
        image.alt = MESSAGES.noSprite(fighter.name);
    };
    if (fighter.sprites.front === null) {
        showPlaceholder();
    } else {
        // A broken sprite URL falls back to the placeholder too.
        image.addEventListener("error", showPlaceholder, { once: true });
        image.src = fighter.sprites.front;
        image.alt = MESSAGES.sprite(fighter.name);
    }
    return image;
}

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

    card.replaceChildren(createSprite(fighter), info);
    card.hidden = false;
}

export function clearFighterCard(card) {
    card.replaceChildren();
    card.hidden = true;
}
