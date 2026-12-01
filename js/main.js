// Entry point: wires the modules together and starts the app.

import { setupSearch } from "./search.js";
import { createFighter } from "./fighter.js";
import { renderFighterCard, clearFighterCard } from "./fighter-card.js";

// One search form and one card per side.
const SIDES = [
    { formId: "search-1", cardId: "fighter-card-1" },
    { formId: "search-2", cardId: "fighter-card-2" },
];

const SCREEN_IDS = ["picker", "battle", "finished"];

const screens = new Map(
    SCREEN_IDS.map((id) => [id, document.getElementById(id)])
);

// Only one screen is visible at a time: picker → battle → finished.
function showScreen(screenId) {
    screens.forEach((element, id) => {
        element.hidden = id !== screenId;
    });
}

SIDES.forEach(({ formId, cardId }) => {
    const card = document.getElementById(cardId);
    setupSearch(document.getElementById(formId), {
        // A new lookup replaces the current fighter, even if it then fails.
        onLookupStart: () => clearFighterCard(card),
        onFound: (pokemon) => renderFighterCard(card, createFighter(pokemon)),
    });
});

showScreen("picker");
