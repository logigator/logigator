import { consentEn } from '@logigator/core/consent-text/en';

const en = {
  /**
   * `@logigator/ui`'s stock strings, wired up through `provideLgLabels`, so
   * every surface the library renders is localized without its call site
   * passing a label.
   */
  common: {
    close: 'Close',
    back: 'Back',
    dismiss: 'Dismiss',
    firstPage: 'First page',
    previousPage: 'Previous page',
    nextPage: 'Next page',
    lastPage: 'Last page',
    formatting: 'Formatting',
    heading1: 'Heading 1',
    heading2: 'Heading 2',
    heading3: 'Heading 3',
    bold: 'Bold',
    italic: 'Italic',
    code: 'Code',
    link: 'Link',
    bulletedList: 'Bulleted list',
    numberedList: 'Numbered list',
    quote: 'Quote',
    codeBlock: 'Code block',
    divider: 'Divider',
    table: 'Table',
    linkTools: 'Link',
    linkText: 'link',
    linkUrl: 'Link address',
    removeLink: 'Remove link',
    tableTools: 'Table',
    insertRowAbove: 'Insert row above',
    insertRowBelow: 'Insert row below',
    insertColumnBefore: 'Insert column before',
    insertColumnAfter: 'Insert column after',
    deleteRow: 'Delete row',
    deleteColumn: 'Delete column',
    deleteTable: 'Delete table',
    alignLeft: 'Align left',
    alignCenter: 'Align center',
    alignRight: 'Align right',
    viewMode: 'View',
    richText: 'Rich text',
    markdownSource: 'Markdown'
  },
  site: {
    name: 'Logigator',
    description:
      'Build logic circuits from gates and wires in your browser, simulate them live, and turn any circuit into a component you can reuse. Free and open source.'
  },
  header: {
    home: 'Logigator home',
    docs: 'Documentation',
    examples: 'Examples',
    community: 'Community',
    myProjects: 'My Projects',
    myComponents: 'My Components',
    login: 'Login',
    register: 'Sign up',
    account: 'Account',
    logout: 'Logout',
    openNavigation: 'Open navigation',
    navigation: 'Navigation',
    userMenu: 'Account menu',
    notSignedIn: 'Not signed in',
    theme: 'Theme',
    themeLight: 'Light',
    themeDark: 'Dark',
    language: 'Language',
    skipToContent: 'Skip to content'
  },
  footer: {
    changelog: 'Changelog',
    privacyPolicy: 'Privacy Policy',
    imprint: 'Imprint',
    contributing: 'Contributing',
    cookieSettings: 'Cookie settings'
  },
  // Written once in @logigator/core: one decision covers the whole origin,
  // so the site and the editor ask it in the same words.
  consent: consentEn,
  documents: {
    /** Read after the count, so a screen reader says “214 stars”. */
    stars: 'stars',
    /** The name of a preview that opens full-size when clicked. */
    enlargePreview: 'Enlarge preview of “{{name}}”'
  },
  // The share controls, which a document's own page and the shelf dialog both
  // draw — so their words belong under neither of those.
  share: {
    /** Sent with the link by a share sheet, and the embed's alt text. */
    caption: '“{{name}}” on Logigator',
    label: 'Share',
    copyLabel: 'Copy link',
    copied: 'Link copied.',
    copyFailed: 'The link could not be copied.',
    embedLabel: 'Embed',
    embedHide: 'Hide embed',
    embedCopy: 'Copy code',
    embedCopied: 'Embed code copied.',
    embedCopyFailed: 'The embed code could not be copied.',
    embedHint: 'Paste this into a forum post, a wiki page or a lesson.',
    formatLabel: 'Format',
    formatMarkdown: 'Markdown',
    formatHtml: 'HTML',
    formatBbcode: 'BBCode'
  },
  // The three states a document's link can be in. A shelf tile, the share
  // dialog's picker and a document's own page all name them, so their words
  // belong under none of those. Each state's `hint` says what it means for
  // whoever holds the link, which is what a picker shows under the choice it
  // is on.
  visibility: {
    private: {
      label: 'Only you',
      hint: 'Only you can open it, even with the link.'
    },
    unlisted: {
      label: 'Anyone with the link',
      hint: 'Whoever holds the link can open it read-only. It stays out of the community listings and out of search engines.'
    },
    public: {
      label: 'Everyone',
      hint: 'Listed in the community, open to everyone, and indexed by search engines.'
    }
  },
  errors: {
    retry: 'Retry'
  },
  forms: {
    errors: {
      required: 'This field is required.',
      invalid: 'This value was not accepted.',
      emailInvalid: 'Enter a valid email address.',
      usernameTooShort: 'Use at least 2 characters.',
      usernameTooLong: 'Use at most 32 characters.',
      usernamePattern:
        "Use letters A–Z (accents are fine), digits, spaces and “. _ - ' ( )”.",
      passwordTooShort: 'Use at least 8 characters.',
      passwordTooLong: 'Use at most 200 characters.',
      passwordComplexity: 'Use at least one letter and one digit.',
      passwordMismatch: 'The two passwords do not match.',
      nameRequired: 'Enter a name.',
      nameTooLong: 'Use at most 20 characters.',
      symbolRequired: 'Enter a symbol.',
      symbolTooLong: 'Use at most 5 characters.',
      descriptionTooLong: 'Use at most 2048 characters.',
      bioTooLong: 'Use at most 1024 characters.',
      urlInvalid: 'Enter a full link starting with http:// or https://.',
      urlTooLong: 'Use at most 2048 characters.',
      rateLimited: 'Too many attempts. Please wait a moment and try again.',
      serviceUnavailable:
        'The service is temporarily unavailable. Please try again in a moment.',
      validationFailed: 'Please check your entries and try again.',
      challengeFailed: 'The security check failed. Please try again.',
      storageFull:
        'Your cloud storage is full. Delete projects or components you no longer need to make room.',
      network: 'No connection to the server. Check your network and try again.',
      unknown: 'Something went wrong. Please try again.'
    },
    /** Asked before leaving a page whose form has edits not yet saved. */
    unsavedChanges: {
      header: 'Discard changes?',
      message:
        'You have unsaved changes on this page. They are lost if you leave it.',
      accept: 'Discard',
      reject: 'Keep editing'
    }
  },
  auth: {
    email: 'Email',
    password: 'Password',
    passwordRepeat: 'Repeat password',
    passwordRules: 'At least 8 characters, with a letter and a digit.',
    username: 'Username',
    or: 'or',
    continueWithGoogle: 'Continue with Google',
    googleErrors: {
      failed: 'Signing in with Google did not work. Please try again.',
      stateInvalid: 'That sign-in attempt expired. Please start again.',
      emailTaken:
        'An account already uses that email address. Sign in with your password, then link Google from your account.',
      alreadyLinked:
        'That Google account belongs to another Logigator account.',
      accountMismatch:
        'That is not the Google account linked to this Logigator account.',
      reauthenticationRequired:
        'Your last sign-in was too long ago to link Google. Sign in again first.'
    }
  },
  pages: {
    login: {
      title: 'Login',
      heading: 'Welcome back',
      submit: 'Log in',
      metaDescription:
        'Sign in to Logigator to open your saved circuits, your component library and the projects you starred.',
      forgotPassword: 'Forgot your password?',
      noAccount: 'No account yet?',
      registerLink: 'Sign up',
      invalidCredentials: 'Email or password is incorrect.',
      notVerified: 'Confirm your email address before signing in.',
      resend: 'Send the confirmation mail again',
      resent: 'Confirmation mail sent. Check your inbox.'
    },
    register: {
      title: 'Sign up',
      heading: 'Create your account',
      submit: 'Sign up',
      metaDescription:
        'Create a free Logigator account to save your circuits in the cloud, build a component library and share what you make.',
      emailTaken: 'That email address already has an account.',
      mailFailed:
        'Your account was created, but the confirmation mail could not be sent. Sign in to have it sent again.',
      privacyNoticeBefore: 'By signing up you confirm that you have read our ',
      privacyNoticeLink: 'privacy policy',
      privacyNoticeAfter: ' and accept it.',
      haveAccount: 'Already have an account?',
      loginLink: 'Log in',
      confirmHeading: 'Confirm your email address',
      confirmLead:
        'We sent a confirmation link to {{email}}. Open it to finish signing up.',
      toLogin: 'Go to login'
    },
    resetPassword: {
      title: 'Reset password',
      requestHeading: 'Reset your password',
      requestLead:
        'Enter the address you signed up with and we will send you a link.',
      requestSubmit: 'Send reset link',
      requestSent:
        'If that address has an account, a reset link is on its way. The link is valid for one hour.',
      backToLogin: 'Back to login',
      applyHeading: 'Choose a new password',
      applySubmit: 'Save new password',
      applied: 'Your password was changed. You can sign in now.',
      tokenInvalid: 'This link is no longer valid. Please request a new one.',
      requestNew: 'Request a new link'
    },
    verifyEmail: {
      title: 'Email confirmation',
      pending: 'Confirming your email address',
      pendingLead: 'One moment please.',
      success: 'Your email address is confirmed',
      successLead: 'You can sign in now.',
      error: 'This link did not work',
      errorLead:
        'Confirmation links expire after an hour. You can have a new one sent from the login page.',
      toLogin: 'Go to login'
    },
    home: {
      title: 'Build and Simulate Logic Circuits Online',
      hero: {
        headline: 'Build, simulate and share logic circuits for free.',
        lede: 'Start with a single gate and an LED, or go as far as building your own CPU.',
        cta: 'Start building',
        ctaSecondary: 'Browse examples',
        boardLink: 'Check out this circuit'
      },
      features: {
        title: 'Features',
        learnMore: 'Learn more',
        learnMoreLabel: 'Learn more: {{feature}}',
        stepping: {
          title: 'Follow every signal',
          body: 'Powered wires light up as the circuit runs. Pause it and step through one tick at a time.'
        },
        inspection: {
          title: 'See inside your components',
          body: 'Click a custom component during a simulation to watch its inner circuit, or follow what a ROM or RAM reads and writes.'
        },
        components: {
          title: 'Build your own components',
          body: 'Turn a circuit into a component and reuse it in bigger ones. Make a full adder once, then use it eight times.'
        },
        io: {
          title: 'Plenty to play around with',
          body: 'Drive a circuit with switches, buttons, a keyboard or a gamepad, and watch it work on LEDs, segment displays, an LED matrix and more.'
        },
        share: {
          title: 'Share what you build',
          body: 'Send a link or publish to the community. You can also export a project as a file, or the board as an image for slides and worksheets.'
        },
        browser: {
          title: 'Nothing to install',
          body: 'You only need an account to save to the cloud. The editor runs in your browser, on tablets and phones too.'
        }
      },
      examples: {
        title: 'Example Circuits',
        description:
          'Learn to design simple and more complex circuits from our examples.',
        more: 'All examples',
        emptyHeading: 'No examples yet',
        emptyBody: 'Nothing has been published for this deployment.',
        failed: 'Examples could not be loaded'
      },
      video: {
        title: 'What are logic circuits?',
        description:
          "If you don't know what logic gates or logic circuits are, we animated a short explanation for you to watch.",
        play: 'Play the video “{{title}}” on YouTube'
      },
      stats: {
        projects: 'public circuits',
        components: 'public components',
        examples: 'guided examples'
      },
      community: {
        projectsTitle: 'Community Projects',
        projectsDescription:
          'The most-starred circuits other people have published. Open one to see how it works, or make a copy and build on it.',
        moreProjects: 'All community projects',
        projectsEmptyHeading: 'No public projects yet',
        projectsEmptyBody: 'Nothing has been shared with the community so far.',
        projectsFailed: 'Projects could not be loaded',
        componentsTitle: 'Community Components',
        componentsDescription:
          'Ready-made building blocks from other people. Copy one into your library and place it in your own circuits.',
        moreComponents: 'All community components',
        componentsEmptyHeading: 'No public components yet',
        componentsEmptyBody:
          'Nothing has been shared with the community so far.',
        componentsFailed: 'Components could not be loaded'
      }
    },
    examples: {
      // One string for the <title> and the h1: the page is named the same
      // thing in the tab and on the page itself.
      title: 'Example Circuits',
      lede: 'Learn to design simple and more complex circuits from our examples. Every one of them opens in the editor, ready to run.',
      open: 'Open in editor',
      openNamed: 'Open “{{name}}” in the editor',
      emptyHeading: 'No examples yet',
      emptyBody: 'Nothing has been published for this deployment.',
      failed: 'Examples could not be loaded'
    },
    community: {
      nav: {
        projects: 'Projects',
        components: 'Components'
      },
      browse: {
        projectsTitle: 'Community Projects',
        projectsLede:
          'Every circuit the community has published. Open one in the editor, or take a copy and build on it.',
        componentsTitle: 'Community Components',
        componentsLede:
          'Reusable building blocks the community has published. Place one inside a circuit of your own.',
        orderLabel: 'Sort by',
        orderTrending: 'Trending',
        orderStars: 'Most starred',
        orderLatest: 'Newest',
        searchLabel: 'Search by name',
        searchPlaceholder: 'Search..',
        /** Read after the figure, so it says “1,284 results”. */
        count: '{{count}} results',
        clearSearch: 'Clear the search',
        noMatchHeading: 'Nothing found',
        noMatchBody: 'No published circuit is called “{{search}}”.',
        emptyHeading: 'Nothing here yet',
        emptyBody: 'Nothing has been shared with the community so far.',
        errorHeading: 'The list could not be loaded'
      },
      document: {
        open: 'Open in editor',
        clone: 'Save a copy',
        star: 'Star',
        unstar: 'Starred',
        symbol: 'symbol',
        inputs: 'in',
        outputs: 'out',
        components: 'components',
        wires: 'wires',
        edited: 'edited',
        about: 'About this circuit',
        noDescription: 'No description was provided.',
        emptyNotice:
          'This circuit is empty, so it isn’t listed in the community yet. It appears there as soon as it has a component or a wire on it.',
        awaitingCheckNotice:
          'This circuit is being checked before it appears in the community. This usually takes a few minutes; you can already share its link.',
        forkedFrom: 'Forked from',
        forkedFromBy: 'by {{author}}',
        errorHeading: 'The circuit could not be loaded',
        translate: 'Translate',
        /** `language` is the source language's name, from `Intl.DisplayNames`. */
        machineTranslatedFrom: 'Machine-translated from {{language}}',
        machineTranslated: 'Machine-translated',
        showOriginal: 'Show original',
        report: 'Report',
        hiddenNotice:
          'This circuit was hidden by moderation. Only you can see it, and it is in no community listing. Reason: {{reason}}',
        hiddenNoticeAutomatic:
          'This circuit was hidden automatically. Only you can see it, and it is in no community listing. Reason: {{category}}. A person will review this decision.'
      },
      report: {
        heading: 'Report this circuit',
        lede: 'Tell us what is wrong with this circuit. Every report is read by a person.',
        reasonLabel: 'Reason',
        /** One per `documentReportReasonSchema` value, in its spelling. */
        reasons: {
          illegal: 'Illegal content',
          copyright: 'Copyright infringement',
          personal_data: 'Personal data',
          harassment: 'Harassment or hate',
          spam: 'Spam',
          other: 'Something else'
        },
        explanationLabel: 'What is wrong',
        explanationHint:
          'Say what you found and where. For a copyright claim, name the original work.',
        emailLabel: 'Email',
        emailHint: 'Optional. Only used to reply to you about this report.',
        cancel: 'Cancel',
        submit: 'Send report',
        done: 'Thank you. Your report was sent and will be reviewed.'
      },
      stargazers: {
        title: 'Stargazers',
        /** Read after the figure, so it says “214 stars”. */
        count: '{{count}} stars',
        seeAll: 'See everyone who starred this',
        emptyHeading: 'No stars yet',
        emptyBody: 'Nobody has starred this circuit.',
        errorHeading: 'The stargazers could not be loaded'
      },
      profile: {
        title: 'Member',
        about: 'About this member',
        tabTitle: '{{username}} – {{section}}',
        metaDescription:
          'The circuits and components {{username}} has published on Logigator.',
        sections: 'This member’s lists',
        memberSince: 'Member since',
        projects: 'Projects',
        components: 'Components',
        stars: 'Stars',
        starredProjects: 'Starred Projects',
        starredComponents: 'Starred Components',
        emptyProjects: 'No public projects',
        emptyComponents: 'No public components',
        emptyStarredProjects: 'No starred projects',
        emptyStarredComponents: 'No starred components',
        emptyBody: 'There is nothing to show in this category.',
        errorHeading: 'The profile could not be loaded',
        listErrorHeading: 'The list could not be loaded'
      }
    },
    my: {
      nav: {
        label: 'My work',
        projects: 'Projects',
        components: 'Components'
      },
      projects: {
        title: 'My Projects',
        lede: 'Every circuit you have saved to the cloud. Open one to keep building, or publish it to the community.',
        create: 'New project',
        /** Read after the figure, so it says “12 projects”. */
        count: '{{count}} projects',
        emptyHeading: 'No projects yet',
        emptyBody:
          'Circuits you save to the cloud from the editor show up here.'
      },
      components: {
        title: 'My Components',
        lede: 'The reusable building blocks in your library. Place one inside any circuit you build.',
        create: 'New component',
        /** Read after the figure, so it says “4 components”. */
        count: '{{count}} components',
        emptyHeading: 'No components yet',
        emptyBody:
          'Create one here, or make one in the editor out of a circuit you have built.'
      },
      create: {
        headingProject: 'New project',
        headingComponent: 'New component',
        nameLabel: 'Name',
        symbolLabel: 'Symbol',
        symbolHint: 'Drawn on the component wherever it is placed.',
        descriptionLabel: 'Description',
        submit: 'Create',
        cancel: 'Cancel',
        done: '“{{name}}” was created.'
      },
      list: {
        searchLabel: 'Search by name',
        searchPlaceholder: 'Search..',
        clearSearch: 'Clear the search',
        noMatchHeading: 'Nothing found',
        noMatchBody: 'Nothing of yours is called “{{search}}”.',
        errorHeading: 'The list could not be loaded',
        openInEditor: 'Open “{{name}}” in the editor',
        actionsFor: 'Actions for “{{name}}”',
        edit: 'Name & description',
        share: 'Share…',
        communityPage: 'Community page',
        emptyNotListed: 'Not listed',
        emptyNotListedHint:
          'This circuit is empty, so the community doesn’t list it yet.',
        awaitingCheck: 'Being checked',
        awaitingCheckHint:
          'This circuit is being checked before it appears in the community. This usually takes a few minutes.',
        hidden: 'Hidden',
        hiddenHint: 'Hidden by moderation: {{reason}}',
        hiddenHintAutomatic:
          'Hidden automatically: {{category}}. A person will review this.',
        delete: 'Delete'
      },
      edit: {
        heading: 'Name & description',
        nameLabel: 'Name',
        descriptionLabel: 'Description',
        descriptionHint:
          'Shown on the community page, if this circuit is published.',
        save: 'Save',
        cancel: 'Cancel'
      },
      share: {
        heading: 'Share',
        intro: 'Choose who can open “{{name}}”.',
        visibilityLabel: 'Who can open it',
        linkLabel: 'Share link',
        noLink:
          'Only you can open the document while it is private. The link stays the same: pick “Anyone with the link” to hand it out again or to regenerate it.',
        viewPublicPage: 'View the community page',
        regenerateWarning:
          'The old link stops working immediately, for everyone who has it. Your circuit itself is unchanged.',
        regenerate: 'Regenerate link',
        linkPublished:
          'The link was not replaced: this document is published, and its link is the address of its page.',
        close: 'Close'
      },
      delete: {
        heading: 'Delete for good?',
        messageProject:
          '“{{name}}” and its circuit are deleted. This cannot be undone.',
        messageComponent:
          '“{{name}}” is deleted. Circuits that already use it keep working from the copy saved inside them.',
        confirm: 'Delete',
        cancel: 'Cancel',
        done: '“{{name}}” was deleted.',
        failed: '“{{name}}” could not be deleted.'
      },
      account: {
        title: 'Account',
        lede: 'Your name and picture, the address you sign in with, and how you sign in.',
        memberSince: 'Member since {{date}}',
        currentPassword: 'Current password',
        passwordIncorrect: 'That password is not correct.',
        profile: {
          heading: 'Profile',
          description:
            'The name, picture and profile shown beside everything you publish.',
          changePicture: 'Change picture',
          removePicture: 'Remove',
          pictureHint:
            'PNG, JPEG, WebP or GIF. It is cropped square and re-encoded.',
          bioLabel: 'Bio',
          bioHint: 'Shown on your public profile. Markdown is supported.',
          websiteLabel: 'Website',
          /** Numbered: the three slots are the same field three times. */
          linkLabel: 'Link {{n}}',
          save: 'Save',
          viewProfile: 'View public profile',
          saved: 'Your profile was saved.',
          stale:
            'Your profile was changed in another tab or window, so these edits were not saved. Loading the saved profile replaces what you typed here.',
          loadSaved: 'Load the saved profile',
          avatarRejected:
            'That image could not be used. Try a smaller PNG, JPEG, WebP or GIF.'
        },
        email: {
          heading: 'Email address',
          description:
            'The address you sign in with, and where confirmations are sent.',
          current: 'Currently:',
          unverified: 'not confirmed',
          newLabel: 'New email address',
          passwordHint: 'Your password confirms it is you asking.',
          submit: 'Send confirmation',
          pending:
            'A confirmation link is on its way to {{email}}. Your address changes once you open it.',
          taken: 'That email address already has an account.',
          unchanged: 'That is already your address.',
          mailFailed:
            'The confirmation email could not be sent. Nothing has changed — please try again.',
          reauthenticate:
            'Sign in with Google again to change your address. You come back here afterwards to finish.'
        },
        password: {
          heading: 'Password',
          description: 'Signing out everywhere else is part of changing it.',
          setHeading: 'Set a password',
          setDescription:
            'You signed up with Google and have no password yet. Setting one gives you a second way in.',
          newLabel: 'New password',
          submit: 'Change password',
          setSubmit: 'Set password',
          saved: 'Your password was changed.',
          sessionsNotice: 'Your other sessions are signed out. This one stays.',
          reauthenticate:
            'Sign in with Google again to set a password. You come back here afterwards to finish.'
        },
        google: {
          heading: 'Google',
          description:
            'Signing in with your Google account, as well as with your password.',
          linked: 'Your Google account is linked.',
          link: 'Link Google account',
          unlink: 'Unlink',
          unlinkConfirm:
            'Signing in with Google stops working. You can link it again at any time.',
          needsPassword:
            'Set a password first — Google is currently the only way into this account.',
          reauthenticate:
            'Your last sign-in was a while ago. Enter your password to go on linking Google.'
        },
        delete: {
          heading: 'Delete account',
          description:
            'Your account and every project, component and star it owns are deleted. This cannot be undone.',
          submit: 'Delete my account',
          confirm:
            'Everything you have made on Logigator is deleted, for good.',
          done: 'Your account was deleted.',
          reauthenticate:
            'Sign in with Google again to delete your account. You come back here afterwards to finish.'
        }
      }
    },
    docs: {
      title: 'Documentation',
      lede: 'Every part of the Logigator editor, explained: the board and its tools, building circuits, every component, running a simulation, and keeping your work.',
      search: {
        label: 'Search the documentation',
        placeholder: 'Search..',
        empty: 'Nothing matches “{{query}}”.'
      },
      navLabel: 'Documentation pages',
      allTopics: 'All topics',
      sections: {
        basics: 'Basics',
        building: 'Building circuits',
        components: 'Components',
        simulation: 'Simulation',
        projects: 'Projects and cloud'
      },
      pages: {
        gettingStarted: 'Getting started',
        boardAndTools: 'Board and tools',
        phonesAndTablets: 'Phones and tablets',
        shortcuts: 'Keyboard shortcuts',
        settings: 'Settings',
        wiresAndConnections: 'Wires and connections',
        customComponents: 'Custom components',
        componentsAndOptions: 'Components and options',
        logicGates: 'Logic gates',
        addersAndSelectors: 'Adders and selectors',
        memory: 'Memory',
        clockAndTiming: 'Timing',
        inputs: 'Inputs',
        outputs: 'Outputs',
        simulation: 'Simulation',
        inspection: 'Inspection and watches',
        savingAndFiles: 'Saving and files',
        cloud: 'Cloud and sharing'
      }
    },
    changelog: {
      title: 'Changelog',
      lede: 'Every release of Logigator, newest first: what was added, what changed, and what was fixed.',
      feed: 'Subscribe via Atom'
    },
    imprint: {
      title: 'Imprint',
      lede: 'Who runs Logigator, and how to reach us.'
    },
    privacyPolicy: {
      title: 'Privacy Policy',
      lede: 'Which data Logigator processes, why it is processed, and what rights you have over it.'
    },
    notFound: {
      title: 'Page not found',
      text: 'The requested page could not be found.',
      back: 'Back to home'
    },
    moderation: {
      title: 'Moderation',
      loading: 'Loading the report',
      loadingLead: 'One moment please.',
      loadError: 'The report could not be loaded',
      goneHeading: 'This report is resolved or doesn’t exist',
      forbiddenHeading: 'This account can’t moderate',
      forbiddenLead:
        'Reports are reviewed only by accounts set up as moderators.',
      hiddenAutomatically: 'Hidden automatically',
      byReader: 'Reported by a reader',
      byTextCheck: 'Flagged by the text check',
      kind: {
        project: 'Project',
        component: 'Component'
      },
      hiddenByModerator: 'Hidden by a moderator',
      description: 'Description',
      noDescription: 'No description.',
      openDocument: 'Open document',
      openHiddenHint: 'A hidden document opens only for its owner.',
      documentDeleted: 'The document was deleted after it was reported.',
      explanationReader: 'What the reader wrote',
      explanationMachine: 'The text check’s note',
      contact: 'Reply address:',
      actionHeading: 'Decision',
      actions: {
        hide: 'Hide document',
        keepHidden: 'Keep hidden',
        unhide: 'Unhide',
        dismiss: 'Dismiss report'
      },
      reasonLabel: 'Reason for the owner',
      /** `language` is the owner's language, named in the page's. */
      reasonHint:
        'The owner sees this in the mail and on the document’s page. Write it in {{language}}.',
      noteLabel: 'Note',
      noteHint: 'Kept on the report only. The owner does not see it.',
      dismissNoteDefault: 'No violation found.',
      unhideHint:
        'The document is shown again as its visibility says, and its owner is told by mail.',
      conflict:
        'The report changed since this page was loaded. It is shown as it is now; check it and decide again.',
      done: {
        hide: 'The document is hidden.',
        keptHidden: 'The document stays hidden.',
        unhide: 'The document is no longer hidden.',
        dismiss: 'The report is dismissed.'
      },
      cancel: 'Cancel',
      ownerMailed: 'Its owner was told by mail.',
      ownerNotMailed: 'Its owner was not mailed.'
    }
  }
  // Only this file is `as const`: it is the schema every other locale is
  // checked against, and its literal message text is what `TranslateArgs` reads
  // a key's `{{placeholder}}` names from.
} as const;

export default en;
