# SAEA3 - WebApp - Dessin sous contraintes

Application web de dessin sous contraintes

### Lien Production : [https://webinfo.iutmontp.univ-montp2.fr/~renaudj/dessinator/prod/public](https://webinfo.iutmontp.univ-montp2.fr/~renaudj/dessinator/prod/public/)
### Lien Développement : [https://webinfo.iutmontp.univ-montp2.fr/~renaudj/dessinator/preprod/public](https://webinfo.iutmontp.univ-montp2.fr/~renaudj/dessinator/preprod/public/)


## Membres

- BENAZZOUZ Ayman
- DUPIN Nathan
- JOLY Quentin
- MARZEWSKI Antoni
- RENAUD Julien

---

## Table des matières

1. [Installation](#installation)

---

## Installation

Ce projet utilise un _Makefile_ pour simplifier la mise en place de l'environnement de développement sous _Docker_. Il est donc nécessaire d'avoir installé **Make**, **Docker** et **Docker Compose** sur votre machine.
Sous Windows, il est recommandé d'utiliser **WSL** (Windows Subsystem for Linux) pour exécuter les commandes du Makefile et de Docker.

### Prérequis

- (Sous Windows) Installer **WSL** ([Windows Subsystem for Linux](https://docs.microsoft.com/fr-fr/windows/wsl/install)) et installer une distribution _Linux_ (par exemple, _Ubuntu_).
- Installer **Docker** et **Docker Compose** sur votre machine. Vous pouvez suivre les instructions d'installation sur le site officiel de _Docker_ : [https://docs.docker.com/get-docker/](https://docs.docker.com/get-docker/).
- Installer **Make** sur votre machine. Vous pouvez suivre les instructions d'installation sur le site officiel de GNU Make : [https://www.gnu.org/software/make/](https://www.gnu.org/software/make/) – ou alors utiliser le gestionnaire de paquets de votre distribution _Linux_ (par exemple, `apt-get install make` sur Ubuntu).

### Mise en route

1. Cloner le dépôt et se placer dans le répertoire du projet _(sous WSL, pensez à le cloner directement dans la distribution, pour éviter les ralentissements liés à l'I/O)_.
2. Copier le fichier `.env.example` en `.env` et modifier les variables d'environnement si nécessaire (notamment la variable `APP_ENV` pour choisir l'environnement de production ou de développement).
3. Exécuter la commande suivante pour créer les conteneurs et les images _Docker_ nécessaires :

```bash
make build
```

4. Lancer les conteneurs avec la commande suivante :
```bash
make up
```

5. Si vous utilisez l'environnement de développement, vous devez installer les dépendances PHP avec Composer. Pour cela, exécutez la commande suivante :
```bash
make update
```

6. Pour créer la base de données :
```bash
make init-db
```

7. Pour appliquer les migrations à la base de données :
```bash
make migrate
```

8. Pour générer les fichiers de migrations doctrine (si besoin) :
```bash
make gen-migration
```

9. Accéder à l'application web en ouvrant votre navigateur et en vous rendant à l'adresse suivante : [http://localhost:8000](http://localhost:8000) par défaut.

10. Pour arrêter les conteneurs, exécutez la commande suivante :
```bash
make down
```

---
La liste des commandes disponibles dans le Makefile, via la commande :
```bash
make help
```
---