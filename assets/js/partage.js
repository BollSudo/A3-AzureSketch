function openPartage() {
    const module = document.getElementById('modulePartage');
    module.style.display = 'flex';
}

function closePartage() {
    const module = document.getElementById('modulePartage');
    module.style.display = 'none';
}

document.addEventListener('DOMContentLoaded', function() {
    const bouton = document.getElementById("boutonPartage");
    const boutonClose = document.getElementById("fermerModal");

    if (bouton) {
        bouton.addEventListener("click", function() {
            bouton.style.display = 'none';
            openPartage();
        });
    }

    if (boutonClose) {
        boutonClose.addEventListener("click", function() {
            bouton.style.display = 'block';
            closePartage();
        });
    }
});