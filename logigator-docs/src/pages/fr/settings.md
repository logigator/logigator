# Paramètres

## Thème et langue {#theme-and-language}

Le thème et la langue se trouvent dans le menu du compte, ouvert par le bouton de compte à l'extrémité droite de la barre de titre. Dans la disposition tactile, c'est l'avatar en haut à gauche.

![Le menu du compte avec le thème et la langue.](./images/account-menu.webp)

Thème bascule entre Clair et Sombre. Sombre est la valeur par défaut. Langue propose English, Deutsch, Français et Español. Les deux s'appliquent immédiatement et valent aussi pour le site Logigator : changer la langue dans l'éditeur la change aussi sur le site, et inversement.

## Paramètres de l'éditeur {#editor-settings}

Paramètres de l'éditeur, dans le menu Édition, ouvre les paramètres de l'éditeur lui-même. Dans la disposition tactile, l'entrée se trouve dans le menu du projet, qui s'ouvre d'un appui sur le nom du projet. Un changement s'applique immédiatement.

![La boîte de dialogue « Paramètres de l'éditeur ».](./images/editor-settings.webp)

| Paramètre                                      | Par défaut | Effet                                                                                                                                                                                                                        |
| ---------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Afficher la grille                             | activé     | Dessine la grille de points. Les composants s'alignent sur la grille dans tous les cas.                                                                                                                                      |
| Démarrage automatique de la simulation         | activé     | Lance le circuit dès que vous entrez en [simulation](docs:simulation). Désactivé, elle attend en pause au tick 0.                                                                                                            |
| Mettre en évidence les conflits                | activé     | Pendant la [simulation](docs:simulation#conflicting-signals), dessine un fil en orange quand les sorties qui le pilotent donnent des valeurs différentes, ou quand une bascule SR a reçu un front d'horloge avec S et R à 1. |
| Faire glisser la sélection en mode Déplacement | activé     | Un glisser avec Déplacement qui commence dans la sélection déplace la sélection. Désactivé, tout glisser déplace la vue.                                                                                                     |
| Compteur FPS                                   | désactivé  | Affiche les images par seconde dans le coin du plan de travail.                                                                                                                                                              |
| Afficher les conseils d'intégration            | activé     | Affiche un conseil la première fois que vous rencontrez quelque chose de nouveau dans l'éditeur. Voir [Prise en main](docs:getting-started#tutorial-and-tips).                                                               |

Ces six paramètres, vos raccourcis clavier et l'état de la minicarte sont enregistrés uniquement dans ce navigateur. Un autre navigateur ou appareil démarre avec les valeurs par défaut, et effacer les données du site les réinitialise.

## Voir aussi {#see-also}

- [Prise en main](docs:getting-started) : le tutoriel et les conseils
- [Simulation](docs:simulation) : où agissent le démarrage automatique et la mise en évidence des conflits
- [Cloud et partage](docs:cloud) : connexion et compte
