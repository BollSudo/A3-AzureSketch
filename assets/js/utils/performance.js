function debounce(callback, timeout) {
    let timer;
    return function (...args) {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
            timer = null;
            callback.apply(this, args);
        }, timeout);
    };
}

export { debounce };