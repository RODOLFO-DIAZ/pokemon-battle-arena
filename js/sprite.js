// Sprite image shared by the fighter card and the battle screen.

const PLACEHOLDER_SPRITE = "assets/placeholder-sprite.svg";
const SPRITE_SIZE = 96; // PokéAPI default sprites are 96 × 96

const MESSAGES = {
    sprite: (name) => `Imagen de ${name}`,
    noSprite: (name) => `${name} no tiene imagen`,
};

// `url` may be null when the Pokémon has no sprite; the placeholder is shown instead.
export function createSprite(url, name, className) {
    const image = document.createElement("img");
    image.className = className;
    image.width = SPRITE_SIZE;
    image.height = SPRITE_SIZE;
    const showPlaceholder = () => {
        image.src = PLACEHOLDER_SPRITE;
        image.alt = MESSAGES.noSprite(name);
    };
    if (url === null) {
        showPlaceholder();
    } else {
        // A broken sprite URL falls back to the placeholder too.
        image.addEventListener("error", showPlaceholder, { once: true });
        image.src = url;
        image.alt = MESSAGES.sprite(name);
    }
    return image;
}
