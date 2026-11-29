# Pokémon Battle Arena

**Play online:** https://rodolfo-diaz.github.io/pokemon-battle-arena/

A browser game where two Pokémon face each other in a battle arena, built with
plain HTML, CSS and JavaScript (ES modules, no frameworks and no build step).
The interface is in Spanish.

> Work in progress: this version contains the base page structure. The
> Pokémon search, the battle and the match end are added step by step.

## Run locally

ES modules do not load from `file://`, so serve the folder with any static
server, for example:

```sh
npx serve .
```

or the Live Server extension in Visual Studio Code, and open the URL it prints.

## Project structure

```
index.html      Page with the picker, battle and finished screens
css/styles.css  Design tokens and layout
js/main.js      Entry module
```

## Credits

Pokémon data and sprites come from [PokéAPI](https://pokeapi.co/): the game
requests them from its public API once the search is added.

## Disclaimer

This is a non-commercial educational project. It is not affiliated with,
endorsed or sponsored by Nintendo, Game Freak or The Pokémon Company.
Pokémon and Pokémon character names are trademarks of their respective owners.

## License

[MIT](LICENSE)
