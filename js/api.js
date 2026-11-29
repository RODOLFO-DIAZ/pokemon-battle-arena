// Network layer for PokéAPI: fetches and parses data, never touches the DOM.

const API_BASE_URL = "https://pokeapi.co/api/v2/";
const NAME_LIST_LIMIT = 1000;
const HTTP_NOT_FOUND = 404;

export class NotFoundError extends Error {
    constructor(query) {
        super(`Pokémon not found: ${query}`);
        this.name = "NotFoundError";
        this.query = query;
    }
}

export class HttpError extends Error {
    constructor(status) {
        super(`Unexpected HTTP status: ${status}`);
        this.name = "HttpError";
        this.status = status;
    }
}

export class NetworkError extends Error {
    constructor(cause) {
        super("Network request failed", { cause });
        this.name = "NetworkError";
    }
}

// A cancelled request is not a failure: callers ignore it silently.
export function isAbortError(error) {
    return error?.name === "AbortError";
}

async function fetchJson(url, { signal, notFoundQuery } = {}) {
    let response;
    try {
        response = await fetch(url, { signal });
    } catch (error) {
        if (isAbortError(error)) {
            throw error;
        }
        throw new NetworkError(error);
    }

    if (response.status === HTTP_NOT_FOUND) {
        throw new NotFoundError(notFoundQuery);
    }
    if (!response.ok) {
        throw new HttpError(response.status);
    }
    return response.json();
}

// The API expects lowercase names and plain ids ("025" would be a 404).
function normalizeQuery(query) {
    const text = String(query).trim().toLowerCase();
    return /^\d+$/.test(text) ? String(Number(text)) : text;
}

// The promise is cached, not the result, so simultaneous callers share one request.
let namesPromise = null;

async function fetchPokemonNames() {
    try {
        const data = await fetchJson(`${API_BASE_URL}pokemon?limit=${NAME_LIST_LIMIT}`);
        return data.results.map((entry) => entry.name);
    } catch (error) {
        namesPromise = null; // allow a retry after a failure
        throw error;
    }
}

export function getPokemonNames() {
    namesPromise ??= fetchPokemonNames();
    return namesPromise;
}

export async function getPokemon(query, signal) {
    const normalized = normalizeQuery(query);
    if (normalized === "") {
        throw new TypeError("Pokémon query must not be empty");
    }
    const url = `${API_BASE_URL}pokemon/${encodeURIComponent(normalized)}`;
    return fetchJson(url, { signal, notFoundQuery: normalized });
}
