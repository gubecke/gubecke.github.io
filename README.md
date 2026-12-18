# Guillaume Becker Games

Site de jeux gratuits dans le navigateur, créé par Guillaume Becker.
Il est en ligne ici : **https://gubecke.github.io/**

## Les jeux

| Jeu | Description |
| --- | --- |
| Snake | Mange des fruits, grandis et évite les murs et ta queue. |
| 2048 | Fais glisser les tuiles et combine-les pour atteindre 2048. |
| Memory | Retrouve les paires de cartes cachées en un minimum de coups. |
| Démineur | Découvre toutes les cases sans toucher une mine. |
| Wack-A-Mole | Tape sur les taupes le plus vite possible en 60 secondes. |
| Break-out | Casse toutes les briques avec la balle et la raquette. |
| Frogger | Traverse la route et la rivière sans te faire écraser. |
| Space-Invaders | Élimine les envahisseurs avant qu'ils n'atteignent le bas de la grille. |
| Pong | Renvoie la balle et bats l'ordinateur ou un ami. |
| Checkers | Joue aux dames contre l'ordinateur, avec prise obligatoire et prises multiples. |
| Connect-four | Aligne quatre jetons avant ton adversaire, seul ou à deux. |
| Tic-Tac-Toe | Aligne trois symboles et gagne la partie, seul ou à deux. |
| Rock-Paper-Scissors | Joue au pierre-feuille-ciseaux contre l'ordinateur. |
| Sudoku | Remplis une grille de 9 × 9 avec les chiffres de 1 à 9, avec 4 niveaux de difficulté et 3 indices par grille. |

## Fonctionnalités

- **Défi du jour** : chaque jour, les mêmes parties de 2048, de Démineur et de Sudoku pour tout le monde, avec un seul essai par jeu et une série de jours réussis.
- **Reprendre une partie** : la partie en cours est sauvegardée (2048, Démineur, Connect-four, Checkers, Sudoku) et reprise à la réouverture.
- **Sudoku** : générateur de grilles à solution unique, 4 niveaux, notes au crayon, 3 indices par grille et annulation.
- **Records** : meilleurs scores, victoires et parties jouées enregistrés dans le navigateur (page « Mes records » avec effacement).
- **Succès** : 31 badges à débloquer (page « Succès »).
- **Ordinateur** : modes solo avec plusieurs niveaux de difficulté (Checkers, Connect-four, Tic-Tac-Toe, Pong, Démineur).
- **Sons** : petits sons courts, coupés par défaut, activables dans le menu.
- **Mode sombre** : bouton dans le menu, choix mémorisé.
- **Plein écran** : bouton dans le menu.
- **Hors ligne** : le site s'installe comme une application (PWA) et fonctionne sans Internet.
- **Partage** : bouton « Partager mon score » à la fin des parties.
- **Pause automatique** : les jeux en temps réel se mettent en pause quand l'onglet change ou que le menu s'ouvre.
- **Accessibilité** : clavier, lecteurs d'écran (labels et zones d'annonce), contrastes.
- **Mobile** : commandes tactiles et affichage adapté aux petits écrans.
- **Accueil** : filtres par catégorie, jeu au hasard, aperçus visuels et records sur les cartes.

## Technologies

HTML, CSS et JavaScript uniquement (pas de serveur, pas de bibliothèque). Le service worker et le manifeste permettent l'installation et le mode hors ligne sur GitHub Pages.

## Structure du projet

- `index.html`, `styles.css`, `app-home.js` : page d'accueil.
- `index-<jeu>.html`, `app-<jeu>.js`, `style-<jeu>.css` : les jeux (Checkers utilise des modules dans `*-checkers.js`).
- `site.js`, `site.css` : code et styles communs (menu, records, succès, défi du jour, sauvegardes, sons, thème, plein écran, partage).
- `index-daily.html`, `app-daily.js`, `styles-daily.css` : page « Défi du jour ».
- `index-sudoku.html`, `app-sudoku.js`, `style-sudoku.css` : jeu Sudoku.
- `index-records.html`, `app-records.js` : page « Mes records ».
- `index-achievements.html`, `app-achievements.js` : page « Succès ».
- `manifest.webmanifest`, `sw.js`, `icon-*.png`, `apple-touch-icon.png` : application installable et hors ligne.
- `og-image.png`, `favicon.svg`, `images/` : images du site.

## Lancer le site en local

Ouvrir un terminal dans le dossier du projet puis :

```bash
python3 -m http.server 8000
```

Ouvrir ensuite http://localhost:8000 dans le navigateur.

## Auteur

Guillaume Becker – https://gubecke.github.io/
