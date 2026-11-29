// Pure helpers for Pokémon names as the API gives them ("mr-mime").

export const MAX_SUGGESTIONS = 8;

// Lets players type "Mr Mime" for the API name "mr-mime".
export function normalizeName(text) {
    return text.trim().toLowerCase().replace(/\s+/g, "-");
}

export function formatName(name) {
    return name
        .split("-")
        .filter((word) => word !== "")
        .map((word) => word[0].toUpperCase() + word.slice(1))
        .join(" ");
}

// Names that start with the query come first, then names that contain it.
export function filterNames(names, query, limit = MAX_SUGGESTIONS) {
    const text = normalizeName(query);
    if (text === "") {
        return [];
    }
    const startMatches = [];
    const innerMatches = [];
    for (const name of names) {
        if (name.startsWith(text)) {
            startMatches.push(name);
        } else if (name.includes(text)) {
            innerMatches.push(name);
        }
    }
    return [...startMatches, ...innerMatches].slice(0, limit);
}
