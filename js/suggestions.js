// Suggestion list of one search form: rendering and keyboard navigation.

import { formatName } from "./names.js";

// `onPick(name)` runs when a suggestion is clicked.
export function createSuggestionList(input, list, { onPick }) {
    function hide() {
        list.replaceChildren();
        list.hidden = true;
    }

    function render(names) {
        // New suggestions replace the focused button; send focus back to the field, not to <body>.
        const hadFocus = list.contains(document.activeElement);
        const items = names.map((name) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "suggestion-button";
            button.dataset.name = name;
            button.textContent = formatName(name);
            const item = document.createElement("li");
            item.append(button);
            return item;
        });
        list.replaceChildren(...items);
        list.hidden = items.length === 0;
        if (hadFocus) {
            input.focus();
        }
    }

    function getButtons() {
        return [...list.querySelectorAll(".suggestion-button")];
    }

    // Focus goes back to the field before the list is emptied, so it is never lost.
    function close() {
        input.focus();
        hide();
    }

    // Keyboard: ArrowDown enters the list from the field, the arrows move through it, and
    // ArrowUp on the first suggestion or Escape go back to the field. Enter and Tab work
    // as on any button.
    input.addEventListener("keydown", (event) => {
        if (list.hidden) {
            return; // Escape keeps its native meaning: clear the field
        }
        if (event.key === "ArrowDown") {
            event.preventDefault();
            getButtons()[0]?.focus();
        } else if (event.key === "Escape") {
            event.preventDefault();
            hide();
        }
    });

    list.addEventListener("keydown", (event) => {
        const buttons = getButtons();
        const index = buttons.indexOf(document.activeElement);
        if (index === -1) {
            return;
        }
        if (event.key === "ArrowDown") {
            event.preventDefault();
            buttons[Math.min(index + 1, buttons.length - 1)].focus();
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            (index === 0 ? input : buttons[index - 1]).focus();
        } else if (event.key === "Escape") {
            event.preventDefault();
            close();
        }
    });

    list.addEventListener("click", (event) => {
        const button = event.target.closest(".suggestion-button");
        if (button !== null) {
            onPick(button.dataset.name);
        }
    });

    return { hide, render };
}
