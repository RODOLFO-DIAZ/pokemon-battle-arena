// Delays a call until the input has been quiet for `delayMs`.

export function debounce(callback, delayMs) {
    let timerId = null;

    function debounced(...args) {
        clearTimeout(timerId);
        timerId = setTimeout(() => {
            timerId = null;
            callback(...args);
        }, delayMs);
    }

    // Lets an explicit action (Enter) drop a pending call so it does not run afterwards.
    debounced.cancel = () => {
        clearTimeout(timerId);
        timerId = null;
    };

    return debounced;
}
