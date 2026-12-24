import type { WorkMode } from '../app/work-mode/work-mode.enum';
import type { ShortcutActionEnum } from '../app/shortcuts/shortcut-action.enum';
import type { ComponentCategory } from '@logigator/core';
import type { TranslationSchema } from '../app/translation/translation-schema.model';
import { consentFr } from '@logigator/core/consent-text/fr';

const fr: TranslationSchema = {
  common: {
    showMore: 'Afficher plus',
    showLess: 'Afficher moins',
    save: 'Enregistrer',
    cancel: 'Annuler',
    untitled: 'Sans titre',
    close: 'Fermer',
    back: 'Retour',
    dismiss: 'Masquer',
    firstPage: 'Première page',
    previousPage: 'Page précédente',
    nextPage: 'Page suivante',
    lastPage: 'Dernière page',
    formatting: 'Mise en forme',
    heading1: 'Titre 1',
    heading2: 'Titre 2',
    heading3: 'Titre 3',
    bold: 'Gras',
    italic: 'Italique',
    code: 'Code',
    link: 'Lien',
    bulletedList: 'Liste à puces',
    numberedList: 'Liste numérotée',
    quote: 'Citation',
    codeBlock: 'Bloc de code',
    divider: 'Séparateur',
    table: 'Tableau',
    linkTools: 'Lien',
    linkText: 'lien',
    linkUrl: 'Adresse du lien',
    removeLink: 'Supprimer le lien',
    tableTools: 'Tableau',
    insertRowAbove: 'Insérer une ligne au-dessus',
    insertRowBelow: 'Insérer une ligne en dessous',
    insertColumnBefore: 'Insérer une colonne à gauche',
    insertColumnAfter: 'Insérer une colonne à droite',
    deleteRow: 'Supprimer la ligne',
    deleteColumn: 'Supprimer la colonne',
    deleteTable: 'Supprimer le tableau',
    alignLeft: 'Aligner à gauche',
    alignCenter: 'Centrer',
    alignRight: 'Aligner à droite',
    viewMode: 'Affichage',
    richText: 'Texte enrichi',
    markdownSource: 'Markdown',
    moved: 'Déplacé en position {{position}} sur {{total}}'
  },
  user: {
    loadFailed: 'Impossible de charger votre compte. Veuillez vous reconnecter.'
  },
  userSettings: {
    notSignedIn: 'Non connecté',
    offline: 'Hors ligne',
    theme: 'Thème',
    language: 'Langue',
    myProjects: 'Mes projets',
    myComponents: 'Mes composants',
    account: 'Compte',
    logOut: 'Se déconnecter',
    logIn: 'Se connecter',
    signUp: "S'inscrire"
  },
  theming: {
    light: 'Clair',
    dark: 'Sombre'
  },
  consent: consentFr,
  hexEditor: {
    wordView: 'Mots',
    byteView: 'Octets',
    hex: 'Hex',
    decimal: 'Décimal',
    octal: 'Octal',
    binary: 'Binaire',
    address: 'Adr',
    goto: "Aller à l'adresse",
    gotoPlaceholder: 'Adresse…',
    activeAddress: 'Adresse',
    value: 'Valeur',
    noActiveCell: 'Aucune cellule sélectionnée',
    notLoaded: 'Non chargée',
    clear: 'Effacer',
    copy: 'Copier',
    follow: 'Suivre',
    clearConfirm: 'Effacer tout le contenu de la mémoire ?',
    copyFailed: 'Impossible de copier dans le presse-papiers.',
    viewLabel: 'Regroupement de cellules',
    radixLabel: 'Base numérique'
  },
  settings: {
    title: "Paramètres de l'éditeur",
    options: {
      fpsCounter: 'Compteur FPS',
      showGrid: 'Afficher la grille',
      autoStartSimulation: 'Démarrage automatique de la simulation',
      dragSelectionInPanMode: 'Faire glisser la sélection en mode Déplacement',
      highlightConflicts: 'Mettre en évidence les conflits',
      onboardingTips: "Afficher les conseils d'intégration"
    },
    descriptions: {
      fpsCounter:
        'Affiche les images par seconde dans le coin du plan de travail.',
      showGrid:
        "Dessine la grille de points. Les composants s'alignent sur la grille dans tous les cas.",
      autoStartSimulation:
        'Lance le circuit dès que vous entrez en simulation. Désactivé, elle attend en pause au tick 0.',
      dragSelectionInPanMode:
        'Un glisser avec Déplacement qui commence dans la sélection déplace la sélection. Désactivé, tout glisser déplace la vue.',
      highlightConflicts:
        "Pendant la simulation, dessine un fil en orange quand les sorties qui le pilotent donnent des valeurs différentes, ou quand une bascule SR a reçu un front d'horloge avec S et R à 1.",
      onboardingTips:
        "Affiche un conseil la première fois que vous rencontrez quelque chose de nouveau dans l'éditeur."
    }
  },
  minimap: {
    expand: 'Afficher la minicarte',
    collapse: 'Masquer la minicarte'
  },
  components: {
    category: {
      hidden: 'Masqué',
      logicGates: 'Portes logiques',
      addersAndSelectors: 'Additionneurs et sélecteurs',
      memory: 'Mémoire',
      timing: 'Temporisation',
      inputs: 'Entrées',
      outputs: 'Sorties',
      port: 'Ports',
      user: 'Composants utilisateur'
    } satisfies Record<ComponentCategory, string>,
    def: {
      NOT: {
        name: 'Porte NON',
        description:
          'Une porte NON est une porte logique numérique qui réalise la **négation** logique. Une entrée HIGH (1) donne une sortie LOW (0), et une entrée LOW (0) une sortie HIGH (1).'
      },
      AND: {
        name: 'Porte ET',
        description:
          "Une porte ET est une porte logique numérique qui réalise la **conjonction** logique. Une sortie HIGH (1) n'est produite que si toutes les entrées de la porte ET sont HIGH (1). Si une entrée est LOW (0), la sortie est LOW."
      },
      OR: {
        name: 'Porte OU',
        description:
          "Une porte OU est une porte logique numérique qui réalise la **disjonction** logique. Une sortie HIGH (1) est produite si au moins une entrée de la porte OU est HIGH (1). La sortie n'est LOW (0) que si toutes les entrées sont LOW (0)."
      },
      XOR: {
        name: 'Porte XOR',
        description:
          "Une porte XOR est une porte logique numérique qui réalise la **disjonction exclusive**. Une sortie HIGH (1) est produite si un nombre impair d'entrées de la porte XOR sont HIGH (1)."
      },
      DELAY: {
        name: 'Retard',
        description:
          'Un tampon qui transmet son entrée inchangée, en ajoutant un tick de retard de simulation au signal.'
      },
      CLOCK: {
        name: 'Horloge',
        description:
          "Fait basculer sa sortie en boucle : LOW pendant le retard configuré, puis HIGH. En signal carré, elle reste HIGH aussi longtemps qu'elle était LOW ; en impulsion, pendant un tick. Mettre l'entrée `STP` à HIGH arrête l'horloge et maintient sa sortie à LOW ; elle recommence un cycle dès que `STP` repasse à LOW.",
        options: {
          mode: "Forme d'onde",
          speed: 'Retard'
        },
        modes: {
          square: 'Carré',
          pulse: 'Impulsion'
        }
      },
      TUNNEL: {
        name: 'Tunnel',
        description:
          'Fonctionne comme un fil, mais sans fil : tous les tunnels portant la **même étiquette** sont électriquement connectés.'
      },
      HALF_ADDER: {
        name: 'Demi-additionneur',
        description:
          'Additionne deux nombres de 1 bit. `S` porte le bit de somme et `C` le bit de retenue.'
      },
      FULL_ADDER: {
        name: 'Additionneur complet',
        description:
          'Additionne trois nombres de 1 bit (deux opérandes et une retenue entrante). `S` porte le bit de somme et `C` le bit de retenue.'
      },
      ROM: {
        name: 'ROM',
        description:
          'Mémoire morte. Les sorties portent le mot stocké à l’adresse présente sur les entrées `A`. Son contenu se définit avec **Modifier le contenu** et ne peut pas changer pendant la simulation.',
        options: {
          wordSize: 'Taille de mot',
          addressSize: "Taille d'adresse",
          data: 'Modifier le contenu',
          dataEditorTitle: 'Modifier le contenu de la ROM'
        }
      },
      D_FF: {
        name: 'Bascule D',
        description:
          "Conserve un bit d'état. L'état présent sur `D` est enregistré sur le front montant de `CLK` ; `Q` porte l'état et `!Q` son inverse."
      },
      JK_FF: {
        name: 'Bascule JK',
        description:
          "Conserve un bit d'état. Sur le front montant de `CLK` :\n\n- un `J` à HIGH met l'état à 1\n- un `K` à HIGH le remet à 0\n- les deux à HIGH le basculent\n\n`Q` porte l'état et `!Q` son inverse."
      },
      SR_FF: {
        name: 'Bascule SR',
        description:
          "Conserve un bit d'état. Sur le front montant de `CLK` :\n\n- un `S` à HIGH met l'état à 1\n- un `R` à HIGH le remet à 0\n\n`Q` porte l'état et `!Q` son inverse."
      },
      RNG: {
        name: 'Générateur de nombres aléatoires',
        description:
          'Génère des données aléatoires sur ses sorties à chaque front montant de `CLK`.'
      },
      RAM: {
        name: 'RAM',
        description:
          'Mémoire vive. Les sorties montrent le mot stocké à l’adresse présente sur les entrées d’adresse. Sur le front montant de `CLK`, tant que `WE` est à HIGH, elle stocke à cette adresse le mot présent sur les entrées de données. En lecture sur horloge, les sorties ne changent qu’au front montant de `CLK`, qui lit le mot adressé ou montre celui qu’elle vient de stocker.',
        options: {
          wordSize: 'Taille de mot',
          addressSize: "Taille d'adresse",
          read: 'Lecture'
        },
        reads: {
          async: 'Immédiate',
          clocked: 'Sur horloge'
        }
      },
      DECODER: {
        name: 'Décodeur',
        description:
          "Décodeur binaire 1 parmi n. Active exactement la sortie dont l'index est égal à la valeur binaire présente sur les entrées."
      },
      ENCODER: {
        name: 'Encodeur',
        description:
          "Encodeur binaire 2ⁿ vers n. Produit l'index binaire de l'entrée active la plus élevée. `V` est HIGH tant qu'une entrée est active, ce qui distingue l'entrée 0 de l'absence d'entrée.",
        options: {
          validOutput: 'Sortie de validité'
        }
      },
      MUX: {
        name: 'Multiplexeur',
        description:
          "Achemine vers l'unique sortie l'entrée de données désignée par les lignes de sélection.",
        options: {
          selectLines: 'Lignes de sélection'
        }
      },
      DEMUX: {
        name: 'Démultiplexeur',
        description:
          "Achemine l'entrée de données `I` vers la sortie désignée par les lignes de sélection.",
        options: {
          selectLines: 'Lignes de sélection',
          pinOrder: 'Ordre des broches'
        }
      },
      TEXT: {
        name: 'Texte',
        description:
          "Une annotation textuelle placée sur le canevas. Le point marque le point d'ancrage de l'étiquette.",
        options: {
          text: 'Modifier le texte',
          placeholder: 'Saisissez du texte…',
          fontSize: 'Taille de police'
        }
      },
      INPUT: {
        name: 'Entrée',
        description:
          "Une fiche d'entrée. Définit l'un des ports d'entrée d'un composant personnalisé ; son étiquette nomme le port et son ordre en détermine la position."
      },
      OUTPUT: {
        name: 'Sortie',
        description:
          "Une fiche de sortie. Définit l'un des ports de sortie d'un composant personnalisé ; son étiquette nomme le port et son ordre en détermine la position."
      },
      BUTTON: {
        name: 'Bouton',
        description:
          "Un bouton poussoir. Pendant que la simulation tourne, sa sortie est activée tant qu'il est maintenu enfoncé."
      },
      GAMEPAD: {
        name: 'Manette',
        description:
          "Une manette de jeu avec une sortie par bouton, activée tant que le bouton est maintenu enfoncé. Pendant que la simulation tourne, cliquer dessus ouvre une manette à l'écran que vous pilotez au clavier, à la souris ou avec une manette physique.",
        options: {
          face: "Boutons d'action",
          shoulders: 'Boutons de tranche',
          menu: 'Boutons de menu',
          names: 'Noms des boutons'
        },
        controls: {
          up: 'Haut',
          down: 'Bas',
          left: 'Gauche',
          right: 'Droite',
          a: 'A',
          b: 'B',
          x: 'X',
          y: 'Y',
          l: 'L',
          r: 'R',
          select: 'Select',
          start: 'Start'
        },
        pad: {
          control: '{{control}}, touche {{key}}',
          namedControl: '{{name}}, {{control}}, touche {{key}}',
          unboundControl: '{{control}}, aucune touche',
          namedUnboundControl: '{{name}}, {{control}}, aucune touche',
          nameFor: 'Nom de {{control}}',
          pressKey: 'Appuyez sur une touche…'
        },
        window: {
          keyboardActive: 'Clavier actif',
          keyboardInactive: 'Cliquez ici pour utiliser le clavier',
          assignKeys: 'Attribuer les touches',
          controller: 'Manette',
          controllerNone: 'Aucune',
          controllerHint:
            'Appuyez sur un bouton de votre manette pour la connecter',
          controllerUnsupported:
            "La disposition de cette manette n'est pas prise en charge"
        },
        assign: {
          hint: 'Cliquez sur une commande, puis appuyez sur une touche',
          reset: 'Rétablir les valeurs par défaut',
          done: 'Terminé',
          prompt: 'Appuyez sur une touche pour {{control}}',
          assigned: '{{control}} : {{key}}',
          swapped: '{{control}} : {{key}} (échangée avec {{other}})',
          cleared: '{{control}} : aucune touche',
          resetDone: 'Touches rétablies par défaut'
        },
        names: {
          hint: "Les noms s'affichent à côté des boutons et sur les ports. Un champ vide garde le nom par défaut.",
          outsideFont:
            'Certains de ces caractères ne peuvent pas être dessinés sur la carte : les libellés des ports les omettent.'
        }
      },
      KEYBOARD: {
        name: 'Clavier',
        description:
          "Un clavier.\n\n- `D0`–`D7` portent le code Latin-1 de la dernière touche appuyée\n- `STB` émet une impulsion à chaque appui\n- `KD` est activé tant qu'une touche est maintenue enfoncée\n\nPendant que la simulation tourne, cliquer dessus ouvre une fenêtre qui reçoit votre saisie.",
        window: {
          field: 'Taper dans le circuit',
          onD: 'Sur D',
          typing: 'Vous tapez dans le circuit · Maj+Tab pour sortir',
          clickToType: 'Cliquez ici pour taper',
          tapToType: 'Touchez ici pour taper',
          skippedOne: "{{char}} n'est pas un caractère Latin-1 et a été ignoré",
          skippedMany:
            "{{count}} caractères n'étaient pas Latin-1 et ont été ignorés",
          truncated: 'Seuls les {{limit}} premiers caractères ont été envoyés',
          refused:
            "Rien n'a été envoyé : attendez que les caractères en cours d'envoi soient partis",
          sending: 'Envoi : {{count}}…',
          cancelSending: "Arrêter l'envoi",
          typeText: 'Saisir du texte…'
        },
        typeText: {
          header: 'Saisir du texte',
          label: 'Texte à envoyer au clavier',
          skippedOne: "{{char}} n'est pas un caractère Latin-1 et sera ignoré",
          skippedMany:
            '{{count}} caractères ne sont pas Latin-1 et seront ignorés',
          doesNotFit:
            "Attendez que les caractères en cours d'envoi soient partis : ce texte ne tient pas encore derrière eux",
          send: 'Envoyer',
          cancel: 'Annuler'
        }
      },
      TERMINAL: {
        name: 'Terminal',
        description:
          'Un écran de texte. Sur le front montant de `CLK`, il affiche le caractère dont le code est sur `D0`–`D7`. Des codes comme le saut de ligne et le retour arrière déplacent le curseur à la place.\n\nPendant que la simulation tourne, cliquer dessus ouvre une fenêtre avec tout ce qu’il a affiché.',
        options: {
          columns: 'Colonnes',
          rows: 'Lignes',
          textSize: 'Taille du texte'
        },
        textSizes: {
          small: 'Petite',
          large: 'Grande'
        },
        window: {
          copyAll: 'Tout copier',
          copied: 'Texte du terminal copié dans le presse-papiers.',
          copyFailed: 'Impossible de copier le texte du terminal.',
          lostOne: '1 caractère perdu',
          lostMany: '{{count}} caractères perdus'
        }
      },
      PULSE_BUTTON: {
        name: 'Bouton à impulsion',
        description:
          "Un bouton à impulsion. Pendant que la simulation tourne, cliquer dessus émet une seule impulsion d'un tick sur sa sortie."
      },
      SWITCH: {
        name: 'Interrupteur',
        description:
          'Un interrupteur à verrouillage. Pendant que la simulation tourne, cliquer dessus bascule sa sortie entre activé et désactivé.'
      },
      LED: {
        name: 'LED',
        description:
          "S'allume tant que le fil connecté à son entrée est alimenté."
      },
      SEGMENT_DISPLAY: {
        name: 'Affichage à segments',
        description:
          "Affiche la valeur binaire présente sur ses entrées (l'entrée 0 est le bit de poids faible) sous forme de nombre dans la base configurée.",
        options: {
          base: 'Base'
        }
      },
      LED_MATRIX: {
        name: 'Matrice de LED',
        description:
          "Une grille carrée de LED qui affiche une image. Sur le front montant de `CLK`, les entrées de données sont verrouillées dans la ligne désignée par les entrées d'adresse.",
        options: {
          size: 'Largeur/Hauteur'
        }
      }
    },
    options: {
      direction: 'Direction',
      inputs: 'Entrées',
      outputs: 'Sorties',
      label: 'Étiquette',
      index: 'Index',
      nameMap: {
        summary: '{{count}} nommé(s)'
      },
      memory: {
        summary: '{{count}} sur {{total}} mots remplis',
        empty: 'Vide'
      }
    }
  },
  sideBar: {
    title: 'Composants',
    search: 'Rechercher…',
    outdatedInstances:
      '{{count}} instance(s) placée(s) de ce composant ne sont plus à jour'
  },
  board: {
    panel: 'Plan de circuit'
  },
  tabBar: {
    mainProject: 'Projet principal',
    close: 'Fermer',
    landmark: 'Projets ouverts'
  },
  portsPanel: {
    title: 'Ports',
    badge: 'composant',
    inputs: 'Entrées',
    outputs: 'Sorties',
    noInputs: "Aucune fiche d'entrée",
    noOutputs: 'Aucune fiche de sortie',
    inputName: 'Entrée {{index}}',
    outputName: 'Sortie {{index}}',
    nameLabel: 'Nom de {{name}}, port {{position}}'
  },
  statusBar: {
    modes: {
      pan: 'Déplacement : faites glisser pour déplacer le plan de travail · molette ou pincement pour zoomer',
      wireTool:
        "Outil fil : faites glisser pour tracer · touchez un port pour l'inverser · touchez une jonction pour connecter/déconnecter · touchez pour sélectionner · {{additiveKey}} pour ajouter ou retirer",
      sel: 'Sélection : faites glisser un cadre pour sélectionner · faites glisser la sélection pour la déplacer · maintenez {{scissorKey}} pour couper les fils',
      selExact:
        'Couper les fils : faites glisser un cadre pour sélectionner · les fils sont coupés à son bord',
      erase:
        'Gomme : cliquez ou faites glisser sur les éléments pour les supprimer',
      placeComp:
        'Placement de {{componentName}} : faites glisser pour positionner · Échap pour annuler',
      simulation:
        'Simulation : cliquez sur les interrupteurs, appuyez sur les boutons · faites glisser pour vous déplacer'
    } satisfies Record<WorkMode, string>,
    saved: 'Enregistré',
    unsaved: 'Modifications non enregistrées',
    selected: 'Sélectionnés'
  },
  titleBar: {
    menuBar: {
      file: {
        label: 'Fichier',
        items: {
          newProject: {
            label: 'Nouveau projet'
          },
          newComponent: {
            label: 'Nouveau composant'
          },
          open: {
            label: 'Ouvrir'
          },
          restoreUnsaved: {
            label: 'Restaurer les circuits non enregistrés'
          },
          save: {
            label: 'Enregistrer'
          },
          uploadCloud: {
            label: 'Téléverser vers le cloud'
          },
          share: {
            label: 'Partager'
          },
          cloneShare: {
            label: 'Cloner vers mes projets'
          },
          cloneShareComponent: {
            label: 'Cloner vers mes composants'
          },
          exportFile: {
            label: 'Exporter vers un fichier'
          },
          generateImage: {
            label: 'Générer une image'
          },
          installApp: {
            label: "Installer l'application"
          }
        }
      },
      edit: {
        label: 'Édition',
        items: {
          undo: {
            label: 'Annuler'
          },
          redo: {
            label: 'Rétablir'
          },
          cut: {
            label: 'Couper'
          },
          copy: {
            label: 'Copier'
          },
          paste: {
            label: 'Coller'
          },
          delete: {
            label: 'Supprimer'
          },
          repairWires: {
            label: 'Réparer les fils'
          }
        }
      },
      view: {
        label: 'Affichage',
        items: {
          zoomIn: {
            label: 'Zoom avant'
          },
          zoomOut: {
            label: 'Zoom arrière'
          },
          zoom100: {
            label: 'Zoom 100 %'
          }
        }
      },
      help: {
        label: 'Aide',
        items: {
          documentation: {
            label: 'Documentation'
          },
          changelog: {
            label: 'Nouveautés'
          },
          cookieSettings: {
            label: 'Paramètres des cookies'
          },
          about: {
            label: 'À propos'
          }
        }
      }
    },
    rename: {
      label: 'Renommer le projet',
      cancel: 'Annuler',
      error: 'Impossible de renommer le projet.'
    },
    fork: {
      label: 'Fork',
      title: 'Forké depuis {{lineage}}',
      lineageEntry: '{{name}} par {{author}}'
    }
  },
  discardChanges: {
    header: 'Abandonner les modifications ?',
    message:
      'Le projet actuel comporte des modifications non enregistrées qui seront perdues. Continuer quand même ?',
    accept: 'Abandonner',
    reject: 'Annuler'
  },
  changelogDialog: {
    header: 'Nouveautés',
    loading: 'Chargement des nouveautés…',
    loadError: 'Impossible de charger les nouveautés.',
    close: 'Fermer'
  },
  documentation: {
    header: 'Documentation',
    loading: 'Chargement de la page…',
    loadError: 'Impossible de charger cette page.',
    back: 'Tous les sujets',
    learnMore: 'En savoir plus',
    help: 'Aide',
    search: {
      label: 'Rechercher dans la documentation',
      placeholder: 'Rechercher…',
      loading: 'Chargement de la documentation…',
      empty: 'Aucun résultat pour « {{query}} ».'
    },
    sections: {
      basics: 'Bases',
      building: 'Construction de circuits',
      components: 'Composants',
      simulation: 'Simulation',
      projects: 'Projets et cloud'
    },
    pages: {
      gettingStarted: 'Prise en main',
      boardAndTools: 'Plan de travail et outils',
      phonesAndTablets: 'Téléphones et tablettes',
      shortcuts: 'Raccourcis clavier',
      settings: 'Paramètres',
      wiresAndConnections: 'Fils et connexions',
      customComponents: 'Composants personnalisés',
      componentsAndOptions: 'Composants et options',
      logicGates: 'Portes logiques',
      addersAndSelectors: 'Additionneurs et sélecteurs',
      memory: 'Mémoire',
      clockAndTiming: 'Temporisation',
      inputs: 'Entrées',
      outputs: 'Sorties',
      simulation: 'Simulation',
      inspection: 'Inspection et surveillances',
      savingAndFiles: 'Enregistrement et fichiers',
      cloud: 'Cloud et partage'
    }
  },
  aboutDialog: {
    header: 'À propos de Logigator',
    tagline:
      'Un éditeur et simulateur de circuits logiques, gratuit et open source.',
    version: 'Version',
    commit: 'Commit',
    buildDate: 'Date de compilation',
    license: 'Licence',
    licenseName: 'GNU AGPL v3',
    copyright: '© 2019–{{year}} Logigator',
    repository: 'Dépôt',
    privacyPolicy: 'Politique de confidentialité',
    imprint: 'Mentions légales',
    close: 'Fermer'
  },
  openProjectDialog: {
    title: 'Ouvrir un projet',
    localProjects: 'Projets locaux',
    cloudProjects: 'Projets cloud',
    fromFile: "À partir d'un fichier",
    notLoggedIn: 'Connectez-vous pour voir vos projets cloud',
    close: 'Fermer',
    loading: 'Chargement…',
    uploadPrompt: 'Ouvrez un fichier de circuit enregistré sur votre appareil.',
    chooseFile: 'Choisir un fichier',
    deleteProject: 'Supprimer le projet',
    renameProject: 'Renommer le projet',
    uploadProject: 'Téléverser vers le cloud',
    shareProject: 'Partager',
    cancelRename: 'Annuler',
    deleteConfirmMessage:
      'Voulez-vous vraiment supprimer « {{name}} » ? Cette action est irréversible.',
    deleteAccept: 'Supprimer',
    deleteReject: 'Annuler',
    searchPlaceholder: 'Rechercher des projets…',
    searchButton: 'Rechercher',
    noSearchResults: 'Aucun projet trouvé',
    lastEdited: 'Dernière modification',
    errors: {
      listLocal: 'Impossible de charger vos projets locaux.',
      openLocal: "Impossible d'ouvrir le projet local.",
      deleteLocal: 'Impossible de supprimer le projet local.',
      renameLocal: 'Impossible de renommer le projet local.',
      listCloud: 'Impossible de charger vos projets cloud.',
      openCloud: "Impossible d'ouvrir le projet cloud.",
      deleteCloud: 'Impossible de supprimer le projet cloud.',
      renameCloud: 'Impossible de renommer le projet cloud.',
      importFailed: "Impossible d'importer le fichier.",
      importForeign:
        "Ce n'est pas un fichier Logigator. Les fichiers exportés depuis l'éditeur se terminent par .lgix ou .json.",
      importDamaged: 'Le fichier est endommagé et ne peut pas être ouvert.',
      importNewer:
        'Ce fichier a été créé avec une version plus récente de Logigator. Rechargez la page pour obtenir la dernière version, puis réessayez.',
      readFailed: 'Impossible de lire le fichier sélectionné.'
    }
  },
  saveProjectDialog: {
    name: 'Nom',
    destination: 'Destination',
    destinationCloud: 'Cloud',
    destinationLocal: 'Local',
    notLoggedIn:
      'Vous devez être connecté pour enregistrer des projets dans le cloud.',
    visibilityLabel: 'Qui peut l’ouvrir',
    localWarning:
      'Un projet local n’existe que dans ce navigateur. Effacer les données de site du navigateur le supprime.'
  },
  newComponentDialog: {
    name: 'Nom',
    symbol: 'Symbole',
    description: 'Description',
    store: 'Stockage',
    storeCloud: 'Cloud',
    storeLocal: 'Local',
    notLoggedIn:
      'Vous devez être connecté pour enregistrer des composants dans le cloud.',
    visibilityLabel: 'Qui peut l’ouvrir',
    localWarning:
      'Un composant local n’existe que dans ce navigateur. Effacer les données de site du navigateur le supprime.',
    create: 'Créer'
  },
  uploadComponent: {
    button: 'Téléverser vers le cloud',
    signInTooltip: 'Connectez-vous pour téléverser vers le cloud'
  },
  visibility: {
    private: {
      label: 'Vous uniquement',
      hint: 'Personne d’autre que vous ne peut l’ouvrir, même avec le lien.'
    },
    unlisted: {
      label: 'Toute personne avec le lien',
      hint: 'Quiconque détient le lien peut l’ouvrir en lecture seule. Il reste hors des listes communautaires et hors des moteurs de recherche.'
    },
    public: {
      label: 'Tout le monde',
      hint: 'Dans les listes communautaires, ouvert à tout le monde et indexé par les moteurs de recherche.'
    }
  },
  shareDialog: {
    /** Sent with the link by a share sheet, and the embed's alt text. */
    caption: '« {{name}} » sur Logigator',
    header: 'Partager le projet',
    headerComponent: 'Partager le composant',
    intro: 'Choisissez qui peut ouvrir « {{name}} ».',
    visibilityLabel: 'Qui peut l’ouvrir',
    linkLabel: 'Lien de partage',
    noLink:
      'Tant que le document est privé, personne d’autre que vous ne peut l’ouvrir. Le lien ne change pas : choisissez « Toute personne avec le lien » pour le redonner ou pour le régénérer.',
    viewPublicPage: 'Voir la page communautaire',
    copy: 'Copier le lien',
    linkCopied: 'Lien de partage copié dans le presse-papiers.',
    copyFailed: 'Impossible de copier le lien dans le presse-papiers.',
    regenerate: 'Régénérer le lien',
    regenerateWarning:
      'L’ancien lien cesse immédiatement de fonctionner, pour toutes les personnes qui l’ont. Le circuit lui-même reste inchangé.',
    linkPublished:
      'Le lien n’a pas été remplacé : ce document est publié, et son lien est l’adresse de sa page.',
    linkRegenerated: 'Un nouveau lien de partage a été généré.',
    regenerateFailed: 'Impossible de régénérer le lien de partage.',
    visibilityUpdated: 'Visibilité mise à jour.',
    visibilityFailed: 'Impossible de mettre à jour la visibilité.',
    share: 'Partager',
    embed: 'Intégrer',
    embedHide: 'Masquer l’intégration',
    embedCopy: 'Copier le code',
    embedCopied: 'Code d’intégration copié dans le presse-papiers.',
    embedCopyFailed:
      'Impossible de copier le code d’intégration dans le presse-papiers.',
    embedHint: 'À coller dans un message de forum, une page wiki ou un cours.',
    formatLabel: 'Format',
    formatMarkdown: 'Markdown',
    formatHtml: 'HTML',
    formatBbcode: 'BBCode',
    close: 'Fermer'
  },
  shareComponent: {
    button: 'Partager'
  },
  deleteComponent: {
    button: 'Supprimer',
    confirmMessageLocal:
      'Supprimer « {{name}} » de votre bibliothèque ? Cette action est définitive. Les instances déjà placées restent sous forme de copies intégrées que vous pourrez restaurer plus tard.',
    confirmMessageCloud:
      'Supprimer « {{name}} » de votre bibliothèque cloud ? Cette action est définitive et son lien de partage cessera de fonctionner. Les instances déjà placées restent sous forme de copies intégrées que vous pourrez restaurer plus tard.',
    confirmAccept: 'Supprimer',
    confirmReject: 'Annuler',
    deleted: '« {{name}} » a été supprimé de votre bibliothèque.',
    deleteFailed: 'Impossible de supprimer le composant.'
  },
  uploadDialog: {
    header: 'Téléverser vers le cloud',
    introProject:
      "« {{name}} » est déplacé du stockage local vers votre bibliothèque cloud, afin que vous puissiez y accéder depuis n'importe quel appareil.",
    introComponent:
      "« {{name}} » est déplacé de votre bibliothèque locale vers votre bibliothèque cloud, afin que vous puissiez l'utiliser depuis n'importe quel appareil.",
    introDraft:
      '« {{name}} » intègre ces composants locaux. Ils seront téléversés dans votre bibliothèque cloud en même temps que lui.',
    depsTitle: 'Ces composants locaux seront également téléversés',
    depsHint:
      "Un projet cloud ne peut contenir que des composants cloud ; chacun de ceux-ci est donc d'abord téléversé dans votre bibliothèque cloud puis référencé.",
    unresolvableWarning:
      '{{count}} composant(s) intégré(s) ne peuvent plus être téléversés, car leur entrée de bibliothèque a disparu. Ils restent des copies intégrées.',
    visibilityLabel: 'Qui peut l’ouvrir',
    notLoggedIn: 'Vous devez être connecté pour téléverser vers le cloud.',
    cancel: 'Annuler',
    upload: 'Téléverser',
    analyzeFailed:
      'Impossible de lire le circuit pour préparer le téléversement.',
    dependencyFailed:
      'Impossible de téléverser le composant « {{name}} ». Le téléversement s’est arrêté là, réessayez.',
    dependencyStorageFull:
      'Votre stockage cloud est plein : le composant « {{name}} » n’a pas été téléversé et le téléversement s’est arrêté là. Supprimez des projets ou des composants dont vous n’avez plus besoin pour libérer de la place.',
    uploadFailed: 'Impossible de téléverser « {{name}} » vers le cloud.',
    storageFull:
      'Votre stockage cloud est plein : « {{name}} » reste dans le stockage local. Supprimez des projets ou des composants dont vous n’avez plus besoin pour libérer de la place.',
    draftStorageFull:
      'Votre stockage cloud est plein : « {{name}} » n’a pas été enregistré. Enregistrez-le plutôt en local, ou supprimez des projets ou des composants dont vous n’avez plus besoin.'
  },
  recoveryDialog: {
    header: 'Restaurer un circuit non enregistré',
    message:
      "L'éditeur a été fermé avant l'enregistrement de ces modifications.",
    edited: 'Dernière modification : {{relative}}',
    restore: 'Restaurer',
    restoreNamed: 'Restaurer « {{name}} »',
    discard: 'Abandonner',
    discardNamed: 'Abandonner « {{name}} »',
    later: 'Décider plus tard',
    laterHint:
      'Si vous décidez plus tard, vous les trouverez sous Fichier → Restaurer les circuits non enregistrés. Ils restent 30 jours dans ce navigateur.',
    discardHeader: 'Abandonner le circuit non enregistré ?',
    discardMessage:
      'Les modifications non enregistrées de « {{name}} » seront supprimées. Cette action est irréversible.',
    discardFailed: "Impossible d'abandonner le circuit non enregistré.",
    restored:
      'Circuit non enregistré restauré. Enregistrez-le pour conserver les modifications.',
    restoredAsNewProject:
      'Le projet a été modifié ou supprimé entre-temps, votre circuit non enregistré a donc été restauré comme nouveau projet. Enregistrez-le pour le conserver.',
    restoredAsNewComponent:
      'Le composant a été modifié ou supprimé entre-temps, votre circuit non enregistré a donc été restauré comme nouveau composant local.',
    restoreFailed: 'Impossible de restaurer le circuit non enregistré.',
    gone: 'Ce circuit a déjà été restauré ou abandonné dans un autre onglet.',
    componentOpen:
      "Ce composant est déjà ouvert avec des modifications non enregistrées. Enregistrez-le ou fermez-le d'abord."
  },
  closeTab: {
    header: 'Modifications non enregistrées',
    message:
      '« {{name}} » comporte des modifications non enregistrées. Les enregistrer avant de fermer ?',
    promotionWarning:
      'L’enregistrement téléverse aussi {{count}} composant(s) local(aux) dans votre bibliothèque cloud.',
    save: 'Enregistrer',
    discard: 'Abandonner',
    cancel: 'Annuler'
  },
  saveConflict: {
    header: 'Modifié ailleurs',
    message:
      '« {{name}} » a été modifié dans un autre onglet ou sur un autre appareil après son ouverture : vos modifications n’ont pas été enregistrées.',
    copyHint:
      'Enregistre votre version comme nouveau document privé dans votre bibliothèque cloud. Vous continuez dans la copie.',
    copy: 'Enregistrer une copie',
    reloadHint:
      'Ouvre la version du cloud. Vos modifications non enregistrées sont perdues.',
    reload: 'Recharger',
    overwriteHint:
      'Remplace la version du cloud par la vôtre. Les modifications faites là-bas sont perdues.',
    overwrite: 'Écraser',
    overwriteConfirm:
      'La version du cloud est remplacée et ne peut pas être restaurée. L’écraser ?',
    copySuffix: '(copie)',
    copySaved:
      'Enregistré sous « {{name}} ». Vous travaillez maintenant dans la copie.'
  },
  sourceIndicator: {
    cloudTitle: 'Enregistré dans votre bibliothèque cloud',
    localTitle: 'Enregistré uniquement dans ce navigateur',
    draftTitle:
      'Pas encore enregistré. Enregistrez-le dans le cloud ou dans ce navigateur.',
    shareTitle: 'Ouvert depuis un lien de partage (lecture seule)',
    label: {
      server: 'Cloud',
      browser: 'Local',
      draft: 'Brouillon',
      share: 'Partagé',
      embedded: 'Intégré'
    },
    title: {
      server: 'Enregistré dans votre bibliothèque cloud',
      browser: 'Enregistré uniquement dans ce navigateur',
      draft: 'Pas encore enregistré',
      share: 'Ouvert depuis un lien de partage',
      embedded: 'Copie intégrée : son composant de bibliothèque n’existe plus'
    }
  },
  toolBar: {
    save: 'Enregistrer',
    open: 'Ouvrir',
    newComp: 'Nouveau composant',
    copy: 'Copier',
    cut: 'Couper',
    paste: 'Coller',
    delete: 'Supprimer',
    rotateCw: 'Rotation horaire',
    rotateCcw: 'Rotation antihoraire',
    undo: 'Annuler',
    redo: 'Rétablir',
    zoomOut: 'Zoom arrière',
    zoomIn: 'Zoom avant',
    pan: 'Déplacement',
    parts: 'Pièces',
    placeComponent: 'Placement du composant',

    wireTool: 'Outil fil',
    select: 'Sélectionner',
    selExact:
      'Couper les fils au bord de la sélection (maintenir pour activer)',
    selExactShort: 'Couper les fils',
    eraser: 'Gomme',
    text: 'Texte',
    startSim: 'Démarrer la simulation',
    exitSim: 'Quitter la simulation',
    play: 'Exécuter',
    pause: 'Pause',
    step: 'Pas à pas',
    stopSim: 'Arrêter',
    speed: 'Vitesse de simulation',
    speedFrame: 'Chaque image',
    speedFrameHint:
      "Un tick par rafraîchissement de l'écran, si bien que chaque changement est dessiné.",
    speedFixed: 'Vitesse fixe',
    speedFixedHint: 'Avance au rythme que vous choisissez.',
    speedMax: 'Aussi vite que possible',
    speedMaxShort: 'Vitesse max',
    speedMaxHint: "Aucune limite. L'écran n'affiche qu'une partie des ticks.",
    speedRate: 'Ticks par seconde',
    speedRateHint: 'Par exemple 0,5 · 20 · 2,5k · 1M',
    speedBehind:
      'Plus lent que la vitesse fixe : le circuit est trop grand pour suivre.',
    clocks: 'Horloges à cette vitesse',
    clockSquare: 'Carré, retard {{delay}}',
    clockPulse: 'Impulsion, retard {{delay}}',
    clocksMore: '+{{count}} autres',
    ticks: '{{ticks}} ticks'
  },
  mobile: {
    account: 'Compte',
    palette: 'Composants',
    settings: 'Paramètres',
    ports: 'Ports'
  },
  logging: {
    error: 'Erreur',
    warn: 'Avertissement',
    success: 'Succès',
    info: 'Info',
    debug: 'Débogage',
    offline: 'Vous êtes hors ligne.',
    unexpectedError:
      'Une erreur s’est produite, et certaines actions n’ont peut-être pas abouti. La console du navigateur contient les détails.'
  },
  clipboard: {
    clear: 'Vider le presse-papiers',
    pastePartial:
      'Certains éléments n’ont pas été collés, car leur type de composant n’existe plus.',
    pastePlugsSkipped:
      'Les fiches d’entrée et de sortie n’ont pas été collées. Elles ne fonctionnent qu’à l’intérieur d’un composant personnalisé.'
  },
  wireRepair: {
    repaired:
      "{{count}} problème(s) de fils réparé(s). Vérifiez que votre circuit fonctionne toujours comme prévu avant de l'enregistrer.",
    loadDetected:
      'Ce circuit comporte {{count}} problème(s) de fils, comme des fils qui se chevauchent. Un fil qui a un problème peut être connecté autrement qu’il n’y paraît.',
    repairAction: 'Réparer les fils',
    leftSimulation: 'La simulation a été arrêtée pour réparer les fils.',
    clean: 'Aucun problème de fils détecté.'
  },
  bugReport: {
    title: 'Signaler un problème',
    badgeTooltip: 'Signaler un bug',
    intro:
      'Décrivez ce que vous faisiez quand le bug s’est produit. Les étapes qui permettent de le reproduire nous aident le plus.',
    errorIntro:
      "Une erreur inattendue s'est produite. Dites-nous ce que vous faisiez pour que nous puissions la localiser.",
    errorDetails: "Détails de l'erreur",
    placeholder: "Que s'est-il passé ?",
    stepsLabel: 'Qu’avez-vous fait ?',
    problemLabel: 'Qu’est-ce qui n’a pas fonctionné ?',
    minLengthHint: 'Au moins {{count}} caractères.',
    minLengthError: 'Veuillez écrire au moins {{count}} caractères.',
    emailLabel: 'Votre adresse e-mail (facultatif)',
    emailHint: 'Utilisée uniquement pour répondre à ce rapport.',
    emailInvalid: 'Cette adresse e-mail n’est pas valide.',
    sentAs: 'Sera envoyé en tant que {{username}}',
    limitReached:
      'Vous avez déjà envoyé plusieurs rapports. Veuillez réessayer plus tard.',
    dataNotice:
      'Votre projet actuel, les détails de votre navigateur et votre activité récente sont joints pour nous aider à reproduire le problème.',
    send: 'Envoyer le rapport',
    cancel: 'Annuler',
    sent: 'Merci, votre rapport a été envoyé.',
    failed: "Impossible d'envoyer le rapport. Veuillez réessayer."
  },
  persistence: {
    cloudSaveFailed:
      "Les modifications n'ont pas été enregistrées dans le cloud.",
    copyToBrowser: 'Copier dans ce navigateur',
    copiedToBrowser: 'Une copie a été enregistrée dans vos projets locaux.',
    projectSaved: 'Projet enregistré.',
    projectSavedLocal: 'Projet enregistré dans le stockage local.',
    componentSaved: 'Composant enregistré.',
    componentSavedLocal: 'Composant enregistré dans le stockage local.',
    componentUploaded: 'Composant téléversé dans votre bibliothèque cloud.',
    projectUploaded: 'Projet téléversé dans votre bibliothèque cloud.',
    projectCreated: 'Projet créé.',
    projectExported: 'Projet exporté vers un fichier.',
    exportAsFile: 'Exporter dans un fichier',
    exportFailed: "Impossible d'exporter le projet vers un fichier.",
    localSaveFailed:
      "Impossible d'enregistrer le projet dans le stockage local.",
    localComponentSaveFailed:
      "Impossible d'enregistrer le composant dans le stockage local.",
    saveFailed: "Impossible d'enregistrer : {{detail}}",
    saveFailedGeneric: "Impossible d'enregistrer le projet.",
    createFailed: 'Impossible de créer le projet : {{detail}}',
    saveTooLarge:
      'Ce circuit est trop volumineux pour être enregistré dans le cloud. Supprimez des composants et réessayez.',
    storageFull:
      'Votre stockage cloud est plein. Supprimez des projets ou des composants dont vous n’avez plus besoin pour libérer de la place.',
    saveStorageFull:
      'Votre stockage cloud est plein : les modifications n’ont pas été enregistrées. Supprimez des projets ou des composants dont vous n’avez plus besoin, ou gardez-en une copie avec Fichier → Exporter vers un fichier.',
    componentSaveStorageFull:
      'Votre stockage cloud est plein : les modifications n’ont pas été enregistrées. Supprimez des projets ou des composants dont vous n’avez plus besoin pour libérer de la place.',
    loadFailed: 'Impossible de charger le projet.',
    localProjectMissing:
      "Ce projet n'est plus enregistré ici. Les projets locaux n'existent que dans le navigateur où ils ont été enregistrés, et effacer les données du site les supprime.",
    componentLoadFailed: 'Impossible de charger le composant.',
    shareLoadFailed: 'Impossible de charger le circuit partagé.',
    shareAuthRequired:
      'Connectez-vous pour ajouter ce circuit partagé à votre bibliothèque cloud.',
    shareSignIn: 'Se connecter',
    shareCloned: 'Circuit partagé cloné dans votre bibliothèque cloud.',
    shareCloneFailed: 'Impossible de cloner le circuit partagé.',
    dumpElementCountChanged:
      "Le nombre d'éléments du vidage de projet a changé au chargement — les identifiants et l'historique des actions n'ont pas été restaurés.",
    skippedCustomOne:
      'Un composant personnalisé a été ignoré, car sa définition est manquante.',
    skippedCustomMany:
      '{{count}} composants personnalisés ont été ignorés, car leurs définitions sont manquantes.'
  },
  browserSupport: {
    unsupported:
      'Ce navigateur n’est pas pris en charge, certaines parties de l’éditeur peuvent donc ne pas fonctionner. Si vous rencontrez des problèmes, essayez de le mettre à jour.'
  },
  reloadDialog: {
    newVersion: {
      header: 'Nouvelle version disponible',
      message:
        'Logigator a été mis à jour. Rechargez la page pour utiliser la nouvelle version.'
    },
    graphicsLost: {
      header: 'Impossible de dessiner le plan de travail',
      message:
        'Le navigateur a cessé de dessiner le plan de travail. Votre circuit est toujours là. Rechargez la page pour le revoir.'
    },
    unsaved:
      'Vous avez des modifications non enregistrées. Les enregistrer avant de recharger ?',
    reload: 'Recharger',
    save: 'Enregistrer et recharger',
    discard: 'Recharger sans enregistrer',
    later: 'Plus tard'
  },
  editor: {
    partLoadFailed:
      'Impossible de charger une partie de l’éditeur. Vérifiez votre connexion ou rechargez la page.',
    rendererInitFailed:
      "Impossible de démarrer le moteur de rendu graphique. Votre navigateur ou votre GPU n'est peut-être pas pris en charge.",
    fontLoadFailed:
      'Les polices de l’éditeur ne se sont pas chargées, certaines étiquettes peuvent donc s’afficher incorrectement.',
    eraseRestoreFailed:
      "Certains composants effacés n'ont pas pu être restaurés.",
    circularDependency:
      'Impossible de placer ce composant ici. Cela créerait une dépendance circulaire.'
  },
  simulation: {
    workerMessageUnreadable:
      'Le worker de simulation a envoyé un message illisible. Simulation arrêtée.',
    engineInitFailed:
      'Impossible de démarrer le moteur de simulation. Votre navigateur ne prend peut-être pas en charge WebAssembly.',
    workerLoadFailed:
      'Impossible de charger le simulateur. Vérifiez votre connexion ou rechargez la page.',
    workerCrashed: "La simulation s'est arrêtée de façon inattendue.",
    unsupportedComponent:
      "Le composant « {{symbol}} » n'est pas pris en charge par le simulateur.",
    recursiveComponent:
      'Le composant personnalisé « {{name}} » se place lui-même dans son propre circuit.',
    componentNoCircuit:
      "Le composant personnalisé « {{name}} » n'a aucun circuit à simuler.",
    plugMismatch:
      'Le composant personnalisé « {{name}} » déclare {{declaredInputs}}/{{declaredOutputs}} ports mais son circuit possède {{actualInputs}}/{{actualOutputs}} fiches.'
  },
  watch: {
    rendererFailed:
      'Impossible d’ouvrir la vue de surveillance, car le moteur de rendu n’a pas démarré.',
    noInnerCircuit: "Ce composant n'a aucun circuit interne à inspecter.",
    circuitMismatch:
      'Le circuit interne ne correspond pas à la simulation compilée. Redémarrez la simulation pour l’inspecter.'
  },
  componentActions: {
    edit: 'Modifier le circuit',
    update: 'Mettre à jour vers la dernière version',
    updateAll: 'Mettre à jour toutes les instances ({{count}})',
    createFailed: 'Impossible de créer le composant.',
    openFailed: "Impossible d'ouvrir le composant.",
    goneFromLibrary:
      "Ce composant n'est plus dans votre bibliothèque et a été retiré de la liste. Les instances placées continuent de fonctionner.",
    cloudLoadFailed: 'Impossible de charger le composant depuis le cloud.',
    view: 'Voir le contenu',
    viewTooltip:
      'Ouvrez ce composant en lecture seule. Il appartient au circuit partagé, donc rien n’est ajouté à votre bibliothèque. Clonez le partage pour en garder une copie.',
    restore: 'Restaurer et modifier',
    restoreTooltip:
      'L’entrée de bibliothèque de ce composant a disparu, mais son circuit est intégré au projet. Restaurez-le dans votre bibliothèque locale pour le modifier.',
    restored: 'Composant restauré dans votre bibliothèque locale.',
    restoreFailed: 'Impossible de restaurer ce composant.',
    signInToEdit: 'Connectez-vous pour modifier',
    signInTooltip:
      'Ce composant se trouve dans votre bibliothèque cloud. Connectez-vous pour le charger et le modifier.'
  },
  editComponentDetails: {
    button: 'Modifier les détails',
    header: 'Modifier les détails du composant',
    name: 'Nom',
    symbol: 'Symbole',
    description: 'Description',
    frozenInstancesHint:
      'Les instances placées conservent leurs détails actuels. Utilisez « Mettre à jour vers la dernière version » sur une instance sélectionnée pour appliquer les nouveaux.',
    save: 'Enregistrer',
    saved: 'Détails du composant mis à jour.',
    saveFailed: 'Impossible de mettre à jour les détails du composant.'
  },
  library: {
    loadFailed: "Certains composants enregistrés n'ont pas pu être chargés."
  },
  logoutDialog: {
    header: 'Modifications non enregistrées',
    message:
      'Ces documents cloud comportent des modifications non enregistrées. Les enregistrer avant de vous déconnecter ?',
    promotionWarning:
      'L’enregistrement téléverse aussi {{count}} composant(s) local(aux) dans votre bibliothèque cloud.',
    save: 'Enregistrer et se déconnecter',
    discard: 'Se déconnecter sans enregistrer',
    cancel: 'Annuler',
    edited: 'Modifié {{relative}}'
  },
  session: {
    offline:
      'Vous êtes hors ligne. Les projets et composants cloud nécessitent une connexion.',
    loggedOut: 'Déconnecté.',
    logoutFailed: 'La déconnexion a échoué. Veuillez réessayer.',
    saveLoggedOut:
      'Vous êtes déconnecté. Reconnectez-vous pour enregistrer dans le cloud.',
    saveForeign:
      '« {{name}} » appartient à un autre compte et ne peut pas être enregistré.'
  },
  routing: {
    notFound: "Ce lien n'a pas pu être ouvert."
  },
  imageExport: {
    title: 'Exporter une image',
    project: 'Projet',
    format: 'Format',
    resolution: 'Résolution',
    background: 'Arrière-plan',
    backgroundHint: 'Couleur du thème et grille',
    quality: 'Qualité',
    lossless: 'Sans perte',
    dimensions: '{{width}} × {{height}} px',
    clampedHint: "(réduit pour respecter les limites de l'appareil)",
    export: 'Exporter',
    cancel: 'Annuler',
    success: 'Image exportée.',
    error: {
      unavailable:
        "L'éditeur n'est pas encore prêt. Réessayez dans un instant.",
      failed: "Échec de l'export de l'image."
    },
    warn: {
      clamped:
        "Résolution réduite pour respecter les limites de l'appareil ; exportée en {{width}} × {{height}} px."
    }
  },
  shortcuts: {
    title: 'Raccourcis clavier',
    actions: {
      save: 'Enregistrer',
      open: 'Ouvrir',
      newComponent: 'Nouveau composant',
      undo: 'Annuler',
      redo: 'Rétablir',
      copy: 'Copier',
      cut: 'Couper',
      paste: 'Coller',
      delete: 'Supprimer',
      rotateSelection: 'Rotation horaire',
      rotateSelectionCcw: 'Rotation antihoraire',
      moveSelectionUp: 'Déplacer la sélection vers le haut',
      moveSelectionDown: 'Déplacer la sélection vers le bas',
      moveSelectionLeft: 'Déplacer la sélection vers la gauche',
      moveSelectionRight: 'Déplacer la sélection vers la droite',
      zoomIn: 'Zoom avant',
      zoomOut: 'Zoom arrière',
      zoom100: 'Zoom 100 %',
      toolPan: 'Déplacement',
      toolWire: 'Outil fil',
      toolSelect: 'Sélectionner',
      selectScissor: 'Couper les fils au bord de la sélection (maintenir)',
      selectAdditive: 'Ajouter à la sélection ou l’en retirer (maintenir)',
      toolErase: 'Effacer',
      toolPlaceText: 'Placer du texte',
      toggleSimulation: 'Démarrer/Arrêter la simulation',
      cancel: 'Annuler'
    } satisfies Record<ShortcutActionEnum, string>,
    groups: {
      fileOps: 'Fichier',
      editOps: 'Édition',
      viewOps: 'Affichage',
      tools: 'Outils',
      interaction: 'Interaction'
    },
    manager: {
      resetAll: 'Tout réinitialiser',
      reset: 'Réinitialiser',
      unassign: 'Désassigner',
      edit: 'Modifier le raccourci',
      cancelRecording: 'Annuler l’enregistrement',
      recordPrompt: 'Appuyez sur des touches…'
    },
    toast: {
      reassignedFrom: 'Raccourci désassigné de « {{action}} »',
      loadFailed:
        'Impossible de charger vos raccourcis, les valeurs par défaut sont donc utilisées.'
    }
  },
  onboarding: {
    menu: {
      startTutorial: 'Démarrer le tutoriel',
      showTipsAgain: 'Afficher à nouveau les conseils'
    },
    nudge: {
      text: 'Nouveau ici ? Construisez votre premier circuit dans un tutoriel rapide.',
      start: 'Démarrer le tutoriel',
      dismiss: 'Ignorer'
    },
    toast: {
      tipsReset: "Les conseils d'intégration sont réactivés."
    },
    bubble: {
      next: 'Suivant',
      finish: 'Terminer',
      skip: 'Ignorer le tutoriel',
      turnOff: 'Désactiver tous les conseils'
    },
    hints: {
      dismiss: 'Ignorer',
      wireTapActions:
        "Faites glisser pour tracer des fils. <strong>Touchez un port</strong> pour ajouter ou retirer une bulle d'inversion, ou touchez un croisement pour connecter ou séparer les fils.",
      scissorSelectDesktop:
        '<strong>Couper les fils</strong> coupe chaque fil au bord du cadre de sélection. Maintenez <strong>Alt</strong> pendant que vous tracez un cadre pour l’activer.',
      scissorSelectCompact:
        '<strong>Couper les fils</strong> coupe chaque fil au bord du cadre de sélection.',
      portNegated:
        'La <strong>bulle d’inversion</strong> inverse le signal sur ce port. Une porte NON avec une bulle sur sa sortie inverse deux fois : sa sortie est donc égale à son entrée. Touchez de nouveau le port pour retirer la bulle.',
      customPortNegation:
        'Les ports d’un <strong>composant personnalisé</strong> ne peuvent pas avoir de bulle d’inversion. Reliez plutôt une porte NON au port, ou ajoutez la bulle à l’intérieur du composant.',
      eraser: "Faites glisser sur n'importe quel élément pour le supprimer.",
      simControls:
        'L’édition est verrouillée pendant la simulation. Ces boutons la mettent en pause, la font avancer pas à pas et règlent sa vitesse. Les interrupteurs et boutons du plan de travail réagissent toujours.',
      selectionActions:
        'Faites pivoter la sélection avec ces boutons ou avec <strong>R</strong> et <strong>Shift+R</strong>. Les touches fléchées la déplacent.',
      pastePlacementDesktop:
        'Les éléments collés flottent au-dessus du plan de travail jusqu’à ce que vous les déposiez. Faites-les glisser vers un emplacement libre et relâchez, ou appuyez sur Échap pour annuler.',
      pastePlacementCompact:
        'Les éléments collés flottent au-dessus du plan de travail jusqu’à ce que vous les déposiez. Faites-les glisser vers un emplacement libre et levez le doigt, ou touchez ailleurs pour annuler.',
      portsPanelDesktop:
        "Les fiches de ce composant se trouvent ici : placez <strong>Entrée</strong> et <strong>Sortie</strong> depuis ce panneau, puis faites glisser les lignes pour définir l'ordre des ports et saisissez leurs noms.",
      portsPanelCompact:
        "Les fiches de ce composant se trouvent ici : placez <strong>Entrée</strong> et <strong>Sortie</strong> depuis ce panneau, puis faites glisser les lignes pour définir l'ordre des ports et saisissez leurs noms.",
      panZoomCompact:
        "Faites glisser avec deux doigts pour vous déplacer, pincez pour zoomer. Un seul doigt ne déplace la vue qu'en mode déplacement.",
      wireConflict:
        'Un <strong>fil orange</strong> signale un conflit : deux sorties y envoient des valeurs différentes, ou une bascule SR a reçu un front d’horloge avec S et R à 1. Ne reliez qu’une sortie par fil et ne mettez pas S et R à 1 en même temps. La simulation continue, et le fil compte toujours comme 1 tant qu’au moins une sortie y envoie 1. Le paramètre <strong>Mettre en évidence les conflits</strong> désactive ce marquage.'
    },
    tutorials: {
      gettingStarted: {
        steps: {
          welcome: {
            title: 'Bienvenue sur Logigator',
            text: 'Construisons un circuit fonctionnel en une minute environ. Vous pouvez ignorer à tout moment.'
          },
          moveAround: {
            title: 'Se déplacer',
            textDesktop:
              'Faites défiler pour zoomer, faites glisser avec le bouton droit ou le bouton central pour vous déplacer.',
            textCompact:
              'Pincez pour zoomer, faites glisser avec deux doigts pour vous déplacer.'
          },
          placeAnd: {
            title: 'Placer une porte ET',
            textDesktop:
              'Trouvez <strong>ET</strong> dans la liste des composants à gauche, puis cliquez sur le canevas pour la déposer.',
            textCompact:
              'Touchez <strong>+</strong> pour ouvrir vos blocs de construction, choisissez <strong>ET</strong>, puis touchez le canevas pour la déposer.',
            nudge:
              'Ce n’est pas une porte ET. Choisissez <strong>ET</strong> pour cette étape. La gomme retire l’autre pièce.'
          },
          addSwitches: {
            title: 'Ajouter deux interrupteurs',
            textDesktop:
              'Placez maintenant deux entrées <strong>interrupteur</strong> à gauche de la porte. ({{placed}} sur {{total}} placés)',
            textCompact:
              'Touchez <strong>+</strong>, choisissez un <strong>interrupteur</strong>, puis touchez le canevas à gauche de la porte. Placez-en deux. ({{placed}} sur {{total}} placés)'
          },
          addLed: {
            title: 'Ajouter une LED',
            textDesktop:
              'Placez une <strong>LED</strong> à droite de la porte. Elle affiche la sortie de la porte.',
            textCompact:
              'Touchez <strong>+</strong>, choisissez la <strong>LED</strong>, puis touchez à droite de la porte. Elle affiche la sortie de la porte.'
          },
          wireUp: {
            title: 'Câbler le circuit',
            text: "Passez à l'<strong>outil fil</strong> et faites glisser de chaque interrupteur vers les entrées de la porte, puis de la sortie de la porte vers la LED."
          },
          startSim: {
            title: 'Démarrer la simulation',
            text: 'Appuyez sur <strong>Démarrer</strong> pour lancer votre circuit. L’édition est verrouillée pendant la simulation.'
          },
          flipSwitch: {
            title: 'Actionner un interrupteur',
            textDesktop:
              "Cliquez sur un interrupteur pour le basculer. Activez-les <strong>tous les deux</strong> et regardez la LED s'allumer.",
            textCompact:
              "Touchez un interrupteur pour le basculer. Activez-les <strong>tous les deux</strong> et regardez la LED s'allumer."
          },
          complete: {
            title: 'Votre circuit fonctionne',
            textDesktop:
              'La LED n’est allumée que lorsque les deux interrupteurs le sont : une porte ET ne donne HIGH que si toutes ses entrées sont à HIGH.<br><br>Pour refaire ce tutoriel, choisissez « Démarrer le tutoriel » dans le menu <strong>Aide</strong>. La documentation se trouve dans le même menu.',
            textCompact:
              'La LED n’est allumée que lorsque les deux interrupteurs le sont : une porte ET ne donne HIGH que si toutes ses entrées sont à HIGH.<br><br>Pour refaire ce tutoriel, choisissez « Démarrer le tutoriel » dans le <strong>menu</strong>. La documentation se trouve dans le même menu.'
          }
        }
      }
    }
  }
};

export default fr;
