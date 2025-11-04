class MessageFlashTypes {
    static PRIMARY = "primary";
    static SUCCESS = "success";
    static INFO = "info";
    static WARNING = "warning";
    static DANGER = "danger";
}

function fadeOutFlash(flash, duration = 5000) {
    setTimeout(() => {
        if (flash.isConnected) {
            flash.classList.remove('animate-fade-in');
            flash.classList.add('animate-fade-out');
            setTimeout(() => flash.remove(), 300);
        }
    }, duration);
}

// SERVER-SIDE
function closeFlash(button) {
    const flash = button.closest('.flash-message');
    flash.classList.remove('animate-fade-in');
    flash.classList.add('animate-fade-out');
    setTimeout(() => flash.remove(), 300);
}

document.querySelectorAll('button.flash-message-close').forEach(button => {
    button.addEventListener('click', () => closeFlash(button));
});

document.querySelectorAll('.flash-message').forEach(flash => fadeOutFlash(flash));


// CLIENT-SIDE
function showClientFlashMessage(message, type = MessageFlashTypes.INFO, duration = 3000) {
    const conteneur = document.getElementById("flashes-container-client");
    const notification = document.createElement("div");
    const buttonDelete = document.createElement("button");
    buttonDelete.textContent = "\u00D7";
    buttonDelete.className = `flash-message-close ml-2 flash-btn-${type}`;
    notification.className = `flash-message animate-fade-in flash-${type}`;
    notification.innerText = message;
    notification.appendChild(buttonDelete);
    buttonDelete.addEventListener("click", () => {
        closeFlash(buttonDelete);
    });

    conteneur.appendChild(notification);
    fadeOutFlash(notification, duration);
}

export { MessageFlashTypes, showClientFlashMessage };