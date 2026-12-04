// Entry point: wires the modules together and starts the app.

import { setupSearch } from "./search.js";
import { createFighter } from "./fighter.js";
import { renderFighterCard, clearFighterCard } from "./fighter-card.js";
import { createBattle, attack } from "./battle.js";
import { createBattleView } from "./battle-view.js";

// One search form, one card and one change button per side.
const SIDES = [
    { formId: "search-1", cardId: "fighter-card-1", changeId: "change-fighter-1" },
    { formId: "search-2", cardId: "fighter-card-2", changeId: "change-fighter-2" },
];

const SCREEN_IDS = ["picker", "battle", "finished"];

// Sections visible in each app state: once finished, the battle stays on screen
// above the result so the final HP can still be seen.
const VISIBLE_SCREENS = {
    picker: ["picker"],
    battle: ["battle"],
    finished: ["battle", "finished"],
};

// Until both fighters are loaded the hint is empty: the instruction above the forms
// already says what to do.
const START_HINTS = {
    waiting: "",
    ready: "¡Listos! Pulsa Combatir para empezar.",
};

const screens = new Map(
    SCREEN_IDS.map((id) => [id, document.getElementById(id)])
);
const startButton = document.getElementById("start-battle");
const startHint = document.getElementById("start-hint");
const battleTitle = document.getElementById("battle-title");
const playAgainButton = document.getElementById("play-again");
// The loaded fighter of each side, or null while it is missing or loading.
const fighters = SIDES.map(() => null);

// The current battle state from battle.js, or null before the first battle.
let battle = null;

// No turns: any move of either side hits the other side at once.
const battleView = createBattleView(document.getElementById("battle-message"), {
    onMove: (sideIndex, move) => {
        battle = attack(battle, sideIndex, move);
        battleView.showHit(battle);
        if (battle.winnerIndex !== null) { // moves are disabled now, so this runs once
            showState("finished");
            battleView.showResult(battle);
        }
    },
});

// App states: picker → battle → finished.
function showState(state) {
    const visible = VISIBLE_SCREENS[state];
    screens.forEach((element, id) => {
        element.hidden = !visible.includes(id);
    });
}

// The start button only appears with both fighters loaded, next to a hint that invites
// to press it. Focus is not moved, so a keyboard user stays where they were.
function updateStartButton() {
    const ready = fighters.every((fighter) => fighter !== null);
    startButton.hidden = !ready;
    startHint.textContent = ready ? START_HINTS.ready : START_HINTS.waiting;
}

// While a side has its fighter, its search fields give way to the card and the change
// button. Focus goes to that button, since the field or suggestion that had it is gone.
function showChosen(side) {
    side.fields.hidden = true;
    side.changeButton.hidden = false;
    side.changeButton.focus();
}

// Back to an empty search for that side: no fighter, no card, no pending lookup.
function showSearch(side, index) {
    side.search.reset();
    clearFighterCard(side.card);
    fighters[index] = null;
    side.changeButton.hidden = true;
    side.fields.hidden = false;
}

// The search form, card and change button of each side.
const pickerSides = SIDES.map(({ formId, cardId, changeId }, index) => {
    const form = document.getElementById(formId);
    const card = document.getElementById(cardId);
    const side = {
        form,
        card,
        fields: form.querySelector(".search-fields"),
        input: form.querySelector(".search-input"),
        changeButton: document.getElementById(changeId),
    };
    side.search = setupSearch(form, {
        // A new lookup replaces the current fighter, even if it then fails.
        onLookupStart: () => {
            fighters[index] = null;
            clearFighterCard(card);
            updateStartButton();
        },
        onFound: (pokemon) => {
            const fighter = createFighter(pokemon);
            renderFighterCard(card, fighter);
            fighters[index] = fighter;
            showChosen(side);
            updateStartButton();
        },
    });
    side.changeButton.addEventListener("click", () => {
        showSearch(side, index);
        updateStartButton();
        side.input.focus();
    });
    return side;
});

startButton.addEventListener("click", () => {
    battle = createBattle(fighters);
    battleView.showFighters(battle);
    showState("battle");
    battleTitle.focus(); // the button is gone, so keyboard focus moves to the new screen
});

// Back to an empty picker, so two fresh Pokémon are chosen for the next battle.
playAgainButton.addEventListener("click", () => {
    pickerSides.forEach(showSearch);
    battle = null;
    updateStartButton();
    showState("picker");
    pickerSides[0].input.focus();
});

showState("picker");
