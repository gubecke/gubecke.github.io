# Guillaume Becker Games

Site de jeux gratuits dans le navigateur, créé par Guillaume Becker.
Il est en ligne ici : **https://gubecke.github.io/**

## Les jeux

| Jeu | Description |
| --- | --- |
| Snake | Mange des fruits, grandis et évite les murs et ta queue, en vitesse lente, normale ou rapide. |
| 2048 | Fais glisser les tuiles et combine-les pour atteindre 2048, en 4 × 4, 5 × 5 ou 6 × 6. |
| Memory | Retrouve les paires de cartes cachées en un minimum de coups. |
| Démineur | Découvre toutes les cases sans toucher une mine, avec 3 niveaux et un niveau personnalisé. |
| Wack-A-Mole | Tape sur les taupes le plus vite possible en 60 secondes. |
| Break-out | Casse toutes les briques avec la balle et la raquette. |
| Frogger | Traverse la route et la rivière sans te faire écraser. |
| Space-Invaders | Élimine les envahisseurs avant qu'ils n'atteignent le bas de la grille. |
| Pong | Renvoie la balle et bats l'ordinateur ou un ami, avec un mode 4 raquettes (2 par côté). |
| Checkers | Joue aux dames contre l'ordinateur, avec prise obligatoire et prises multiples. |
| Connect-four | Aligne quatre jetons avant ton adversaire, seul ou à deux. |
| Tic-Tac-Toe | Aligne trois symboles et gagne la partie, seul ou à deux. |
| Rock-Paper-Scissors | Joue au pierre-feuille-ciseaux contre l'ordinateur. |
| Sudoku | Remplis une grille de 9 × 9 avec les chiffres de 1 à 9, avec 4 niveaux de difficulté et 3 indices par grille. |
| Solitaire | Range les cartes par couleur, de l'As au Roi, avec 1 ou 3 cartes tirées. |
| Mastermind | Trouve le code secret de 4 pions de couleur en un minimum d'essais. |

## Fonctionnalités

- **Défi du jour** : chaque jour, les mêmes parties de 2048, de Démineur et de Sudoku pour tout le monde, avec un seul essai par jeu et une série de jours réussis.
- **Reprendre une partie** : la partie en cours est sauvegardée (2048, Démineur, Connect-four, Checkers, Sudoku) et reprise à la réouverture.
- **Sudoku** : générateur de grilles à solution unique, 4 niveaux, notes au crayon, 3 indices par grille et annulation.
- **Records enrichis** : meilleurs scores, victoires, séries de victoires, temps de jeu total et par jeu, historique des 20 dernières parties et graphique du temps de jeu des 7 derniers jours (page « Mes records » avec effacement).
- **Succès** : 40 badges à débloquer (page « Succès »).
- **Profils locaux** : plusieurs joueurs sur le même appareil, chacun avec ses records, ses succès, son défi du jour et ses parties sauvegardées. Change de joueur ou crée-en un dans le menu ☰ (jusqu'à 8 joueurs).
- **Tutoriels** : un mini-tutoriel de 3 étapes s'affiche à la première ouverture de chaque jeu. Le bouton « Revoir les règles » du menu le rouvre.
- **Ordinateur** : modes solo avec plusieurs niveaux de difficulté (Checkers, Connect-four, Tic-Tac-Toe, Pong, Démineur).
- **Annuler et indice** : bouton « Annuler » et bouton « Indice » dans Checkers, Connect-four et Tic-Tac-Toe.
- **Sons** : petits sons courts, coupés par défaut, activables dans le menu.
- **Mode sombre** : bouton dans le menu, choix mémorisé.
- **Accessibilité** : clavier, lecteurs d'écran (labels et zones d'annonce), symboles en plus des couleurs (Connect-four, Checkers, Sudoku, Mastermind), modes « Contraste élevé » et « Grande taille du texte » dans le menu.
- **Mise à jour sans surprise** : un bandeau « Une nouvelle version est prête » s'affiche quand le service worker détecte une nouvelle version, avec un bouton « Recharger ». Une page hors ligne dédiée s'affiche si une page n'est pas en cache.
- **Installation** : bouton « Installer l'application » sur la page d'accueil quand le navigateur le permet (PWA).
- **Hors ligne** : le site s'installe comme une application et fonctionne sans Internet.
- **Partage** : bouton « Partager mon score » (texte, lien et image du score sur les appareils compatibles), lien du défi du jour avec archives par date (`index-daily.html?date=AAAA-MM-JJ`) et lien d'une grille 2048 (`index-2048.html?state=...`).
- **Contact** : lien « Signaler un problème » dans le menu (ouvre le logiciel de messagerie).
- **Pause automatique** : les jeux en temps réel se mettent en pause quand l'onglet change ou que le menu s'ouvre.
- **Mobile** : commandes tactiles et affichage adapté aux petits écrans.
- **Accueil** : filtres par catégorie, jeu au hasard, aperçus visuels et records sur les cartes.
- **Qualité** : script `scripts/check-site.mjs` pour vérifier les liens, le cache hors ligne, la syntaxe JS et le poids des fichiers.

## Technologies

HTML, CSS et JavaScript uniquement (pas de serveur, pas de bibliothèque). Le service worker et le manifeste permettent l'installation et le mode hors ligne sur GitHub Pages.

## Structure du projet

- `index.html`, `styles.css`, `app-home.js` : page d'accueil.
- `index-<jeu>.html`, `app-<jeu>.js`, `style-<jeu>.css` : les jeux (Checkers utilise des modules dans `*-checkers.js`).
- `site.js`, `site.css` : code et styles communs (menu, records, succès, défi du jour, sauvegardes, sons, thème, plein écran, partage).
- `index-daily.html`, `app-daily.js`, `styles-daily.css` : page « Défi du jour ».
- `index-sudoku.html`, `app-sudoku.js`, `style-sudoku.css` : jeu Sudoku.
- `index-solitaire.html`, `app-solitaire.js`, `style-solitaire.css` : jeu Solitaire.
- `index-mastermind.html`, `app-mastermind.js`, `style-mastermind.css` : jeu Mastermind.
- `index-records.html`, `app-records.js` : page « Mes records ».
- `index-achievements.html`, `app-achievements.js` : page « Succès ».
- `accessibility.css` : symboles, contraste élevé et grande taille du texte (chargé par `site.js` sur toutes les pages).
- `offline.html` : page hors ligne dédiée.
- `scripts/check-site.mjs` : vérification automatique du site.
- `manifest.webmanifest`, `sw.js`, `icon-*.png`, `apple-touch-icon.png` : application installable et hors ligne.
- `og-image.png`, `favicon.svg`, `images/` : images du site.

## Lancer le site en local

Ouvrir un terminal dans le dossier du projet puis :

```bash
python3 -m http.server 8000
```

Ouvrir ensuite http://localhost:8000 dans le navigateur.

## Vérifier le site

Node.js suffit, sans installation :

```bash
node scripts/check-site.mjs
```

Le script vérifie les liens locaux, les fichiers du cache hors ligne, la syntaxe JavaScript, l'absence de `alert/confirm/prompt` et le poids des fichiers.

## Auteur

Guillaume Becker – https://gubecke.github.io/
