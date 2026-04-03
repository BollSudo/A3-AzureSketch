function debounce(callback, timeout) {
    let timer;
    const debouncedFunction = function (...args) {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
            timer = null;
            callback.apply(this, args);
        }, timeout);
    };

    debouncedFunction.cancel = function() {
        if (timer) {
            clearTimeout(timer);
            timer = null;
        }
    };

    return debouncedFunction;
}

export { debounce };