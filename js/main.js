// Entry point: wires the modules together and starts the app.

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

showScreen("picker");
