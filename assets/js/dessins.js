import {STORAGE_KEYS} from "./canvas/Canvas/constants/storageKeys";

async function supprimerDessin(event) {
  //Les "headers" de la requête : on indique le type de données qu'on envoie
  const headers = new Headers();
  headers.append("Content-Type", "application/json");

  const button = event.currentTarget; // si l'on met juste target quand on clique sur le SVG ça marche pas
  const dessin = button.closest(".dessin");
  const dessinId = button.dataset.dessinId;
  //Le payload contient les données (sous la forme d'un objet clé-valeur) qu'on souhaite envoyer avec la requête
  //const payload = {donnee1 : ..., donnee2: ..., ...};

  //On utilise le mot clé "await" pour "attendre" que la requête soit complètement exécutée avant d'exécuter les prochaines instructions.
  //Par conséquent, la fonction "maFonction" doit être asynchrone pour ne pas bloquer la page.
  //On précise l'URL de la requête.
  let URL = Routing.generate("supprimerDessin", { id: dessinId });
  const response = await fetch(URL, {
    //La méthode utilisée (GET, POST, PUT, PATCH ou DELETE)
    method: "DELETE",
    //On transforme le "payload" en chaîne de caractères.
    //body: JSON.stringify(payload),
    headers: headers,
  });

  //Ici, on a la garantie que la requête a fini de s'exécuter (on a un code de réponse, et éventuellement un résultat)
  if (response.status === 204) {
    dessin.remove();
  } else {
    console.log(dessinId);
  }
}

localStorage.removeItem(STORAGE_KEYS.CANVAS)
const buttons = document.getElementsByClassName("delete-dessin");
Array.from(buttons).forEach(function (button) {
  button.addEventListener("click", supprimerDessin);
});
