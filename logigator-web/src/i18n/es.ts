import type { TranslationSchema } from '../app/translation/translation-schema.model';
import { consentEs } from '@logigator/core/consent-text/es';

const es: TranslationSchema = {
  common: {
    close: 'Cerrar',
    back: 'Volver',
    dismiss: 'Descartar',
    firstPage: 'Primera página',
    previousPage: 'Página anterior',
    nextPage: 'Página siguiente',
    lastPage: 'Última página',
    formatting: 'Formato',
    heading1: 'Encabezado 1',
    heading2: 'Encabezado 2',
    heading3: 'Encabezado 3',
    bold: 'Negrita',
    italic: 'Cursiva',
    code: 'Código',
    link: 'Enlace',
    bulletedList: 'Lista con viñetas',
    numberedList: 'Lista numerada',
    quote: 'Cita',
    codeBlock: 'Bloque de código',
    divider: 'Separador',
    table: 'Tabla',
    linkTools: 'Enlace',
    linkText: 'enlace',
    linkUrl: 'Dirección del enlace',
    removeLink: 'Eliminar enlace',
    tableTools: 'Tabla',
    insertRowAbove: 'Insertar fila arriba',
    insertRowBelow: 'Insertar fila abajo',
    insertColumnBefore: 'Insertar columna a la izquierda',
    insertColumnAfter: 'Insertar columna a la derecha',
    deleteRow: 'Eliminar fila',
    deleteColumn: 'Eliminar columna',
    deleteTable: 'Eliminar tabla',
    alignLeft: 'Alinear a la izquierda',
    alignCenter: 'Centrar',
    alignRight: 'Alinear a la derecha',
    viewMode: 'Vista',
    richText: 'Texto enriquecido',
    markdownSource: 'Markdown'
  },
  site: {
    name: 'Logigator',
    description:
      'Construye circuitos lógicos con compuertas y cables en el navegador, simúlalos en vivo y reutiliza cualquiera como componente. Gratis y open source.'
  },
  header: {
    home: 'Inicio de Logigator',
    docs: 'Documentación',
    examples: 'Ejemplos',
    community: 'Comunidad',
    myProjects: 'Mis Proyectos',
    myComponents: 'Mis Componentes',
    login: 'Iniciar Sesión',
    register: 'Registrarse',
    account: 'Cuenta',
    logout: 'Cerrar Sesión',
    openNavigation: 'Abrir navegación',
    navigation: 'Navegación',
    userMenu: 'Menú de cuenta',
    notSignedIn: 'Sesión no iniciada',
    theme: 'Tema',
    themeLight: 'Claro',
    themeDark: 'Oscuro',
    language: 'Idioma',
    skipToContent: 'Ir al contenido'
  },
  footer: {
    changelog: 'Registro de cambios',
    privacyPolicy: 'Política de Privacidad',
    imprint: 'Aviso Legal',
    contributing: 'Contribuir',
    cookieSettings: 'Ajustes de cookies'
  },
  consent: consentEs,
  documents: {
    stars: 'estrellas',
    enlargePreview: 'Ampliar la vista previa de «{{name}}»'
  },
  share: {
    /** Sent with the link by a share sheet, and the embed's alt text. */
    caption: '«{{name}}» en Logigator',
    label: 'Compartir',
    copyLabel: 'Copiar enlace',
    copied: 'Enlace copiado.',
    copyFailed: 'No se pudo copiar el enlace.',
    embedLabel: 'Insertar',
    embedHide: 'Ocultar inserción',
    embedCopy: 'Copiar código',
    embedCopied: 'Código de inserción copiado.',
    embedCopyFailed: 'No se pudo copiar el código de inserción.',
    embedHint: 'Pégalo en un mensaje de foro, una página wiki o una clase.',
    formatLabel: 'Formato',
    formatMarkdown: 'Markdown',
    formatHtml: 'HTML',
    formatBbcode: 'BBCode'
  },
  visibility: {
    private: {
      label: 'Solo tú',
      hint: 'Solo tú puedes abrirlo, incluso con el enlace.'
    },
    unlisted: {
      label: 'Cualquiera con el enlace',
      hint: 'Quien tenga el enlace puede abrirlo en modo lectura. No aparece en las listas de la comunidad ni en los buscadores.'
    },
    public: {
      label: 'Todo el mundo',
      hint: 'Aparece en la comunidad, está abierto a todos y los buscadores lo indexan.'
    }
  },
  errors: {
    retry: 'Reintentar'
  },
  forms: {
    errors: {
      required: 'Este campo es obligatorio.',
      invalid: 'Este valor no se aceptó.',
      emailInvalid: 'Introduce una dirección de correo válida.',
      usernameTooShort: 'Usa al menos 2 caracteres.',
      usernameTooLong: 'Usa como máximo 32 caracteres.',
      usernamePattern:
        "Solo se permiten letras de la A a la Z (con o sin tilde), dígitos, espacios y «. _ - ' ( )».",
      passwordTooShort: 'Usa al menos 8 caracteres.',
      passwordTooLong: 'Usa como máximo 200 caracteres.',
      passwordComplexity: 'Usa al menos una letra y un dígito.',
      passwordMismatch: 'Las dos contraseñas no coinciden.',
      nameRequired: 'Escribe un nombre.',
      nameTooLong: 'Usa como máximo 20 caracteres.',
      symbolRequired: 'Escribe un símbolo.',
      symbolTooLong: 'Usa como máximo 5 caracteres.',
      descriptionTooLong: 'Usa como máximo 2048 caracteres.',
      bioTooLong: 'Usa como máximo 1024 caracteres.',
      urlInvalid:
        'Introduce un enlace completo que empiece por http:// o https://.',
      urlTooLong: 'Usa como máximo 2048 caracteres.',
      rateLimited:
        'Demasiados intentos. Espera un momento e inténtalo de nuevo.',
      serviceUnavailable:
        'El servicio no está disponible temporalmente. Inténtalo de nuevo en un momento.',
      validationFailed: 'Revisa lo que has introducido e inténtalo de nuevo.',
      challengeFailed:
        'La comprobación de seguridad ha fallado. Inténtalo de nuevo.',
      storageFull:
        'Tu almacenamiento en la nube está lleno. Elimina proyectos o componentes que ya no necesites para hacer sitio.',
      network:
        'Sin conexión con el servidor. Comprueba tu red e inténtalo de nuevo.',
      unknown: 'Algo ha salido mal. Inténtalo de nuevo.'
    },
    /** Asked before leaving a page whose form has edits not yet saved. */
    unsavedChanges: {
      header: '¿Descartar cambios?',
      message:
        'Tienes cambios sin guardar en esta página. Se perderán si la abandonas.',
      accept: 'Descartar',
      reject: 'Seguir editando'
    }
  },
  auth: {
    email: 'Correo electrónico',
    password: 'Contraseña',
    passwordRepeat: 'Repetir contraseña',
    passwordRules: 'Al menos 8 caracteres, con una letra y un dígito.',
    username: 'Nombre de usuario',
    or: 'o',
    continueWithGoogle: 'Continuar con Google',
    googleErrors: {
      failed:
        'El inicio de sesión con Google no ha funcionado. Inténtalo de nuevo.',
      stateInvalid:
        'Ese intento de inicio de sesión ha caducado. Empieza de nuevo.',
      emailTaken:
        'Ya hay una cuenta con esa dirección de correo. Inicia sesión con tu contraseña y luego vincula Google desde tu cuenta.',
      alreadyLinked:
        'Esa cuenta de Google pertenece a otra cuenta de Logigator.',
      accountMismatch:
        'Esa no es la cuenta de Google vinculada a esta cuenta de Logigator.',
      reauthenticationRequired:
        'Tu último inicio de sesión fue hace demasiado tiempo para vincular Google. Vuelve a iniciar sesión primero.'
    }
  },
  pages: {
    login: {
      title: 'Iniciar sesión',
      heading: 'Bienvenido de nuevo',
      submit: 'Iniciar sesión',
      metaDescription:
        'Inicia sesión en Logigator para abrir tus circuitos guardados, tu biblioteca de componentes y los proyectos que has marcado con estrella.',
      forgotPassword: '¿Has olvidado tu contraseña?',
      noAccount: '¿Aún no tienes cuenta?',
      registerLink: 'Registrarse',
      invalidCredentials: 'El correo o la contraseña no son correctos.',
      notVerified: 'Confirma tu dirección de correo antes de iniciar sesión.',
      resend: 'Volver a enviar el correo de confirmación',
      resent: 'Correo de confirmación enviado. Revisa tu bandeja de entrada.'
    },
    register: {
      title: 'Registrarse',
      heading: 'Crea tu cuenta',
      submit: 'Registrarse',
      metaDescription:
        'Crea una cuenta gratuita de Logigator para guardar tus circuitos en la nube, crear una biblioteca de componentes y compartir lo que haces.',
      emailTaken: 'Ya hay una cuenta con esa dirección de correo.',
      mailFailed:
        'Tu cuenta se ha creado, pero no se pudo enviar el correo de confirmación. Inicia sesión para pedirlo de nuevo.',
      privacyNoticeBefore: 'Al registrarte confirmas que has leído nuestra ',
      privacyNoticeLink: 'política de privacidad',
      privacyNoticeAfter: ' y que la aceptas.',
      haveAccount: '¿Ya tienes una cuenta?',
      loginLink: 'Iniciar sesión',
      confirmHeading: 'Confirma tu dirección de correo',
      confirmLead:
        'Hemos enviado un enlace de confirmación a {{email}}. Ábrelo para terminar el registro.',
      toLogin: 'Ir a iniciar sesión'
    },
    resetPassword: {
      title: 'Restablecer contraseña',
      requestHeading: 'Restablece tu contraseña',
      requestLead:
        'Introduce la dirección con la que te registraste y te enviaremos un enlace.',
      requestSubmit: 'Enviar enlace',
      requestSent:
        'Si esa dirección tiene una cuenta, el enlace está en camino. Es válido durante una hora.',
      backToLogin: 'Volver a iniciar sesión',
      applyHeading: 'Elige una contraseña nueva',
      applySubmit: 'Guardar contraseña',
      applied: 'Tu contraseña se ha cambiado. Ya puedes iniciar sesión.',
      tokenInvalid: 'Este enlace ya no es válido. Pide uno nuevo.',
      requestNew: 'Pedir un enlace nuevo'
    },
    verifyEmail: {
      title: 'Confirmación de correo',
      pending: 'Confirmando tu dirección de correo',
      pendingLead: 'Un momento, por favor.',
      success: 'Tu dirección de correo está confirmada',
      successLead: 'Ya puedes iniciar sesión.',
      error: 'Este enlace no ha funcionado',
      errorLead:
        'Los enlaces de confirmación caducan al cabo de una hora. Puedes pedir uno nuevo desde la página de inicio de sesión.',
      toLogin: 'Ir a iniciar sesión'
    },
    home: {
      title: 'Construye y Simula Circuitos Lógicos en Línea',
      hero: {
        headline:
          'Construye, simula y comparte circuitos lógicos de forma gratuita.',
        lede: 'Empieza con una sola puerta y un LED, o llega hasta construir tu propia CPU.',
        cta: 'Empezar a construir',
        ctaSecondary: 'Ver ejemplos',
        boardLink: 'Descubre este circuito'
      },
      features: {
        title: 'Características',
        learnMore: 'Más información',
        learnMoreLabel: 'Más información: {{feature}}',
        stepping: {
          title: 'Sigue cada señal',
          body: 'Los cables con señal se iluminan. Pausa la simulación y avanza tick a tick.'
        },
        inspection: {
          title: 'Mira dentro de tus componentes',
          body: 'Durante la simulación, haz clic en un componente personalizado para ver su circuito interno, o sigue lo que una ROM o una RAM lee y escribe.'
        },
        components: {
          title: 'Crea tus propios componentes',
          body: 'Convierte un circuito en un componente y reutilízalo en otros más grandes. Construye un sumador completo una vez y úsalo ocho veces.'
        },
        io: {
          title: 'Mucho con lo que jugar',
          body: 'Controla tu circuito con interruptores, botones, el teclado o un mando, y míralo funcionar en LEDs, displays de segmentos, una matriz de LEDs y mucho más.'
        },
        share: {
          title: 'Comparte lo que construyes',
          body: 'Envía un enlace o publica en la comunidad. También puedes exportar un proyecto como archivo, o la placa como imagen para presentaciones y hojas de trabajo.'
        },
        browser: {
          title: 'Nada que instalar',
          body: 'Solo necesitas una cuenta para guardar en la nube. El editor funciona en el navegador, también en tabletas y móviles.'
        }
      },
      examples: {
        title: 'Circuitos de Ejemplo',
        description:
          'Aprende a diseñar circuitos simples y más complejos a partir de nuestros ejemplos.',
        more: 'Todos los ejemplos',
        emptyHeading: 'Todavía no hay ejemplos',
        emptyBody: 'Aún no se ha publicado nada para esta instalación.',
        failed: 'No se pudieron cargar los ejemplos'
      },
      video: {
        title: '¿Qué son los circuitos lógicos?',
        description:
          'Si no sabes qué son las compuertas lógicas o los circuitos lógicos, hemos animado una breve explicación para que la veas.',
        play: 'Reproducir el vídeo «{{title}}» en YouTube'
      },
      stats: {
        projects: 'circuitos públicos',
        components: 'componentes públicos',
        examples: 'ejemplos explicados'
      },
      community: {
        projectsTitle: 'Proyectos de la Comunidad',
        projectsDescription:
          'Los circuitos publicados con más estrellas. Abre uno para ver cómo funciona, o haz una copia y continúa a partir de ella.',
        moreProjects: 'Todos los proyectos de la comunidad',
        projectsEmptyHeading: 'Todavía no hay proyectos públicos',
        projectsEmptyBody:
          'Hasta ahora no se ha compartido nada con la comunidad.',
        projectsFailed: 'No se pudieron cargar los proyectos',
        componentsTitle: 'Componentes de la Comunidad',
        componentsDescription:
          'Bloques listos para usar, creados por otras personas. Copia uno a tu biblioteca y colócalo en tus propios circuitos.',
        moreComponents: 'Todos los componentes de la comunidad',
        componentsEmptyHeading: 'Todavía no hay componentes públicos',
        componentsEmptyBody:
          'Hasta ahora no se ha compartido nada con la comunidad.',
        componentsFailed: 'No se pudieron cargar los componentes'
      }
    },
    examples: {
      title: 'Circuitos de Ejemplo',
      lede: 'Aprende a diseñar circuitos simples y más complejos a partir de nuestros ejemplos. Todos se abren en el editor, listos para simular.',
      open: 'Abrir en el editor',
      openNamed: 'Abrir «{{name}}» en el editor',
      emptyHeading: 'Todavía no hay ejemplos',
      emptyBody: 'Aún no se ha publicado nada para esta instalación.',
      failed: 'No se pudieron cargar los ejemplos'
    },
    community: {
      nav: {
        projects: 'Proyectos',
        components: 'Componentes'
      },
      browse: {
        projectsTitle: 'Proyectos de la comunidad',
        projectsLede:
          'Todos los circuitos que la comunidad ha publicado. Abre uno en el editor o guarda una copia y sigue construyendo.',
        componentsTitle: 'Componentes de la comunidad',
        componentsLede:
          'Bloques reutilizables publicados por la comunidad. Coloca uno dentro de tu propio circuito.',
        orderLabel: 'Ordenar por',
        orderTrending: 'Tendencias',
        orderStars: 'Más estrellas',
        orderLatest: 'Más recientes',
        searchLabel: 'Buscar por nombre',
        searchPlaceholder: 'Buscar..',
        count: '{{count}} resultados',
        clearSearch: 'Borrar la búsqueda',
        noMatchHeading: 'No se encontró nada',
        noMatchBody: 'Ningún circuito publicado se llama «{{search}}».',
        emptyHeading: 'Todavía no hay nada',
        emptyBody: 'Hasta ahora no se ha compartido nada con la comunidad.',
        errorHeading: 'No se pudo cargar la lista'
      },
      document: {
        open: 'Abrir en el editor',
        clone: 'Guardar una copia',
        star: 'Dar estrella',
        unstar: 'Con estrella',
        symbol: 'símbolo',
        inputs: 'ent',
        outputs: 'sal',
        components: 'componentes',
        wires: 'cables',
        edited: 'editado',
        about: 'Sobre este circuito',
        noDescription: 'No se proporcionó ninguna descripción.',
        emptyNotice:
          'Este circuito está vacío, así que todavía no aparece en la comunidad. Aparecerá en cuanto tenga un componente o un cable.',
        awaitingCheckNotice:
          'Este circuito se está comprobando antes de aparecer en la comunidad. Suele tardar unos minutos; ya puedes compartir su enlace.',
        forkedFrom: 'Derivado de',
        forkedFromBy: 'de {{author}}',
        errorHeading: 'No se pudo cargar el circuito',
        translate: 'Traducir',
        machineTranslatedFrom: 'Traducción automática del {{language}}',
        machineTranslated: 'Traducción automática',
        showOriginal: 'Ver original',
        report: 'Denunciar',
        hiddenNotice:
          'La moderación ha ocultado este circuito. Solo tú puedes verlo y no aparece en ninguna lista de la comunidad. Motivo: {{reason}}',
        hiddenNoticeAutomatic:
          'Este circuito se ha ocultado automáticamente. Solo tú puedes verlo y no aparece en ninguna lista de la comunidad. Motivo: {{category}}. Una persona revisará esta decisión.'
      },
      report: {
        heading: 'Denunciar este circuito',
        lede: 'Cuéntanos qué tiene de malo este circuito. Una persona lee cada denuncia.',
        reasonLabel: 'Motivo',
        reasons: {
          illegal: 'Contenido ilegal',
          copyright: 'Infracción de derechos de autor',
          personal_data: 'Datos personales',
          harassment: 'Acoso u odio',
          spam: 'Spam',
          other: 'Otro motivo'
        },
        explanationLabel: 'Qué ocurre',
        explanationHint:
          'Explica qué has encontrado y dónde. Si se trata de derechos de autor, indica la obra original.',
        emailLabel: 'Correo electrónico',
        emailHint:
          'Opcional. Solo se usa para responderte sobre esta denuncia.',
        cancel: 'Cancelar',
        submit: 'Enviar denuncia',
        done: 'Gracias. Tu denuncia se ha enviado y será revisada.'
      },
      stargazers: {
        title: 'Estrellas',
        count: '{{count}} estrellas',
        seeAll: 'Ver a todos los que dieron una estrella',
        emptyHeading: 'Todavía no hay estrellas',
        emptyBody: 'Nadie ha dado una estrella a este circuito.',
        errorHeading: 'No se pudieron cargar las estrellas'
      },
      profile: {
        title: 'Miembro',
        about: 'Sobre este miembro',
        tabTitle: '{{username}} – {{section}}',
        metaDescription:
          'Los circuitos y componentes que {{username}} ha publicado en Logigator.',
        sections: 'Las listas de este miembro',
        memberSince: 'Miembro desde',
        projects: 'Proyectos',
        components: 'Componentes',
        stars: 'Estrellas',
        starredProjects: 'Proyectos con estrella',
        starredComponents: 'Componentes con estrella',
        emptyProjects: 'Sin proyectos públicos',
        emptyComponents: 'Sin componentes públicos',
        emptyStarredProjects: 'Sin proyectos con estrella',
        emptyStarredComponents: 'Sin componentes con estrella',
        emptyBody: 'No hay nada que mostrar en esta categoría.',
        errorHeading: 'No se pudo cargar el perfil',
        listErrorHeading: 'No se pudo cargar la lista'
      }
    },
    my: {
      nav: {
        label: 'Mi trabajo',
        projects: 'Proyectos',
        components: 'Componentes'
      },
      projects: {
        title: 'Mis proyectos',
        lede: 'Todos los circuitos que has guardado en la nube. Abre uno para seguir construyendo, o publícalo en la comunidad.',
        create: 'Nuevo proyecto',
        count: '{{count}} proyectos',
        emptyHeading: 'Todavía no hay proyectos',
        emptyBody:
          'Los circuitos que guardes en la nube desde el editor aparecen aquí.'
      },
      components: {
        title: 'Mis componentes',
        lede: 'Los bloques reutilizables de tu biblioteca. Colócalos en cualquier circuito que construyas.',
        create: 'Nuevo componente',
        count: '{{count}} componentes',
        emptyHeading: 'Todavía no hay componentes',
        emptyBody:
          'Crea uno aquí, o hazlo en el editor a partir de un circuito que hayas construido.'
      },
      create: {
        headingProject: 'Nuevo proyecto',
        headingComponent: 'Nuevo componente',
        nameLabel: 'Nombre',
        symbolLabel: 'Símbolo',
        symbolHint: 'Aparece en el componente dondequiera que se coloque.',
        descriptionLabel: 'Descripción',
        submit: 'Crear',
        cancel: 'Cancelar',
        done: '«{{name}}» se ha creado.'
      },
      list: {
        searchLabel: 'Buscar por nombre',
        searchPlaceholder: 'Buscar..',
        clearSearch: 'Borrar la búsqueda',
        noMatchHeading: 'No se encontró nada',
        noMatchBody: 'Nada tuyo se llama «{{search}}».',
        errorHeading: 'No se pudo cargar la lista',
        openInEditor: 'Abrir «{{name}}» en el editor',
        actionsFor: 'Acciones para «{{name}}»',
        edit: 'Nombre y descripción',
        share: 'Compartir…',
        communityPage: 'Página de la comunidad',
        emptyNotListed: 'No listado',
        emptyNotListedHint:
          'Este circuito está vacío, así que todavía no aparece en la comunidad.',
        awaitingCheck: 'En comprobación',
        awaitingCheckHint:
          'Este circuito se está comprobando antes de aparecer en la comunidad. Suele tardar unos minutos.',
        hidden: 'Oculto',
        hiddenHint: 'Ocultado por la moderación: {{reason}}',
        hiddenHintAutomatic:
          'Ocultado automáticamente: {{category}}. Una persona lo revisará.',
        delete: 'Eliminar'
      },
      edit: {
        heading: 'Nombre y descripción',
        nameLabel: 'Nombre',
        descriptionLabel: 'Descripción',
        descriptionHint:
          'Se muestra en la página de la comunidad, si el circuito está publicado.',
        save: 'Guardar',
        cancel: 'Cancelar'
      },
      share: {
        heading: 'Compartir',
        intro: 'Elige quién puede abrir «{{name}}».',
        visibilityLabel: 'Quién puede abrirlo',
        linkLabel: 'Enlace para compartir',
        noLink:
          'Mientras el circuito sea privado, solo tú puedes abrirlo. El enlace no cambia: elige «Cualquiera con el enlace» para volver a repartirlo o para regenerarlo.',
        viewPublicPage: 'Ver la página de la comunidad',
        regenerateWarning:
          'El enlace anterior deja de funcionar de inmediato, para todos los que lo tengan. El circuito en sí no cambia.',
        regenerate: 'Emitir un enlace nuevo',
        linkPublished:
          'El enlace no se ha sustituido: el circuito está publicado y su enlace es la dirección de su página.',
        close: 'Cerrar'
      },
      delete: {
        heading: '¿Eliminar para siempre?',
        messageProject:
          '«{{name}}» y su circuito se eliminan. Esto no se puede deshacer.',
        messageComponent:
          '«{{name}}» se elimina. Los circuitos que ya lo usan siguen funcionando con la copia guardada dentro.',
        confirm: 'Eliminar',
        cancel: 'Cancelar',
        done: '«{{name}}» se eliminó.',
        failed: 'No se pudo eliminar «{{name}}».'
      },
      account: {
        title: 'Cuenta',
        lede: 'Tu nombre e imagen, la dirección con la que inicias sesión, y cómo inicias sesión.',
        memberSince: 'Miembro desde el {{date}}',
        currentPassword: 'Contraseña actual',
        passwordIncorrect: 'Esa contraseña no es correcta.',
        profile: {
          heading: 'Perfil',
          description:
            'El nombre, la imagen y el perfil que se muestran junto a todo lo que publicas.',
          changePicture: 'Cambiar imagen',
          removePicture: 'Quitar',
          pictureHint:
            'PNG, JPEG, WebP o GIF. Se recorta en cuadrado y se vuelve a codificar.',
          bioLabel: 'Sobre mí',
          bioHint: 'Se muestra en tu perfil público. Se admite Markdown.',
          websiteLabel: 'Sitio web',
          linkLabel: 'Enlace {{n}}',
          save: 'Guardar',
          viewProfile: 'Ver el perfil público',
          saved: 'Tu perfil se guardó.',
          stale:
            'Tu perfil se cambió en otra pestaña o ventana, así que estos cambios no se guardaron. Al cargar el perfil guardado se reemplaza lo que escribiste aquí.',
          loadSaved: 'Cargar el perfil guardado',
          avatarRejected:
            'No se pudo usar esa imagen. Prueba con un PNG, JPEG, WebP o GIF más pequeño.'
        },
        email: {
          heading: 'Dirección de correo',
          description:
            'La dirección con la que inicias sesión, y adonde se envían las confirmaciones.',
          current: 'Actualmente:',
          unverified: 'sin confirmar',
          newLabel: 'Nueva dirección de correo',
          passwordHint: 'Tu contraseña confirma que eres tú quien lo pide.',
          submit: 'Enviar confirmación',
          pending:
            'Un enlace de confirmación va camino a {{email}}. Tu dirección cambia en cuanto lo abras.',
          taken: 'Esa dirección de correo ya tiene una cuenta.',
          unchanged: 'Esa ya es tu dirección.',
          mailFailed:
            'No se pudo enviar el correo de confirmación. No ha cambiado nada; inténtalo de nuevo.',
          reauthenticate:
            'Vuelve a iniciar sesión con Google para cambiar tu dirección. Después vuelves aquí para terminar.'
        },
        password: {
          heading: 'Contraseña',
          description: 'Cambiarla cierra tu sesión en todos los demás sitios.',
          setHeading: 'Establecer una contraseña',
          setDescription:
            'Te registraste con Google y todavía no tienes contraseña. Establecer una te da una segunda forma de entrar.',
          newLabel: 'Nueva contraseña',
          submit: 'Cambiar contraseña',
          setSubmit: 'Establecer contraseña',
          saved: 'Tu contraseña se cambió.',
          sessionsNotice: 'Tus otras sesiones se cierran. Esta se mantiene.',
          reauthenticate:
            'Vuelve a iniciar sesión con Google para establecer una contraseña. Después vuelves aquí para terminar.'
        },
        google: {
          heading: 'Google',
          description:
            'Iniciar sesión con tu cuenta de Google, además de con la contraseña.',
          linked: 'Tu cuenta de Google está vinculada.',
          link: 'Vincular cuenta de Google',
          unlink: 'Desvincular',
          unlinkConfirm:
            'Iniciar sesión con Google dejará de funcionar. Puedes volver a vincularla cuando quieras.',
          needsPassword:
            'Establece antes una contraseña: Google es ahora mismo la única forma de entrar en esta cuenta.',
          reauthenticate:
            'Tu último inicio de sesión fue hace un rato. Escribe tu contraseña para seguir vinculando Google.'
        },
        delete: {
          heading: 'Eliminar cuenta',
          description:
            'Tu cuenta y todos los proyectos, componentes y favoritos que contiene se eliminan. Esto no se puede deshacer.',
          submit: 'Eliminar mi cuenta',
          confirm:
            'Todo lo que has hecho en Logigator se elimina, para siempre.',
          done: 'Tu cuenta se eliminó.',
          reauthenticate:
            'Vuelve a iniciar sesión con Google para eliminar tu cuenta. Después vuelves aquí para terminar.'
        }
      }
    },
    docs: {
      title: 'Documentación',
      lede: 'Cada parte del editor de Logigator, explicada: el tablero y sus herramientas, la construcción de circuitos, cada componente, la simulación y cómo guardar tu trabajo.',
      search: {
        label: 'Buscar en la documentación',
        placeholder: 'Buscar..',
        empty: 'Nada coincide con «{{query}}».'
      },
      navLabel: 'Páginas de documentación',
      allTopics: 'Todos los temas',
      sections: {
        basics: 'Conceptos básicos',
        building: 'Construir circuitos',
        components: 'Componentes',
        simulation: 'Simulación',
        projects: 'Proyectos y nube'
      },
      pages: {
        gettingStarted: 'Primeros pasos',
        boardAndTools: 'Tablero y herramientas',
        phonesAndTablets: 'Móviles y tabletas',
        shortcuts: 'Atajos de teclado',
        settings: 'Ajustes',
        wiresAndConnections: 'Cables y conexiones',
        customComponents: 'Componentes personalizados',
        componentsAndOptions: 'Componentes y opciones',
        logicGates: 'Puertas lógicas',
        addersAndSelectors: 'Sumadores y selectores',
        memory: 'Memoria',
        clockAndTiming: 'Temporización',
        inputs: 'Entradas',
        outputs: 'Salidas',
        simulation: 'Simulación',
        inspection: 'Inspección y monitores',
        savingAndFiles: 'Guardar y archivos',
        cloud: 'Nube y compartir'
      }
    },
    changelog: {
      title: 'Registro de cambios',
      lede: 'Cada versión de Logigator, la más reciente primero: qué se añadió, qué cambió y qué se corrigió.',
      feed: 'Suscribirse mediante Atom'
    },
    imprint: {
      title: 'Aviso Legal',
      lede: 'Quién gestiona Logigator y cómo contactar con nosotros.'
    },
    privacyPolicy: {
      title: 'Política de Privacidad',
      lede: 'Qué datos procesa Logigator, por qué los procesa y qué derechos tienes sobre ellos.'
    },
    notFound: {
      title: 'Página no encontrada',
      text: 'No se pudo encontrar la página solicitada.',
      back: 'Volver a inicio'
    },
    moderation: {
      title: 'Moderación',
      loading: 'Cargando la denuncia',
      loadingLead: 'Un momento, por favor.',
      loadError: 'No se pudo cargar la denuncia',
      goneHeading: 'Esta denuncia está resuelta o no existe',
      forbiddenHeading: 'Esta cuenta no puede moderar',
      forbiddenLead:
        'Solo las cuentas configuradas como moderadoras revisan denuncias.',
      hiddenAutomatically: 'Ocultado automáticamente',
      byReader: 'Denunciado por un lector',
      byTextCheck: 'Marcado por la revisión de texto',
      kind: {
        project: 'Proyecto',
        component: 'Componente'
      },
      hiddenByModerator: 'Ocultado por la moderación',
      description: 'Descripción',
      noDescription: 'Sin descripción.',
      openDocument: 'Abrir documento',
      openHiddenHint: 'Un documento oculto solo se abre para su propietario.',
      documentDeleted: 'El documento se eliminó después de la denuncia.',
      explanationReader: 'Lo que escribió el lector',
      explanationMachine: 'Nota de la revisión de texto',
      contact: 'Dirección de respuesta:',
      actionHeading: 'Decisión',
      actions: {
        hide: 'Ocultar documento',
        keepHidden: 'Mantener oculto',
        unhide: 'Volver a mostrar',
        dismiss: 'Descartar denuncia'
      },
      reasonLabel: 'Motivo para el propietario',
      reasonHint:
        'El propietario lo ve en el correo y en la página del documento. Escríbelo en {{language}}.',
      noteLabel: 'Nota',
      noteHint: 'Solo se guarda con la denuncia. El propietario no la ve.',
      dismissNoteDefault: 'No se ha encontrado ninguna infracción.',
      unhideHint:
        'El documento vuelve a mostrarse según su visibilidad, y su propietario recibe un correo.',
      conflict:
        'La denuncia ha cambiado desde que se cargó esta página. Se muestra tal como está ahora; revísala y vuelve a decidir.',
      done: {
        hide: 'El documento está oculto.',
        keptHidden: 'El documento sigue oculto.',
        unhide: 'El documento ya no está oculto.',
        dismiss: 'La denuncia está descartada.'
      },
      cancel: 'Cancelar',
      ownerMailed: 'Su propietario ha recibido un correo.',
      ownerNotMailed: 'Su propietario no ha recibido ningún correo.'
    }
  }
};

export default es;
