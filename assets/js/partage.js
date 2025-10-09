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

    const optionCode = document.getElementById('optionCode');
    const radioCode = document.getElementById('radioCode');
    const radioMail = document.getElementById('radioMail');
    const optionMail = document.getElementById('optionMail');

    radioCode.addEventListener('change', function () {
        if (this.checked) {
            optionCode.classList.remove('hidden');
            optionMail.classList.add('hidden');
        } else {
            optionCode.classList.add('hidden');
        }

    });

    radioMail.addEventListener('change', function () {
        if (this.checked) {
            optionMail.classList.remove('hidden');
            optionCode.classList.add('hidden');
        } else {
            optionMail.classList.add('hidden');
        }
    });

    document.getElementById('choixDateExp').addEventListener('change', function() {
        const dateExp = document.getElementById('dateExp');
        console.log('Checkbox changée:', this.checked);
        console.log('Élément dateExp trouvé:', dateExp);

        if (this.checked) {
            dateExp.classList.remove('hidden');
        } else {
            dateExp.classList.add('hidden');
        }
    });

});