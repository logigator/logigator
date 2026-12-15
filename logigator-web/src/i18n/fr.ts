import type { TranslationSchema } from '../app/translation/translation-schema.model';
import { consentFr } from '@logigator/core/consent-text/fr';

const fr: TranslationSchema = {
  common: {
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
    markdownSource: 'Markdown'
  },
  site: {
    name: 'Logigator',
    description:
      'Assemblez portes et fils dans votre navigateur, simulez vos circuits logiques en direct et réutilisez-les comme composants. Gratuit et open source.'
  },
  header: {
    home: 'Accueil de Logigator',
    docs: 'Documentation',
    examples: 'Exemples',
    community: 'Communauté',
    myProjects: 'Mes Projets',
    myComponents: 'Mes Composants',
    login: 'Connexion',
    register: "S'inscrire",
    account: 'Compte',
    logout: 'Déconnexion',
    openNavigation: 'Ouvrir la navigation',
    navigation: 'Navigation',
    userMenu: 'Menu du compte',
    notSignedIn: 'Non connecté',
    theme: 'Thème',
    themeLight: 'Clair',
    themeDark: 'Sombre',
    language: 'Langue',
    skipToContent: 'Aller au contenu'
  },
  footer: {
    changelog: 'Journal des modifications',
    privacyPolicy: 'Politique de confidentialité',
    imprint: 'Mentions légales',
    contributing: 'Contributions',
    cookieSettings: 'Paramètres des cookies'
  },
  consent: consentFr,
  documents: {
    stars: 'étoiles',
    enlargePreview: 'Agrandir l’aperçu de « {{name}} »'
  },
  share: {
    /** Sent with the link by a share sheet, and the embed's alt text. */
    caption: '« {{name}} » sur Logigator',
    label: 'Partager',
    copyLabel: 'Copier le lien',
    copied: 'Lien copié.',
    copyFailed: 'Le lien n’a pas pu être copié.',
    embedLabel: 'Intégrer',
    embedHide: 'Masquer l’intégration',
    embedCopy: 'Copier le code',
    embedCopied: 'Code d’intégration copié.',
    embedCopyFailed: 'Le code d’intégration n’a pas pu être copié.',
    embedHint: 'À coller dans un message de forum, une page wiki ou un cours.',
    formatLabel: 'Format',
    formatMarkdown: 'Markdown',
    formatHtml: 'HTML',
    formatBbcode: 'BBCode'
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
  errors: {
    retry: 'Réessayer'
  },
  forms: {
    errors: {
      required: 'Ce champ est obligatoire.',
      invalid: 'Cette valeur n’a pas été acceptée.',
      emailInvalid: 'Saisissez une adresse e-mail valide.',
      usernameTooShort: 'Utilisez au moins 2 caractères.',
      usernameTooLong: 'Utilisez au plus 32 caractères.',
      usernamePattern:
        "Seuls les lettres de A à Z (accentuées ou non), les chiffres, les espaces et « . _ - ' ( ) » sont autorisés.",
      passwordTooShort: 'Utilisez au moins 8 caractères.',
      passwordTooLong: 'Utilisez au plus 200 caractères.',
      passwordComplexity: 'Utilisez au moins une lettre et un chiffre.',
      passwordMismatch: 'Les deux mots de passe ne correspondent pas.',
      nameRequired: 'Saisissez un nom.',
      nameTooLong: 'Utilisez 20 caractères au maximum.',
      symbolRequired: 'Saisissez un symbole.',
      symbolTooLong: 'Utilisez 5 caractères au maximum.',
      descriptionTooLong: 'Utilisez 2048 caractères au maximum.',
      bioTooLong: 'Utilisez au maximum 1024 caractères.',
      urlInvalid:
        'Saisissez un lien complet commençant par http:// ou https://.',
      urlTooLong: 'Utilisez 2048 caractères au maximum.',
      rateLimited: 'Trop de tentatives. Patientez un instant puis réessayez.',
      serviceUnavailable:
        'Le service est momentanément indisponible. Réessayez dans un instant.',
      validationFailed: 'Vérifiez vos saisies puis réessayez.',
      challengeFailed: 'La vérification de sécurité a échoué. Réessayez.',
      storageFull:
        'Votre stockage cloud est plein. Supprimez des projets ou des composants dont vous n’avez plus besoin pour libérer de la place.',
      network:
        'Aucune connexion au serveur. Vérifiez votre réseau puis réessayez.',
      unknown: 'Une erreur est survenue. Réessayez.'
    },
    /** Asked before leaving a page whose form has edits not yet saved. */
    unsavedChanges: {
      header: 'Abandonner les modifications ?',
      message:
        'Vous avez des modifications non enregistrées sur cette page. Elles seront perdues si vous la quittez.',
      accept: 'Abandonner',
      reject: 'Continuer à modifier'
    }
  },
  auth: {
    email: 'E-mail',
    password: 'Mot de passe',
    passwordRepeat: 'Répéter le mot de passe',
    passwordRules: 'Au moins 8 caractères, dont une lettre et un chiffre.',
    username: 'Nom d’utilisateur',
    or: 'ou',
    continueWithGoogle: 'Continuer avec Google',
    googleErrors: {
      failed: 'La connexion avec Google a échoué. Réessayez.',
      stateInvalid: 'Cette tentative de connexion a expiré. Recommencez.',
      emailTaken:
        'Un compte utilise déjà cette adresse e-mail. Connectez-vous avec votre mot de passe, puis associez Google depuis votre compte.',
      alreadyLinked: 'Ce compte Google appartient à un autre compte Logigator.',
      accountMismatch:
        'Ce n’est pas le compte Google associé à ce compte Logigator.',
      reauthenticationRequired:
        'Votre dernière connexion est trop ancienne pour lier Google. Reconnectez-vous d’abord.'
    }
  },
  pages: {
    login: {
      title: 'Connexion',
      heading: 'Content de vous revoir',
      submit: 'Se connecter',
      metaDescription:
        'Connectez-vous à Logigator pour ouvrir vos circuits enregistrés, votre bibliothèque de composants et les projets que vous avez étoilés.',
      forgotPassword: 'Mot de passe oublié ?',
      noAccount: 'Pas encore de compte ?',
      registerLink: 'S’inscrire',
      invalidCredentials: 'L’adresse e-mail ou le mot de passe est incorrect.',
      notVerified: 'Confirmez votre adresse e-mail avant de vous connecter.',
      resend: 'Renvoyer l’e-mail de confirmation',
      resent:
        'E-mail de confirmation envoyé. Consultez votre boîte de réception.'
    },
    register: {
      title: 'Inscription',
      heading: 'Créez votre compte',
      submit: 'S’inscrire',
      metaDescription:
        'Créez un compte Logigator gratuit pour enregistrer vos circuits dans le cloud, constituer une bibliothèque de composants et partager vos créations.',
      emailTaken: 'Un compte utilise déjà cette adresse e-mail.',
      mailFailed:
        'Votre compte a été créé, mais l’e-mail de confirmation n’a pas pu être envoyé. Connectez-vous pour le demander à nouveau.',
      privacyNoticeBefore: 'En vous inscrivant, vous confirmez avoir lu notre ',
      privacyNoticeLink: 'politique de confidentialité',
      privacyNoticeAfter: ' et l’accepter.',
      haveAccount: 'Vous avez déjà un compte ?',
      loginLink: 'Se connecter',
      confirmHeading: 'Confirmez votre adresse e-mail',
      confirmLead:
        'Nous avons envoyé un lien de confirmation à {{email}}. Ouvrez-le pour terminer votre inscription.',
      toLogin: 'Aller à la connexion'
    },
    resetPassword: {
      title: 'Réinitialiser le mot de passe',
      requestHeading: 'Réinitialisez votre mot de passe',
      requestLead:
        'Indiquez l’adresse utilisée pour votre inscription et nous vous enverrons un lien.',
      requestSubmit: 'Envoyer le lien',
      requestSent:
        'Si un compte existe pour cette adresse, le lien est en route. Il est valable une heure.',
      backToLogin: 'Retour à la connexion',
      applyHeading: 'Choisissez un nouveau mot de passe',
      applySubmit: 'Enregistrer le mot de passe',
      applied: 'Votre mot de passe a été modifié. Vous pouvez vous connecter.',
      tokenInvalid: 'Ce lien n’est plus valable. Demandez-en un nouveau.',
      requestNew: 'Demander un nouveau lien'
    },
    verifyEmail: {
      title: 'Confirmation de l’e-mail',
      pending: 'Confirmation de votre adresse e-mail',
      pendingLead: 'Un instant.',
      success: 'Votre adresse e-mail est confirmée',
      successLead: 'Vous pouvez vous connecter.',
      error: 'Ce lien n’a pas fonctionné',
      errorLead:
        'Les liens de confirmation expirent au bout d’une heure. Vous pouvez en demander un nouveau depuis la page de connexion.',
      toLogin: 'Aller à la connexion'
    },
    home: {
      title: 'Construisez et simulez des circuits logiques en ligne',
      hero: {
        headline:
          'Construisez, simulez et partagez des circuits logiques gratuitement.',
        lede: 'Commencez avec une seule porte et une LED, ou allez jusqu’à construire votre propre processeur.',
        cta: 'Commencer à construire',
        ctaSecondary: 'Voir les exemples',
        boardLink: 'Découvrez ce circuit'
      },
      features: {
        title: 'Fonctionnalités',
        learnMore: 'En savoir plus',
        learnMoreLabel: 'En savoir plus : {{feature}}',
        stepping: {
          title: 'Suivez chaque signal',
          body: 'Les fils sous tension s’allument. Mettez la simulation en pause et avancez tick par tick.'
        },
        inspection: {
          title: 'Regardez dans vos composants',
          body: 'Pendant la simulation, cliquez sur un composant personnalisé pour voir son circuit interne, ou suivez ce qu’une ROM ou une RAM lit et écrit.'
        },
        components: {
          title: 'Créez vos propres composants',
          body: 'Transformez un circuit en composant et réutilisez-le dans de plus grands. Construisez un additionneur complet une fois, puis utilisez-le huit fois.'
        },
        io: {
          title: 'Plein de choses à essayer',
          body: 'Pilotez votre circuit avec des interrupteurs, des boutons, le clavier ou une manette, et suivez-le sur des LED, des afficheurs à segments, une matrice de LED et bien plus.'
        },
        share: {
          title: 'Partagez vos créations',
          body: 'Envoyez un lien ou publiez dans la communauté. Un projet s’exporte aussi en fichier, et le circuit en image pour vos présentations et fiches d’exercices.'
        },
        browser: {
          title: 'Rien à installer',
          body: 'Un compte n’est nécessaire que pour enregistrer dans le cloud. L’éditeur fonctionne dans le navigateur, aussi sur tablette et smartphone.'
        }
      },
      examples: {
        title: 'Circuits Exemples',
        description:
          'Apprenez à concevoir des circuits simples et plus complexes à partir de nos exemples.',
        more: 'Tous les exemples',
        emptyHeading: 'Pas encore d’exemples',
        emptyBody: "Rien n'a encore été publié pour cette installation.",
        failed: "Les exemples n'ont pas pu être chargés"
      },
      video: {
        title: 'Quels sont les circuits logiques ?',
        description:
          'Si vous ne savez pas ce que sont les portes logiques ou les circuits logiques, nous avons animé une brève explication pour que vous puissiez regarder.',
        play: 'Lire la vidéo « {{title}} » sur YouTube'
      },
      stats: {
        projects: 'circuits publics',
        components: 'composants publics',
        examples: 'exemples expliqués'
      },
      community: {
        projectsTitle: 'Projets Communautaires',
        projectsDescription:
          'Les circuits publiés qui ont reçu le plus d’étoiles. Ouvrez-en un pour voir comment il fonctionne, ou faites-en une copie pour le compléter.',
        moreProjects: 'Tous les projets de la communauté',
        projectsEmptyHeading: 'Pas encore de projets publics',
        projectsEmptyBody: "Rien n'a encore été partagé avec la communauté.",
        projectsFailed: "Les projets n'ont pas pu être chargés",
        componentsTitle: 'Composants Communautaires',
        componentsDescription:
          'Des blocs prêts à l’emploi, créés par d’autres. Copiez-en un dans votre bibliothèque et placez-le dans vos propres circuits.',
        moreComponents: 'Tous les composants de la communauté',
        componentsEmptyHeading: 'Pas encore de composants publics',
        componentsEmptyBody: "Rien n'a encore été partagé avec la communauté.",
        componentsFailed: "Les composants n'ont pas pu être chargés"
      }
    },
    examples: {
      title: 'Circuits Exemples',
      lede: 'Apprenez à concevoir des circuits simples et plus complexes à partir de nos exemples. Chacun s’ouvre dans l’éditeur, prêt à être simulé.',
      open: 'Ouvrir dans l’éditeur',
      openNamed: 'Ouvrir « {{name}} » dans l’éditeur',
      emptyHeading: 'Pas encore d’exemples',
      emptyBody: "Rien n'a encore été publié pour cette installation.",
      failed: "Les exemples n'ont pas pu être chargés"
    },
    community: {
      nav: {
        projects: 'Projets',
        components: 'Composants'
      },
      browse: {
        projectsTitle: 'Projets de la communauté',
        projectsLede:
          'Tous les circuits publiés par la communauté. Ouvrez-en un dans l’éditeur, ou enregistrez-en une copie pour continuer dessus.',
        componentsTitle: 'Composants de la communauté',
        componentsLede:
          'Des blocs réutilisables publiés par la communauté. Placez-en un dans votre propre circuit.',
        orderLabel: 'Trier par',
        orderTrending: 'Tendances',
        orderStars: 'Les plus étoilés',
        orderLatest: 'Les plus récents',
        searchLabel: 'Rechercher par nom',
        searchPlaceholder: 'Rechercher..',
        count: '{{count}} résultats',
        clearSearch: 'Effacer la recherche',
        noMatchHeading: 'Aucun résultat',
        noMatchBody: 'Aucun circuit publié ne s’appelle « {{search}} ».',
        emptyHeading: 'Rien pour le moment',
        emptyBody: 'Rien n’a encore été partagé avec la communauté.',
        errorHeading: 'La liste n’a pas pu être chargée'
      },
      document: {
        open: 'Ouvrir dans l’éditeur',
        clone: 'Enregistrer une copie',
        star: 'Ajouter une étoile',
        unstar: 'Étoile ajoutée',
        symbol: 'symbole',
        inputs: 'ent',
        outputs: 'sor',
        components: 'composants',
        wires: 'fils',
        edited: 'modifié',
        about: 'À propos de ce circuit',
        noDescription: 'Aucune description n’a été fournie.',
        emptyNotice:
          'Ce circuit est vide, il n’apparaît donc pas encore dans les listes communautaires. Il y figurera dès qu’il contiendra un composant ou un fil.',
        awaitingCheckNotice:
          'Ce circuit est en cours de vérification avant d’apparaître dans la communauté. Cela prend généralement quelques minutes. Vous pouvez déjà partager son lien.',
        forkedFrom: 'Dérivé de',
        forkedFromBy: 'par {{author}}',
        errorHeading: 'Le circuit n’a pas pu être chargé',
        translate: 'Traduire',
        machineTranslatedFrom:
          'Traduction automatique, original en {{language}}',
        machineTranslated: 'Traduction automatique',
        showOriginal: 'Afficher l’original',
        report: 'Signaler',
        hiddenNotice:
          'Ce circuit a été masqué par la modération. Vous seul pouvez le voir, et il n’apparaît dans aucune liste de la communauté. Motif : {{reason}}',
        hiddenNoticeAutomatic:
          'Ce circuit a été masqué automatiquement. Vous seul pouvez le voir, et il n’apparaît dans aucune liste de la communauté. Motif : {{category}}. Une personne va examiner cette décision.'
      },
      report: {
        heading: 'Signaler ce circuit',
        lede: 'Dites-nous ce qui ne va pas avec ce circuit. Chaque signalement est lu par une personne.',
        reasonLabel: 'Motif',
        reasons: {
          illegal: 'Contenu illicite',
          copyright: 'Atteinte au droit d’auteur',
          personal_data: 'Données personnelles',
          harassment: 'Harcèlement ou haine',
          spam: 'Spam',
          other: 'Autre chose'
        },
        explanationLabel: 'Ce qui ne va pas',
        explanationHint:
          'Indiquez ce que vous avez trouvé et où. Pour le droit d’auteur, nommez l’œuvre originale.',
        emailLabel: 'E-mail',
        emailHint:
          'Facultatif. Utilisé uniquement pour vous répondre au sujet de ce signalement.',
        cancel: 'Annuler',
        submit: 'Envoyer le signalement',
        done: 'Merci. Votre signalement a été envoyé et sera examiné.'
      },
      stargazers: {
        title: 'Étoiles',
        count: '{{count}} étoiles',
        seeAll: 'Voir tous ceux qui ont mis une étoile',
        emptyHeading: 'Aucune étoile',
        emptyBody: 'Personne n’a encore mis d’étoile à ce circuit.',
        errorHeading: 'Les étoiles n’ont pas pu être chargées'
      },
      profile: {
        title: 'Membre',
        about: 'À propos de ce membre',
        tabTitle: '{{username}} – {{section}}',
        metaDescription:
          'Les circuits et composants que {{username}} a publiés sur Logigator.',
        sections: 'Les listes de ce membre',
        memberSince: 'Membre depuis',
        projects: 'Projets',
        components: 'Composants',
        stars: 'Étoiles',
        starredProjects: 'Projets étoilés',
        starredComponents: 'Composants étoilés',
        emptyProjects: 'Aucun projet public',
        emptyComponents: 'Aucun composant public',
        emptyStarredProjects: 'Aucun projet étoilé',
        emptyStarredComponents: 'Aucun composant étoilé',
        emptyBody: 'Il n’y a rien à afficher dans cette catégorie.',
        errorHeading: 'Le profil n’a pas pu être chargé',
        listErrorHeading: 'La liste n’a pas pu être chargée'
      }
    },
    my: {
      nav: {
        label: 'Mon travail',
        projects: 'Projets',
        components: 'Composants'
      },
      projects: {
        title: 'Mes projets',
        lede: 'Tous les circuits que vous avez enregistrés dans le cloud. Ouvrez-en un pour continuer, ou publiez-le auprès de la communauté.',
        create: 'Nouveau projet',
        count: '{{count}} projets',
        emptyHeading: 'Aucun projet pour l’instant',
        emptyBody:
          'Les circuits que vous enregistrez dans le cloud depuis l’éditeur apparaissent ici.'
      },
      components: {
        title: 'Mes composants',
        lede: 'Les blocs réutilisables de votre bibliothèque. Placez-les dans n’importe quel circuit que vous construisez.',
        create: 'Nouveau composant',
        count: '{{count}} composants',
        emptyHeading: 'Aucun composant pour l’instant',
        emptyBody:
          'Créez-en un ici, ou faites-en un dans l’éditeur à partir d’un circuit que vous avez construit.'
      },
      create: {
        headingProject: 'Nouveau projet',
        headingComponent: 'Nouveau composant',
        nameLabel: 'Nom',
        symbolLabel: 'Symbole',
        symbolHint: 'Affiché sur le composant partout où il est placé.',
        descriptionLabel: 'Description',
        submit: 'Créer',
        cancel: 'Annuler',
        done: '« {{name}} » a été créé.'
      },
      list: {
        searchLabel: 'Rechercher par nom',
        searchPlaceholder: 'Rechercher..',
        clearSearch: 'Effacer la recherche',
        noMatchHeading: 'Aucun résultat',
        noMatchBody: 'Aucun de vos éléments ne s’appelle « {{search}} ».',
        errorHeading: 'La liste n’a pas pu être chargée',
        openInEditor: 'Ouvrir « {{name}} » dans l’éditeur',
        actionsFor: 'Actions pour « {{name}} »',
        edit: 'Nom et description',
        share: 'Partager…',
        communityPage: 'Page communautaire',
        emptyNotListed: 'Non listé',
        emptyNotListedHint:
          'Ce circuit est vide, il n’apparaît donc pas encore dans les listes communautaires.',
        awaitingCheck: 'Vérification en cours',
        awaitingCheckHint:
          'Ce circuit est en cours de vérification avant d’apparaître dans la communauté. Cela prend généralement quelques minutes.',
        hidden: 'Masqué',
        hiddenHint: 'Masqué par la modération : {{reason}}',
        hiddenHintAutomatic:
          'Masqué automatiquement : {{category}}. Une personne va l’examiner.',
        delete: 'Supprimer'
      },
      edit: {
        heading: 'Nom et description',
        nameLabel: 'Nom',
        descriptionLabel: 'Description',
        descriptionHint:
          'Affichée sur la page communautaire, si ce circuit est publié.',
        save: 'Enregistrer',
        cancel: 'Annuler'
      },
      share: {
        heading: 'Partager',
        intro: 'Choisissez qui peut ouvrir « {{name}} ».',
        visibilityLabel: 'Qui peut l’ouvrir',
        linkLabel: 'Lien de partage',
        noLink:
          'Tant que le circuit est privé, personne d’autre que vous ne peut l’ouvrir. Le lien ne change pas : choisissez « Toute personne avec le lien » pour le redonner ou pour le régénérer.',
        viewPublicPage: 'Voir la page communautaire',
        regenerateWarning:
          'L’ancien lien cesse immédiatement de fonctionner, pour toutes les personnes qui l’ont. Le circuit lui-même reste inchangé.',
        regenerate: 'Émettre un nouveau lien',
        linkPublished:
          'Le lien n’a pas été remplacé : ce circuit est publié, et son lien est l’adresse de sa page.',
        close: 'Fermer'
      },
      delete: {
        heading: 'Supprimer définitivement ?',
        messageProject:
          '« {{name}} » et son circuit seront supprimés. C’est irréversible.',
        messageComponent:
          '« {{name}} » sera supprimé. Les circuits qui l’utilisent déjà continuent avec la copie enregistrée à l’intérieur.',
        confirm: 'Supprimer',
        cancel: 'Annuler',
        done: '« {{name}} » a été supprimé.',
        failed: '« {{name}} » n’a pas pu être supprimé.'
      },
      account: {
        title: 'Compte',
        lede: 'Votre nom et votre image, l’adresse avec laquelle vous vous connectez, et comment vous vous connectez.',
        memberSince: 'Membre depuis le {{date}}',
        currentPassword: 'Mot de passe actuel',
        passwordIncorrect: 'Ce mot de passe n’est pas correct.',
        profile: {
          heading: 'Profil',
          description:
            'Le nom, l’image et le profil affichés à côté de tout ce que vous publiez.',
          changePicture: 'Changer l’image',
          removePicture: 'Retirer',
          pictureHint:
            'PNG, JPEG, WebP ou GIF. Elle est recadrée en carré et ré-encodée.',
          bioLabel: 'À propos',
          bioHint:
            'Affichée sur votre profil public. Markdown est pris en charge.',
          websiteLabel: 'Site web',
          linkLabel: 'Lien {{n}}',
          save: 'Enregistrer',
          viewProfile: 'Voir le profil public',
          saved: 'Votre profil a été enregistré.',
          stale:
            'Votre profil a été modifié dans un autre onglet ou une autre fenêtre, ces modifications n’ont donc pas été enregistrées. Charger le profil enregistré remplace ce que vous avez saisi ici.',
          loadSaved: 'Charger le profil enregistré',
          avatarRejected:
            'Cette image n’a pas pu être utilisée. Essayez un PNG, JPEG, WebP ou GIF plus petit.'
        },
        email: {
          heading: 'Adresse e-mail',
          description:
            'L’adresse avec laquelle vous vous connectez, et où les confirmations sont envoyées.',
          current: 'Actuellement :',
          unverified: 'non confirmée',
          newLabel: 'Nouvelle adresse e-mail',
          passwordHint:
            'Votre mot de passe confirme que c’est bien vous qui faites la demande.',
          submit: 'Envoyer la confirmation',
          pending:
            'Un lien de confirmation est en route vers {{email}}. Votre adresse change dès que vous l’ouvrez.',
          taken: 'Cette adresse e-mail a déjà un compte.',
          unchanged: 'C’est déjà votre adresse.',
          mailFailed:
            'L’e-mail de confirmation n’a pas pu être envoyé. Rien n’a changé. Réessayez.',
          reauthenticate:
            'Reconnectez-vous avec Google pour changer votre adresse. Vous reviendrez ensuite ici pour terminer.'
        },
        password: {
          heading: 'Mot de passe',
          description: 'Le changer vous déconnecte partout ailleurs.',
          setHeading: 'Définir un mot de passe',
          setDescription:
            'Votre compte a été créé avec Google et n’a pas encore de mot de passe. En définir un vous donne un second accès.',
          newLabel: 'Nouveau mot de passe',
          submit: 'Changer le mot de passe',
          setSubmit: 'Définir le mot de passe',
          saved: 'Votre mot de passe a été changé.',
          sessionsNotice:
            'Vos autres sessions sont déconnectées. Celle-ci reste.',
          reauthenticate:
            'Reconnectez-vous avec Google pour définir un mot de passe. Vous reviendrez ensuite ici pour terminer.'
        },
        google: {
          heading: 'Google',
          description:
            'Se connecter avec votre compte Google, en plus du mot de passe.',
          linked: 'Votre compte Google est lié.',
          link: 'Lier le compte Google',
          unlink: 'Délier',
          unlinkConfirm:
            'La connexion avec Google cessera de fonctionner. Vous pouvez la relier à tout moment.',
          needsPassword:
            'Définissez d’abord un mot de passe : Google est actuellement le seul accès à ce compte.',
          reauthenticate:
            'Votre dernière connexion date un peu. Saisissez votre mot de passe pour continuer à lier Google.'
        },
        delete: {
          heading: 'Supprimer le compte',
          description:
            'Votre compte et tous les projets, composants et favoris qu’il contient seront supprimés. C’est irréversible.',
          submit: 'Supprimer mon compte',
          confirm:
            'Tout ce que vous avez créé sur Logigator sera supprimé, définitivement.',
          done: 'Votre compte a été supprimé.',
          reauthenticate:
            'Reconnectez-vous avec Google pour supprimer votre compte. Vous reviendrez ensuite ici pour terminer.'
        }
      }
    },
    docs: {
      title: 'Documentation',
      lede: "Chaque partie de l'éditeur Logigator, expliquée : le plan de travail et ses outils, la construction de circuits, chaque composant, la simulation et la conservation de votre travail.",
      search: {
        label: 'Rechercher dans la documentation',
        placeholder: 'Rechercher..',
        empty: 'Aucun résultat pour « {{query}} ».'
      },
      navLabel: 'Pages de documentation',
      allTopics: 'Tous les sujets',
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
    changelog: {
      title: 'Journal des modifications',
      lede: 'Chaque version de Logigator, la plus récente en premier : les ajouts, les changements et les corrections.',
      feed: 'S’abonner via Atom'
    },
    imprint: {
      title: 'Mentions légales',
      lede: 'Qui exploite Logigator et comment nous joindre.'
    },
    privacyPolicy: {
      title: 'Politique de confidentialité',
      lede: 'Quelles données Logigator traite, pourquoi elles le sont et quels droits vous avez sur elles.'
    },
    notFound: {
      title: 'Page introuvable',
      text: 'La page demandée est introuvable.',
      back: "Retour à l'accueil"
    },
    moderation: {
      title: 'Modération',
      loading: 'Chargement du signalement',
      loadingLead: 'Un instant.',
      loadError: 'Le signalement n’a pas pu être chargé',
      goneHeading: 'Ce signalement est traité ou n’existe pas',
      forbiddenHeading: 'Ce compte ne peut pas modérer',
      forbiddenLead:
        'Seuls les comptes configurés comme modérateurs examinent les signalements.',
      hiddenAutomatically: 'Masqué automatiquement',
      byReader: 'Signalé par un lecteur',
      byTextCheck: 'Repéré par la vérification du texte',
      kind: {
        project: 'Projet',
        component: 'Composant'
      },
      hiddenByModerator: 'Masqué par la modération',
      description: 'Description',
      noDescription: 'Aucune description.',
      openDocument: 'Ouvrir le document',
      openHiddenHint:
        'Un document masqué ne s’ouvre que pour son propriétaire.',
      documentDeleted: 'Le document a été supprimé après le signalement.',
      explanationReader: 'Ce que le lecteur a écrit',
      explanationMachine: 'Note de la vérification du texte',
      contact: 'Adresse de réponse :',
      actionHeading: 'Décision',
      actions: {
        hide: 'Masquer le document',
        keepHidden: 'Laisser masqué',
        unhide: 'Réafficher',
        dismiss: 'Rejeter le signalement'
      },
      reasonLabel: 'Motif pour le propriétaire',
      reasonHint:
        'Le propriétaire le voit dans l’e-mail et sur la page du document. Rédigez-le en {{language}}.',
      noteLabel: 'Note',
      noteHint:
        'Conservée uniquement avec le signalement. Le propriétaire ne la voit pas.',
      dismissNoteDefault: 'Aucune infraction constatée.',
      unhideHint:
        'Le document est de nouveau visible selon sa visibilité, et son propriétaire est prévenu par e-mail.',
      conflict:
        'Le signalement a changé depuis le chargement de cette page. Il est affiché tel qu’il est maintenant ; vérifiez-le et décidez à nouveau.',
      done: {
        hide: 'Le document est masqué.',
        keptHidden: 'Le document reste masqué.',
        unhide: 'Le document n’est plus masqué.',
        dismiss: 'Le signalement est rejeté.'
      },
      cancel: 'Annuler',
      ownerMailed: 'Son propriétaire a été prévenu par e-mail.',
      ownerNotMailed: 'Son propriétaire n’a pas reçu d’e-mail.'
    }
  }
};

export default fr;
