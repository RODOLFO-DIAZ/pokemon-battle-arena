// Entry point: wires the modules together and starts the app.

import { setupSearch } from "./search.js";

const SEARCH_FORM_IDS = ["search-1", "search-2"];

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

SEARCH_FORM_IDS.forEach((id) => setupSearch(document.getElementById(id)));

showScreen("picker");
