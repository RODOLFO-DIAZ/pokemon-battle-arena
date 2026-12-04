// Battle screen view: both fighters on a diagonal, their HP, the message box and the moves.

import { createSprite } from "./sprite.js";
import { getHpLevel } from "./battle.js";

const HP_LEVELS = ["high", "medium", "low"];

// Fighter 1 is the player, bottom left and seen from behind; fighter 2 faces it from the top right.
const SIDES = [
    { id: "battle-fighter-1", movesId: "moves-1", spriteView: "back" },
    { id: "battle-fighter-2", movesId: "moves-2", spriteView: "front" },
];

// A Pokémon with no moves in the API still needs one button to fight back.
const FALLBACK_MOVE = "Struggle";

const MESSAGES = {
    hp: (hp, maxHp) => `PS: ${hp} / ${maxHp}`,
    matchup: (first, second) => `¡${first.name} contra ${second.name}!`,
    start: "Pulsa un movimiento para atacar.",
    hit: (attacker, move, damage) => `¡${attacker.name} usó ${move}! −${damage} PS`,
    fainted: (fighter) => `¡${fighter.name} no puede seguir!`,
    movesTitle: (fighter) => `Movimientos de ${fighter.name}`,
    winner: (fighter) => `¡${fighter.name} gana!`,
    winnerHp: (fighter) => `Le quedaron ${fighter.hp} de ${fighter.maxHp} PS.`,
};

const BATTLE_TITLE_ID = "battle-title";
const RESULT_IDS = { title: "finished-title", summary: "finished-summary" };

function findSideElements({ id, movesId }) {
    const root = document.getElementById(id);
    const moves = document.getElementById(movesId);
    return {
        name: root.querySelector(".battle-name"),
        hpFill: root.querySelector(".hp-bar-fill"),
        hpText: root.querySelector(".battle-hp"),
        spriteSlot: root.querySelector(".battle-sprite-slot"),
        movesTitle: moves.querySelector(".move-panel-title"),
        moveGrid: moves.querySelector(".move-grid"),
    };
}

// The bar is scaled, not resized, so the change can be animated cheaply with CSS.
function renderHp(elements, fighter) {
    elements.hpFill.style.transform = `scaleX(${fighter.hp / fighter.maxHp})`;
    const level = getHpLevel(fighter);
    for (const name of HP_LEVELS) {
        elements.hpFill.classList.toggle(`hp-bar-fill-${name}`, name === level);
    }
    elements.hpText.textContent = MESSAGES.hp(fighter.hp, fighter.maxHp);
}

function createMoveButton(move) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "button move-button";
    button.dataset.move = move;
    button.textContent = move;
    return button;
}

function renderMoves(elements, fighter) {
    const moves = fighter.moves.length > 0 ? fighter.moves : [FALLBACK_MOVE];
    elements.movesTitle.textContent = MESSAGES.movesTitle(fighter);
    elements.moveGrid.replaceChildren(...moves.map(createMoveButton));
}

function describeHit(battle) {
    const { attackerIndex, targetIndex, move, damage } = battle.lastHit;
    const text = MESSAGES.hit(battle.fighters[attackerIndex], move, damage);
    if (battle.winnerIndex === null) {
        return text;
    }
    return `${text} ${MESSAGES.fainted(battle.fighters[targetIndex])}`;
}

// `onMove(sideIndex, move)` runs when a move button of that side is pressed.
export function createBattleView(messageElement, { onMove }) {
    const sides = SIDES.map(findSideElements);
    const battleTitle = document.getElementById(BATTLE_TITLE_ID);
    const resultTitle = document.getElementById(RESULT_IDS.title);
    const resultSummary = document.getElementById(RESULT_IDS.summary);

    // One listener per grid, set up once: the buttons inside change with every battle.
    sides.forEach((elements, index) => {
        elements.moveGrid.addEventListener("click", (event) => {
            const button = event.target.closest(".move-button");
            if (button !== null) { // disabled buttons send no clicks
                onMove(index, button.dataset.move);
            }
        });
    });

    function setMovesEnabled(isEnabled) {
        for (const { moveGrid } of sides) {
            for (const button of moveGrid.children) {
                button.disabled = !isEnabled;
            }
        }
    }

    // Called once per battle: names, sprites and moves do not change during it.
    function showFighters(battle) {
        battle.fighters.forEach((fighter, index) => {
            const elements = sides[index];
            elements.name.textContent = fighter.name;
            const url = fighter.sprites[SIDES[index].spriteView];
            elements.spriteSlot.replaceChildren(createSprite(url, fighter.name, "battle-sprite"));
            renderHp(elements, fighter);
            renderMoves(elements, fighter);
        });
        // The title gets focus when the battle starts, so screen readers announce the matchup.
        battleTitle.textContent = MESSAGES.matchup(...battle.fighters);
        messageElement.textContent = MESSAGES.start;
    }

    // Called after every attack: only the target's HP and the message change.
    function showHit(battle) {
        const { targetIndex } = battle.lastHit;
        renderHp(sides[targetIndex], battle.fighters[targetIndex]);
        messageElement.textContent = describeHit(battle);
        if (battle.winnerIndex !== null) {
            setMovesEnabled(false);
        }
    }

    // Called once when the battle ends. Focus moves to the result heading, so screen
    // readers announce the winner and keyboard users are not left on a disabled button.
    function showResult(battle) {
        const winner = battle.fighters[battle.winnerIndex];
        resultTitle.textContent = MESSAGES.winner(winner);
        resultSummary.textContent = MESSAGES.winnerHp(winner);
        resultTitle.focus();
    }

    return { showFighters, showHit, showResult };
}
