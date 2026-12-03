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

    function showStatus(message, isError = false) {
        status.textContent = message;
        status.classList.toggle("search-status-error", isError);
    }

    function hideSuggestions() {
        list.replaceChildren();
        list.hidden = true;
    }

    function renderSuggestions(names) {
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
    }

    // Once the list is cached the await resolves before the next paint, so this never flashes.
    async function loadNames(requestId) {
        showStatus(MESSAGES.loadingNames);
        try {
            return await getPokemonNames();
        } catch {
            if (requestId === suggestRequestId) {
                showStatus(MESSAGES.namesFailed, true);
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
            showStatus(MESSAGES.notFound(text), true);
        } else if (error instanceof NetworkError) {
            showStatus(MESSAGES.network, true);
        } else {
            showStatus(MESSAGES.http, true);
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
                showStatus(MESSAGES.found(formatName(pokemon.name)));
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
            showStatus(MESSAGES.empty, true); // "required" lets a value of only spaces through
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
