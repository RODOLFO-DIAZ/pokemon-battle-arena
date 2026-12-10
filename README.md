# Pokémon Battle Arena

**Play online:** https://rodolfo-diaz.github.io/pokemon-battle-arena/

A browser game where two Pokémon face each other in a battle arena, built with
plain HTML, CSS and JavaScript (ES modules, no frameworks and no build step).
All data comes from the free, keyless [PokéAPI](https://pokeapi.co/); there is
no backend. The interface is in Spanish.

**Video:** https://youtu.be/RRhSmYL8C28 — a two-minute walkthrough of the
search and the battle result (in Spanish).

## How to play

1. **Pick two fighters.** Type a Pokémon name or number in each search box.
   Suggestions appear when you pause typing; pick one with the mouse or the
   arrow keys, or press Enter (or *Buscar*) to load the exact name or number.
   Each chosen fighter shows its sprite, HP and four random moves. Use
   *Cambiar Pokémon* to choose another one. The same Pokémon may fight itself.
2. **Battle.** Once both fighters are loaded, press *¡Combatir!*. There are no
   turns: any move button on either side can be pressed at any time, and each
   hit takes a random 10–25 HP from the opponent.
3. **Play again.** When a Pokémon reaches 0 HP its moves are disabled and the
   winner is announced in a result panel below the battle, which stays visible
   with the final HP. *Jugar otra vez* returns to an empty picker for two new
   fighters.

## Features

- Efficient search: the list of names (`/pokemon?limit=1000`) is requested
  once, kept in memory and shared by both fighters, and filtered locally. A
  300 ms debounce waits for a pause in typing, so there is no request or
  filtering per keystroke.
- Loading, "not found" and network error states. When a new search starts, the
  pending request is cancelled with `AbortController`, and a request id keeps
  a stale response from updating the interface.
- The battle stays on screen when it ends, so the final HP and the winner are
  seen together; keyboard focus moves to the result heading so screen readers
  announce the winner, with no extra timers.
- HP from the Pokémon's `hp` base stat and moves from its own move list; a
  Pokémon without moves uses *Struggle*, and a missing sprite is replaced by
  a placeholder image.
- Diagonal battle layout with HP bars that change colour (green, amber, red)
  as HP drops.
- Responsive from 360 px, keyboard accessible, with status messages announced
  to screen readers.

## Run locally

ES modules do not load from `file://`, so serve the folder with any static
server, for example:

```sh
npx serve .
```

or the Live Server extension in Visual Studio Code, and open the URL it prints.

## Project structure

The code that fetches data (`api.js`) is kept apart from the game rules
(pure modules with no DOM access) and from the views that render them.

```
index.html                     Page with the picker, battle and finished screens
css/styles.css                 Design tokens, layout and responsive rules
assets/placeholder-sprite.svg  Image shown when a Pokémon has no sprite
js/
  main.js                      Entry point: app state and screen changes
  api.js                       PokéAPI requests and error types (fetch only)
  names.js                     Name formatting and suggestion filtering (pure)
  debounce.js                  Delays a call until the input pauses
  fighter.js                   Builds a fighter: HP and four random moves (pure)
  battle.js                    Battle rules: random damage and winner (pure)
  search.js                    Search form view for one fighter
  suggestions.js               Suggestion list and its keyboard navigation
  fighter-card.js              Card of a chosen fighter
  battle-view.js               Battle screen: sprites, HP bars, messages, moves
  sprite.js                    Sprite image with the placeholder fallback
```

## Credits

Pokémon data and sprites come from [PokéAPI](https://pokeapi.co/): the game
requests them from its public API while you play, and the sprites are served
from the PokéAPI sprites repository on GitHub.

## Disclaimer

This is a non-commercial educational project. It is not affiliated with,
endorsed or sponsored by Nintendo, Game Freak or The Pokémon Company.
Pokémon and Pokémon character names are trademarks of their respective owners.

## License

[MIT](LICENSE)
