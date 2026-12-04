// Search form view for one fighter: suggestions while typing, lookup on submit.

import { getPokemonNames, getPokemon, isAbortError, NotFoundError, NetworkError } from "./api.js";
import { debounce } from "./debounce.js";
import { filterNames, formatName, normalizeName } from "./names.js";
import { createSuggestionList } from "./suggestions.js";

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

function getLookupErrorMessage(error, text) {
    if (error instanceof NotFoundError) {
        return MESSAGES.notFound(text);
    }
    return error instanceof NetworkError ? MESSAGES.network : MESSAGES.http;
}

// `screenReaderOnly` hides the text but keeps it announced: "Encontrado" repeats the
// name the card already shows.
function createStatusWriter(element) {
    return (message, { isError = false, screenReaderOnly = false } = {}) => {
        element.textContent = message;
        element.classList.toggle("search-status-error", isError);
        element.classList.toggle("visually-hidden", screenReaderOnly);
    };
}

// onFound runs only for the latest lookup; aborted or stale responses never reach it.
export function setupSearch(form, { onFound } = {}) {
    const input = form.querySelector(".search-input");
    const list = form.querySelector(".suggestions");
    const showStatus = createStatusWriter(form.querySelector(".search-status"));

    // Each new request makes older responses stale, even if they cannot be aborted.
    let suggestRequestId = 0;
    let lookupRequestId = 0;
    let lookupController = null;

    const suggestions = createSuggestionList(input, list, {
        onPick: (name) => {
            input.value = name;
            lookUp(name);
        },
    });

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
            suggestions.hide();
            showStatus(text === "" ? "" : MESSAGES.number(text));
            return;
        }
        const names = await loadNames(requestId);
        if (names === null || requestId !== suggestRequestId) {
            return;
        }
        const matches = filterNames(names, text);
        suggestions.render(matches);
        showStatus(matches.length === 0 ? MESSAGES.noMatches : MESSAGES.matches(matches.length));
    }

    const suggestLater = debounce(suggest, SUGGEST_DELAY_MS);

    async function lookUp(text) {
        suggestLater.cancel();
        suggestRequestId++; // a pending suggestion must not overwrite the lookup status
        suggestions.hide();
        lookupController?.abort();
        lookupController = new AbortController();
        const requestId = ++lookupRequestId;
        showStatus(MESSAGES.searching(text));
        try {
            const pokemon = await getPokemon(normalizeName(text), lookupController.signal);
            if (requestId === lookupRequestId) {
                showStatus(MESSAGES.found(formatName(pokemon.name)), { screenReaderOnly: true });
                onFound?.(pokemon);
            }
        } catch (error) {
            if (!isAbortError(error) && requestId === lookupRequestId) {
                showStatus(getLookupErrorMessage(error, text), { isError: true });
            }
        }
    }

    input.addEventListener("input", () => {
        suggestLater(input.value.trim());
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
        suggestions.hide();
        showStatus("");
    }

    return { reset };
}
