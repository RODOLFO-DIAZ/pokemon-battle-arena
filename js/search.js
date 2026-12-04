// Search form view for one fighter: suggestions while typing, lookup on submit.

import { getPokemonNames, getPokemon, isAbortError, NotFoundError, NetworkError } from "./api.js";
import { debounce } from "./debounce.js";
import { filterNames, formatName, normalizeName } from "./names.js";

const SUGGEST_DELAY_MS = 300;
const NUMBER_PATTERN = /^\d+$/;

const MESSAGES = {
    empty: "Escribe un nombre o un número.",
    loadingNames: "Cargando la lista de nombres…",
    namesFailed: "No se pudo cargar la lista de nombres. Puedes escribir el nombre completo y pulsar Buscar.",
    number: (text) => `Pulsa Buscar para cargar el número ${text}.`,
    noMatches: "Ningún nombre coincide. Revisa lo escrito o pulsa Buscar.",
    matches: (count) => (count === 1 ? "1 sugerencia." : `${count} sugerencias.`),
    searching: (text) => `Buscando «${text}»…`,
    found: (name) => `Encontrado: ${name}.`,
    notFound: (text) => `No se encontró «${text}». Revisa el nombre o el número.`,
    network: "Error de red. Comprueba la conexión y pulsa Buscar para reintentar.",
    http: "PokéAPI no respondió como se esperaba. Pulsa Buscar para reintentar.",
};

// onLookupStart runs when a lookup begins, so the caller can drop the current fighter.
// onFound runs only for the latest lookup; aborted or stale responses never reach it.
export function setupSearch(form, { onLookupStart, onFound } = {}) {
    const input = form.querySelector(".search-input");
    const list = form.querySelector(".suggestions");
    const status = form.querySelector(".search-status");

    // Each new request makes older responses stale, even if they cannot be aborted.
    let suggestRequestId = 0;
    let lookupRequestId = 0;
    let lookupController = null;

    // `screenReaderOnly` hides the text but keeps it announced: "Encontrado" repeats the
    // name the card already shows.
    function showStatus(message, { isError = false, screenReaderOnly = false } = {}) {
        status.textContent = message;
        status.classList.toggle("search-status-error", isError);
        status.classList.toggle("visually-hidden", screenReaderOnly);
    }

    function hideSuggestions() {
        list.replaceChildren();
        list.hidden = true;
    }

    function renderSuggestions(names) {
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

    function getSuggestionButtons() {
        return [...list.querySelectorAll(".suggestion-button")];
    }

    // Focus goes back to the field before the list is emptied, so it is never lost.
    function closeSuggestions() {
        input.focus();
        hideSuggestions();
    }

    // Once the list is cached the await resolves before the next paint, so this never flashes.
    async function loadNames(requestId) {
        showStatus(MESSAGES.loadingNames);
        try {
            return await getPokemonNames();
        } catch {
            if (requestId === suggestRequestId) {
                showStatus(MESSAGES.namesFailed, { isError: true });
            }
            return null;
        }
    }

    async function suggest(text) {
        const requestId = ++suggestRequestId;
        if (text === "" || NUMBER_PATTERN.test(text)) {
            hideSuggestions();
            showStatus(text === "" ? "" : MESSAGES.number(text));
            return;
        }
        const names = await loadNames(requestId);
        if (names === null || requestId !== suggestRequestId) {
            return;
        }
        const matches = filterNames(names, text);
        renderSuggestions(matches);
        showStatus(matches.length === 0 ? MESSAGES.noMatches : MESSAGES.matches(matches.length));
    }

    const suggestLater = debounce(suggest, SUGGEST_DELAY_MS);

    function showLookupError(error, text) {
        if (error instanceof NotFoundError) {
            showStatus(MESSAGES.notFound(text), { isError: true });
        } else if (error instanceof NetworkError) {
            showStatus(MESSAGES.network, { isError: true });
        } else {
            showStatus(MESSAGES.http, { isError: true });
        }
    }

    async function lookUp(text) {
        suggestLater.cancel();
        suggestRequestId++; // a pending suggestion must not overwrite the lookup status
        hideSuggestions();
        lookupController?.abort();
        lookupController = new AbortController();
        const requestId = ++lookupRequestId;
        showStatus(MESSAGES.searching(text));
        onLookupStart?.();
        try {
            const pokemon = await getPokemon(normalizeName(text), lookupController.signal);
            if (requestId === lookupRequestId) {
                showStatus(MESSAGES.found(formatName(pokemon.name)), { screenReaderOnly: true });
                onFound?.(pokemon);
            }
        } catch (error) {
            if (!isAbortError(error) && requestId === lookupRequestId) {
                showLookupError(error, text);
            }
        }
    }

    input.addEventListener("input", () => {
        suggestLater(input.value.trim());
    });

    // Keyboard: ArrowDown enters the list from the field, the arrows move through it, and
    // ArrowUp on the first suggestion or Escape go back to the field. Enter and Tab work
    // as on any button.
    input.addEventListener("keydown", (event) => {
        if (list.hidden) {
            return; // Escape keeps its native meaning: clear the field
        }
        if (event.key === "ArrowDown") {
            event.preventDefault();
            getSuggestionButtons()[0]?.focus();
        } else if (event.key === "Escape") {
            event.preventDefault();
            hideSuggestions();
        }
    });

    list.addEventListener("keydown", (event) => {
        const buttons = getSuggestionButtons();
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
            closeSuggestions();
        }
    });

    list.addEventListener("click", (event) => {
        const button = event.target.closest(".suggestion-button");
        if (button !== null) {
            input.value = button.dataset.name;
            lookUp(button.dataset.name);
        }
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const text = input.value.trim();
        if (text === "") {
            showStatus(MESSAGES.empty, { isError: true }); // "required" lets a value of only spaces through
            return;
        }
        lookUp(text);
    });

    // Back to an empty form: pending suggestions and lookups are dropped, so none of them
    // can fill the form or call onFound after the reset.
    function reset() {
        suggestLater.cancel();
        suggestRequestId++;
        lookupRequestId++;
        lookupController?.abort();
        lookupController = null;
        input.value = "";
        hideSuggestions();
        showStatus("");
    }

    return { reset };
}
