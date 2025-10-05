function closeFlash(button) {
    const flash = button.closest('.flash-message');
    flash.classList.remove('animate-fade-in');
    flash.classList.add('animate-fade-out');
    setTimeout(() => flash.remove(), 300);
}

document.querySelectorAll('button.flash-message-close').forEach(button => {
    button.addEventListener('click', () => closeFlash(button));
});

document.querySelectorAll('.flash-message').forEach(flash => {
    setTimeout(() => {
        if (flash.isConnected) {
            flash.classList.remove('animate-fade-in');
            flash.classList.add('animate-fade-out');
            setTimeout(() => flash.remove(), 300);
        }
    }, 5000);
});