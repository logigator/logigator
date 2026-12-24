import type { WorkMode } from '../app/work-mode/work-mode.enum';
import type { ShortcutActionEnum } from '../app/shortcuts/shortcut-action.enum';
import type { ComponentCategory } from '@logigator/core';
import type { TranslationSchema } from '../app/translation/translation-schema.model';
import { consentEs } from '@logigator/core/consent-text/es';

const es: TranslationSchema = {
  common: {
    showMore: 'Mostrar más',
    showLess: 'Mostrar menos',
    save: 'Guardar',
    cancel: 'Cancelar',
    untitled: 'Sin título',
    close: 'Cerrar',
    back: 'Atrás',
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
    markdownSource: 'Markdown',
    moved: 'Movido a la posición {{position}} de {{total}}'
  },
  user: {
    loadFailed: 'No se pudo cargar tu cuenta. Inicia sesión de nuevo.'
  },
  userSettings: {
    notSignedIn: 'Sesión no iniciada',
    offline: 'Sin conexión',
    theme: 'Tema',
    language: 'Idioma',
    myProjects: 'Mis proyectos',
    myComponents: 'Mis componentes',
    account: 'Cuenta',
    logOut: 'Cerrar sesión',
    logIn: 'Iniciar sesión',
    signUp: 'Registrarse'
  },
  theming: {
    light: 'Claro',
    dark: 'Oscuro'
  },
  consent: consentEs,
  hexEditor: {
    wordView: 'Palabras',
    byteView: 'Bytes',
    hex: 'Hex',
    decimal: 'Decimal',
    octal: 'Octal',
    binary: 'Binario',
    address: 'Dir',
    goto: 'Ir a la dirección',
    gotoPlaceholder: 'Dirección…',
    activeAddress: 'Dirección',
    value: 'Valor',
    noActiveCell: 'Ninguna celda seleccionada',
    notLoaded: 'Sin cargar',
    clear: 'Vaciar',
    copy: 'Copiar',
    follow: 'Seguir',
    clearConfirm: '¿Vaciar todo el contenido de la memoria?',
    copyFailed: 'No se pudo copiar al portapapeles.',
    viewLabel: 'Agrupación de celdas',
    radixLabel: 'Base numérica'
  },
  settings: {
    title: 'Ajustes del editor',
    options: {
      fpsCounter: 'Contador de FPS',
      showGrid: 'Mostrar cuadrícula',
      autoStartSimulation: 'Iniciar la simulación automáticamente',
      dragSelectionInPanMode: 'Arrastrar la selección en modo Desplazar',
      highlightConflicts: 'Resaltar conflictos',
      onboardingTips: 'Mostrar consejos de introducción'
    },
    descriptions: {
      fpsCounter:
        'Muestra los fotogramas por segundo en la esquina del tablero.',
      showGrid:
        'Dibuja la cuadrícula de puntos. Los componentes se ajustan a ella en cualquier caso.',
      autoStartSimulation:
        'Pone en marcha el circuito en cuanto entras en la simulación. Desactivado, espera en pausa en el tick 0.',
      dragSelectionInPanMode:
        'Un arrastre con Desplazar que empieza dentro de la selección mueve la selección. Desactivado, todo arrastre desplaza la vista.',
      highlightConflicts:
        'Durante la simulación, dibuja un cable en naranja cuando las salidas que lo controlan dan valores distintos, o cuando un biestable SR recibió un flanco de reloj con S y R a 1.',
      onboardingTips:
        'Muestra un consejo la primera vez que te encuentras con algo nuevo en el editor.'
    }
  },
  minimap: {
    expand: 'Mostrar minimapa',
    collapse: 'Ocultar minimapa'
  },
  components: {
    category: {
      hidden: 'Ocultos',
      logicGates: 'Puertas lógicas',
      addersAndSelectors: 'Sumadores y selectores',
      memory: 'Memoria',
      timing: 'Temporización',
      inputs: 'Entradas',
      outputs: 'Salidas',
      port: 'Puertos',
      user: 'Componentes del usuario'
    } satisfies Record<ComponentCategory, string>,
    def: {
      NOT: {
        name: 'Puerta NO',
        description:
          'Una puerta NO es una puerta lógica digital que implementa la **negación** lógica. Una entrada ALTA (1) da una salida BAJA (0), y una entrada BAJA (0) una salida ALTA (1).'
      },
      AND: {
        name: 'Puerta Y',
        description:
          'Una puerta Y es una puerta lógica digital que implementa la **conjunción** lógica. La salida es ALTA (1) solo si todas las entradas de la puerta Y son ALTAS (1). Si alguna entrada es BAJA (0), la salida es BAJA.'
      },
      OR: {
        name: 'Puerta O',
        description:
          'Una puerta O es una puerta lógica digital que implementa la **disyunción** lógica. La salida es ALTA (1) si al menos una entrada de la puerta O es ALTA (1). La salida solo es BAJA (0) si todas las entradas son BAJAS (0).'
      },
      XOR: {
        name: 'Puerta XOR',
        description:
          'Una puerta XOR es una puerta lógica digital que implementa la **disyunción exclusiva**. La salida es ALTA (1) si un número impar de entradas de la puerta XOR son ALTAS (1).'
      },
      DELAY: {
        name: 'Retardo',
        description:
          'Un búfer que deja pasar su entrada sin cambios, añadiendo a la señal un tick de simulación de retardo.'
      },
      CLOCK: {
        name: 'Reloj',
        description:
          'Conmuta su salida una y otra vez: en BAJO durante el retardo configurado y luego en ALTO. Como onda cuadrada se queda en ALTO tanto tiempo como estuvo en BAJO; como pulso, un tick. Poner la entrada `STP` en ALTO detiene el reloj y mantiene su salida en BAJO, y empieza un ciclo nuevo en cuanto `STP` vuelve a BAJO.',
        options: {
          mode: 'Forma de onda',
          speed: 'Retardo'
        },
        modes: {
          square: 'Cuadrada',
          pulse: 'Pulso'
        }
      },
      TUNNEL: {
        name: 'Túnel',
        description:
          'Funciona como un cable, pero sin cables: todos los túneles con la **misma etiqueta** están conectados eléctricamente.'
      },
      HALF_ADDER: {
        name: 'Semisumador',
        description:
          'Suma dos números de 1 bit. `S` lleva el bit de suma y `C` el bit de acarreo.'
      },
      FULL_ADDER: {
        name: 'Sumador completo',
        description:
          'Suma tres números de 1 bit (dos sumandos y un acarreo de entrada). `S` lleva el bit de suma y `C` el bit de acarreo.'
      },
      ROM: {
        name: 'ROM',
        description:
          'Memoria de solo lectura. Las salidas llevan la palabra almacenada en la dirección presente en las entradas `A`. Su contenido se fija con **Editar contenido** y no cambia mientras la simulación está en marcha.',
        options: {
          wordSize: 'Tamaño de palabra',
          addressSize: 'Tamaño de dirección',
          data: 'Editar contenido',
          dataEditorTitle: 'Editar contenido de la ROM'
        }
      },
      D_FF: {
        name: 'Biestable D',
        description:
          'Almacena un bit de estado. El estado en `D` se guarda en el flanco ascendente de `CLK`; `Q` lleva el estado y `!Q` su inverso.'
      },
      JK_FF: {
        name: 'Biestable JK',
        description:
          'Almacena un bit de estado. En el flanco ascendente de `CLK`:\n\n- una `J` ALTA activa el estado\n- una `K` ALTA lo reinicia\n- ambas ALTAS lo conmutan\n\n`Q` lleva el estado y `!Q` su inverso.'
      },
      SR_FF: {
        name: 'Biestable SR',
        description:
          'Almacena un bit de estado. En el flanco ascendente de `CLK`:\n\n- una `S` ALTA activa el estado\n- una `R` ALTA lo reinicia\n\n`Q` lleva el estado y `!Q` su inverso.'
      },
      RNG: {
        name: 'Generador de números aleatorios',
        description:
          'Genera datos aleatorios en sus salidas en cada flanco ascendente de `CLK`.'
      },
      RAM: {
        name: 'RAM',
        description:
          'Memoria de acceso aleatorio. Las salidas muestran la palabra almacenada en la dirección presente en las entradas de dirección. En el flanco ascendente de `CLK`, mientras `WE` está en ALTO, almacena en esa dirección la palabra de las entradas de datos. Con lectura por reloj, las salidas solo cambian en el flanco ascendente de `CLK`, que lee la palabra direccionada o muestra la que acaba de almacenar.',
        options: {
          wordSize: 'Tamaño de palabra',
          addressSize: 'Tamaño de dirección',
          read: 'Lectura'
        },
        reads: {
          async: 'Inmediata',
          clocked: 'Por reloj'
        }
      },
      DECODER: {
        name: 'Decodificador',
        description:
          'Decodificador binario de 1 entre n. Activa exactamente la salida cuyo índice coincide con el valor binario presente en las entradas.'
      },
      ENCODER: {
        name: 'Codificador',
        description:
          'Codificador binario de 2ⁿ a n. Emite el índice binario de la entrada activa de mayor peso. `V` está en HIGH mientras alguna entrada esté activa, de modo que la entrada 0 se distingue de ninguna entrada.',
        options: {
          validOutput: 'Salida de validez'
        }
      },
      MUX: {
        name: 'Multiplexor',
        description:
          'Encamina hacia la única salida la entrada de datos direccionada por las líneas de selección.',
        options: {
          selectLines: 'Líneas de selección'
        }
      },
      DEMUX: {
        name: 'Demultiplexor',
        description:
          'Encamina la entrada de datos `I` hacia la salida direccionada por las líneas de selección.',
        options: {
          selectLines: 'Líneas de selección',
          pinOrder: 'Orden de los pines'
        }
      },
      TEXT: {
        name: 'Texto',
        description:
          'Una anotación de texto colocada en el lienzo. El punto marca el punto de anclaje de la etiqueta.',
        options: {
          text: 'Editar texto',
          placeholder: 'Escribe el texto…',
          fontSize: 'Tamaño de fuente'
        }
      },
      INPUT: {
        name: 'Entrada',
        description:
          'Un conector de entrada. Define uno de los puertos de entrada de un componente personalizado; su etiqueta nombra el puerto y su orden determina la posición del puerto.'
      },
      OUTPUT: {
        name: 'Salida',
        description:
          'Un conector de salida. Define uno de los puertos de salida de un componente personalizado; su etiqueta nombra el puerto y su orden determina la posición del puerto.'
      },
      BUTTON: {
        name: 'Botón',
        description:
          'Un pulsador. Mientras la simulación está en marcha, su salida está encendida mientras se mantenga pulsado.'
      },
      GAMEPAD: {
        name: 'Mando',
        description:
          'Un mando de juego con una salida por botón, encendida mientras el botón se mantenga pulsado. Mientras la simulación está en marcha, al hacer clic se abre un mando en pantalla que se maneja con el teclado, el ratón o un mando físico.',
        options: {
          face: 'Botones de acción',
          shoulders: 'Botones laterales',
          menu: 'Botones de menú',
          names: 'Nombres de botones'
        },
        controls: {
          up: 'Arriba',
          down: 'Abajo',
          left: 'Izquierda',
          right: 'Derecha',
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
          control: '{{control}}, tecla {{key}}',
          namedControl: '{{name}}, {{control}}, tecla {{key}}',
          unboundControl: '{{control}}, sin tecla',
          namedUnboundControl: '{{name}}, {{control}}, sin tecla',
          nameFor: 'Nombre de {{control}}',
          pressKey: 'Pulsa una tecla…'
        },
        window: {
          keyboardActive: 'Teclado activo',
          keyboardInactive: 'Haz clic aquí para usar el teclado',
          assignKeys: 'Asignar teclas',
          controller: 'Mando',
          controllerNone: 'Ninguno',
          controllerHint: 'Pulsa un botón del mando para conectarlo',
          controllerUnsupported: 'La disposición de este mando no es compatible'
        },
        assign: {
          hint: 'Haz clic en un control y pulsa una tecla',
          reset: 'Restablecer valores predeterminados',
          done: 'Listo',
          prompt: 'Pulsa una tecla para {{control}}',
          assigned: '{{control}}: {{key}}',
          swapped: '{{control}}: {{key}} (intercambiada con {{other}})',
          cleared: '{{control}}: sin tecla',
          resetDone: 'Teclas restablecidas a los valores predeterminados'
        },
        names: {
          hint: 'Los nombres aparecen junto a los botones y en los puertos. Un campo vacío mantiene el nombre predeterminado.',
          outsideFont:
            'Algunos de estos caracteres no se pueden dibujar en la placa, así que las etiquetas de los puertos los omiten.'
        }
      },
      KEYBOARD: {
        name: 'Teclado',
        description:
          'Un teclado.\n\n- `D0`–`D7` llevan el código Latin-1 de la última tecla pulsada\n- `STB` emite un pulso cada vez que se pulsa una tecla\n- `KD` está encendido mientras se mantiene pulsada una tecla\n\nMientras la simulación está en marcha, al hacer clic se abre una ventana que recibe lo que escribes.',
        window: {
          field: 'Escribir en el circuito',
          onD: 'En D',
          typing: 'Escribiendo en el circuito · Mayús+Tab para salir',
          clickToType: 'Haz clic aquí para escribir',
          tapToType: 'Toca aquí para escribir',
          skippedOne: '{{char}} no es Latin-1 y se ha omitido',
          skippedMany: '{{count}} caracteres no eran Latin-1 y se han omitido',
          truncated: 'Solo se han enviado los primeros {{limit}} caracteres',
          refused:
            'No se ha enviado nada: espera a que se envíen los caracteres pendientes',
          sending: 'Enviando {{count}}…',
          cancelSending: 'Detener el envío',
          typeText: 'Escribir texto…'
        },
        typeText: {
          header: 'Escribir texto',
          label: 'Texto que enviará el teclado',
          skippedOne: '{{char}} no es Latin-1 y se omitirá',
          skippedMany: '{{count}} caracteres no son Latin-1 y se omitirán',
          doesNotFit:
            'Espera a que se envíen los caracteres pendientes: este texto aún no cabe detrás de ellos',
          send: 'Enviar',
          cancel: 'Cancelar'
        }
      },
      TERMINAL: {
        name: 'Terminal',
        description:
          'Una pantalla de texto. En el flanco ascendente de `CLK`, muestra el carácter cuyo código está en `D0`–`D7`. Códigos como el salto de línea y el retroceso mueven el cursor en su lugar.\n\nMientras la simulación está en marcha, al hacer clic en él se abre una ventana con todo lo que ha mostrado.',
        options: {
          columns: 'Columnas',
          rows: 'Filas',
          textSize: 'Tamaño de texto'
        },
        textSizes: {
          small: 'Pequeño',
          large: 'Grande'
        },
        window: {
          copyAll: 'Copiar todo',
          copied: 'Texto del terminal copiado al portapapeles.',
          copyFailed: 'No se pudo copiar el texto del terminal.',
          lostOne: '1 carácter perdido',
          lostMany: '{{count}} caracteres perdidos'
        }
      },
      PULSE_BUTTON: {
        name: 'Botón de pulso',
        description:
          'Un botón de pulso. Mientras la simulación está en marcha, al hacer clic emite un único pulso de un tick en su salida.'
      },
      SWITCH: {
        name: 'Interruptor',
        description:
          'Un interruptor con enclavamiento. Mientras la simulación está en marcha, al hacer clic alterna su salida entre encendido y apagado.'
      },
      LED: {
        name: 'LED',
        description:
          'Se enciende mientras el cable conectado a su entrada está alimentado.'
      },
      SEGMENT_DISPLAY: {
        name: 'Display de segmentos',
        description:
          'Muestra el valor binario presente en sus entradas (la entrada 0 es el bit menos significativo) como un número en la base configurada.',
        options: {
          base: 'Base'
        }
      },
      LED_MATRIX: {
        name: 'Matriz de LEDs',
        description:
          'Una cuadrícula cuadrada de LEDs que muestra una imagen. En el flanco ascendente de `CLK`, las entradas de datos se enclavan en la fila direccionada por las entradas de dirección.',
        options: {
          size: 'Ancho/Alto'
        }
      }
    },
    options: {
      direction: 'Dirección',
      inputs: 'Entradas',
      outputs: 'Salidas',
      label: 'Etiqueta',
      index: 'Índice',
      nameMap: {
        summary: '{{count}} con nombre'
      },
      memory: {
        summary: '{{count}} de {{total}} palabras ocupadas',
        empty: 'Vacía'
      }
    }
  },
  sideBar: {
    title: 'Componentes',
    search: 'Buscar…',
    outdatedInstances:
      '{{count}} instancia(s) colocada(s) de este componente están desactualizadas'
  },
  board: {
    panel: 'Placa de circuito'
  },
  tabBar: {
    mainProject: 'Proyecto principal',
    close: 'Cerrar',
    landmark: 'Proyectos abiertos'
  },
  portsPanel: {
    title: 'Puertos',
    badge: 'componente',
    inputs: 'Entradas',
    outputs: 'Salidas',
    noInputs: 'Sin conectores de entrada',
    noOutputs: 'Sin conectores de salida',
    inputName: 'Entrada {{index}}',
    outputName: 'Salida {{index}}',
    nameLabel: 'Nombre de {{name}}, puerto {{position}}'
  },
  statusBar: {
    modes: {
      pan: 'Desplazar: arrastra para mover el tablero · desplaza o pellizca para hacer zoom',
      wireTool:
        'Herramienta de cable: arrastra para dibujar · toca un puerto para negarlo · toca un cruce para conectar/desconectar · toca para seleccionar · {{additiveKey}} para añadir o quitar',
      sel: 'Seleccionar: arrastra un recuadro para seleccionar · arrastra la selección para moverla · mantén {{scissorKey}} para cortar cables',
      selExact:
        'Cortar cables: arrastra un recuadro para seleccionar · los cables se cortan en su borde',
      erase:
        'Borrador: haz clic o arrastra sobre los elementos para eliminarlos',
      placeComp:
        'Colocando {{componentName}}: arrastra para posicionar · Esc para cancelar',
      simulation:
        'Simulando: haz clic en interruptores, pulsa botones · arrastra para desplazar'
    } satisfies Record<WorkMode, string>,
    saved: 'Guardado',
    unsaved: 'Cambios sin guardar',
    selected: 'Seleccionado'
  },
  titleBar: {
    menuBar: {
      file: {
        label: 'Archivo',
        items: {
          newProject: {
            label: 'Nuevo proyecto'
          },
          newComponent: {
            label: 'Nuevo componente'
          },
          open: {
            label: 'Abrir'
          },
          restoreUnsaved: {
            label: 'Restaurar circuitos sin guardar'
          },
          save: {
            label: 'Guardar'
          },
          uploadCloud: {
            label: 'Subir a la nube'
          },
          share: {
            label: 'Compartir'
          },
          cloneShare: {
            label: 'Clonar a mis proyectos'
          },
          cloneShareComponent: {
            label: 'Clonar a mis componentes'
          },
          exportFile: {
            label: 'Exportar a archivo'
          },
          generateImage: {
            label: 'Generar imagen'
          },
          installApp: {
            label: 'Instalar aplicación'
          }
        }
      },
      edit: {
        label: 'Editar',
        items: {
          undo: {
            label: 'Deshacer'
          },
          redo: {
            label: 'Rehacer'
          },
          cut: {
            label: 'Cortar'
          },
          copy: {
            label: 'Copiar'
          },
          paste: {
            label: 'Pegar'
          },
          delete: {
            label: 'Eliminar'
          },
          repairWires: {
            label: 'Reparar cables'
          }
        }
      },
      view: {
        label: 'Vista',
        items: {
          zoomIn: {
            label: 'Acercar'
          },
          zoomOut: {
            label: 'Alejar'
          },
          zoom100: {
            label: 'Zoom 100%'
          }
        }
      },
      help: {
        label: 'Ayuda',
        items: {
          documentation: {
            label: 'Documentación'
          },
          changelog: {
            label: 'Novedades'
          },
          cookieSettings: {
            label: 'Ajustes de cookies'
          },
          about: {
            label: 'Acerca de'
          }
        }
      }
    },
    rename: {
      label: 'Renombrar proyecto',
      cancel: 'Cancelar',
      error: 'No se pudo renombrar el proyecto.'
    },
    fork: {
      label: 'Bifurcar',
      title: 'Bifurcado desde {{lineage}}',
      lineageEntry: '{{name}} de {{author}}'
    }
  },
  discardChanges: {
    header: '¿Descartar cambios?',
    message:
      'El proyecto actual tiene cambios sin guardar que se perderán. ¿Continuar de todos modos?',
    accept: 'Descartar',
    reject: 'Cancelar'
  },
  changelogDialog: {
    header: 'Novedades',
    loading: 'Cargando el registro de cambios…',
    loadError: 'No se pudo cargar el registro de cambios.',
    close: 'Cerrar'
  },
  documentation: {
    header: 'Documentación',
    loading: 'Cargando la página…',
    loadError: 'No se pudo cargar esta página.',
    back: 'Todos los temas',
    learnMore: 'Más información',
    help: 'Ayuda',
    search: {
      label: 'Buscar en la documentación',
      placeholder: 'Buscar…',
      loading: 'Cargando la documentación…',
      empty: 'Nada coincide con «{{query}}».'
    },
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
  aboutDialog: {
    header: 'Acerca de Logigator',
    tagline:
      'Un editor y simulador de circuitos lógicos, gratuito y open source.',
    version: 'Versión',
    commit: 'Commit',
    buildDate: 'Fecha de compilación',
    license: 'Licencia',
    licenseName: 'GNU AGPL v3',
    copyright: '© 2019–{{year}} Logigator',
    repository: 'Repositorio',
    privacyPolicy: 'Política de privacidad',
    imprint: 'Aviso legal',
    close: 'Cerrar'
  },
  openProjectDialog: {
    title: 'Abrir proyecto',
    localProjects: 'Proyectos locales',
    cloudProjects: 'Proyectos en la nube',
    fromFile: 'Desde archivo',
    notLoggedIn: 'Inicia sesión para ver tus proyectos en la nube',
    close: 'Cerrar',
    loading: 'Cargando…',
    uploadPrompt: 'Abre un archivo de circuito guardado en tu dispositivo.',
    chooseFile: 'Elegir archivo',
    deleteProject: 'Eliminar proyecto',
    renameProject: 'Renombrar proyecto',
    uploadProject: 'Subir a la nube',
    shareProject: 'Compartir',
    cancelRename: 'Cancelar',
    deleteConfirmMessage:
      '¿Seguro que quieres eliminar «{{name}}»? Esto no se puede deshacer.',
    deleteAccept: 'Eliminar',
    deleteReject: 'Cancelar',
    searchPlaceholder: 'Buscar proyectos…',
    searchButton: 'Buscar',
    noSearchResults: 'No se encontraron proyectos',
    lastEdited: 'Última edición',
    errors: {
      listLocal: 'No se pudieron cargar tus proyectos locales.',
      openLocal: 'No se pudo abrir el proyecto local.',
      deleteLocal: 'No se pudo eliminar el proyecto local.',
      renameLocal: 'No se pudo renombrar el proyecto local.',
      listCloud: 'No se pudieron cargar tus proyectos en la nube.',
      openCloud: 'No se pudo abrir el proyecto de la nube.',
      deleteCloud: 'No se pudo eliminar el proyecto de la nube.',
      renameCloud: 'No se pudo renombrar el proyecto de la nube.',
      importFailed: 'No se pudo importar el archivo.',
      importForeign:
        'Esto no es un archivo de Logigator. Los archivos exportados desde el editor terminan en .lgix o .json.',
      importDamaged: 'El archivo está dañado y no se puede abrir.',
      importNewer:
        'Este archivo se creó con una versión más reciente de Logigator. Recarga la página para obtener la última versión e inténtalo de nuevo.',
      readFailed: 'No se pudo leer el archivo seleccionado.'
    }
  },
  saveProjectDialog: {
    name: 'Nombre',
    destination: 'Destino',
    destinationCloud: 'Nube',
    destinationLocal: 'Local',
    notLoggedIn:
      'Debes haber iniciado sesión para guardar proyectos en la nube.',
    visibilityLabel: 'Quién puede abrirlo',
    localWarning:
      'Un proyecto local solo existe en este navegador. Si borras los datos del sitio en el navegador, se elimina.'
  },
  newComponentDialog: {
    name: 'Nombre',
    symbol: 'Símbolo',
    description: 'Descripción',
    store: 'Almacenar',
    storeCloud: 'Nube',
    storeLocal: 'Local',
    notLoggedIn:
      'Debes haber iniciado sesión para guardar componentes en la nube.',
    visibilityLabel: 'Quién puede abrirlo',
    localWarning:
      'Un componente local solo existe en este navegador. Si borras los datos del sitio en el navegador, se elimina.',
    create: 'Crear'
  },
  uploadComponent: {
    button: 'Subir a la nube',
    signInTooltip: 'Inicia sesión para subir a la nube'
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
  shareDialog: {
    /** Sent with the link by a share sheet, and the embed's alt text. */
    caption: '«{{name}}» en Logigator',
    header: 'Compartir proyecto',
    headerComponent: 'Compartir componente',
    intro: 'Elige quién puede abrir «{{name}}».',
    visibilityLabel: 'Quién puede abrirlo',
    linkLabel: 'Enlace para compartir',
    noLink:
      'Mientras el documento sea privado, solo tú puedes abrirlo. El enlace no cambia: elige «Cualquiera con el enlace» para volver a repartirlo o para regenerarlo.',
    viewPublicPage: 'Ver la página de la comunidad',
    copy: 'Copiar enlace',
    linkCopied: 'Enlace para compartir copiado al portapapeles.',
    copyFailed: 'No se pudo copiar el enlace al portapapeles.',
    regenerate: 'Regenerar enlace',
    regenerateWarning:
      'El enlace anterior deja de funcionar de inmediato, para todos los que lo tengan. El circuito en sí no cambia.',
    linkPublished:
      'El enlace no se ha sustituido: el documento está publicado y su enlace es la dirección de su página.',
    linkRegenerated: 'Se generó un nuevo enlace para compartir.',
    regenerateFailed: 'No se pudo regenerar el enlace para compartir.',
    visibilityUpdated: 'Visibilidad actualizada.',
    visibilityFailed: 'No se pudo actualizar la visibilidad.',
    share: 'Compartir',
    embed: 'Insertar',
    embedHide: 'Ocultar inserción',
    embedCopy: 'Copiar código',
    embedCopied: 'Código de inserción copiado al portapapeles.',
    embedCopyFailed:
      'No se pudo copiar el código de inserción al portapapeles.',
    embedHint: 'Pégalo en un mensaje de foro, una página wiki o una clase.',
    formatLabel: 'Formato',
    formatMarkdown: 'Markdown',
    formatHtml: 'HTML',
    formatBbcode: 'BBCode',
    close: 'Cerrar'
  },
  shareComponent: {
    button: 'Compartir'
  },
  deleteComponent: {
    button: 'Eliminar',
    confirmMessageLocal:
      '¿Eliminar «{{name}}» de tu biblioteca? Esto es permanente. Las instancias ya colocadas permanecen como copias incrustadas que podrás restaurar más adelante.',
    confirmMessageCloud:
      '¿Eliminar «{{name}}» de tu biblioteca en la nube? Esto es permanente y su enlace para compartir dejará de funcionar. Las instancias ya colocadas permanecen como copias incrustadas que podrás restaurar más adelante.',
    confirmAccept: 'Eliminar',
    confirmReject: 'Cancelar',
    deleted: '«{{name}}» se eliminó de tu biblioteca.',
    deleteFailed: 'No se pudo eliminar el componente.'
  },
  uploadDialog: {
    header: 'Subir a la nube',
    introProject:
      '«{{name}}» se traslada del almacenamiento local a tu biblioteca en la nube, para que puedas acceder a él desde cualquier dispositivo.',
    introComponent:
      '«{{name}}» se traslada de tu biblioteca local a tu biblioteca en la nube, para que puedas usarlo desde cualquier dispositivo.',
    introDraft:
      '«{{name}}» incrusta estos componentes locales. Se subirán a tu biblioteca en la nube junto con él.',
    depsTitle: 'Estos componentes locales también se subirán',
    depsHint:
      'Un proyecto en la nube solo puede contener componentes en la nube, así que cada uno de estos se sube primero a tu biblioteca en la nube y luego se referencia.',
    unresolvableWarning:
      '{{count}} componente(s) incrustado(s) ya no se pueden subir porque su entrada en la biblioteca ya no existe. Siguen siendo copias incrustadas.',
    visibilityLabel: 'Quién puede abrirlo',
    notLoggedIn: 'Debes haber iniciado sesión para subir a la nube.',
    cancel: 'Cancelar',
    upload: 'Subir',
    analyzeFailed: 'No se pudo leer el circuito para preparar la subida.',
    dependencyFailed:
      'No se pudo subir el componente «{{name}}». La subida se detuvo ahí, así que inténtalo de nuevo.',
    dependencyStorageFull:
      'Tu almacenamiento en la nube está lleno, así que el componente «{{name}}» no se subió y la subida se detuvo ahí. Elimina proyectos o componentes que ya no necesites para hacer sitio.',
    uploadFailed: 'No se pudo subir «{{name}}» a la nube.',
    storageFull:
      'Tu almacenamiento en la nube está lleno, así que «{{name}}» se queda en el almacenamiento local. Elimina proyectos o componentes que ya no necesites para hacer sitio.',
    draftStorageFull:
      'Tu almacenamiento en la nube está lleno, así que «{{name}}» no se guardó. Guárdalo en local o elimina proyectos o componentes que ya no necesites.'
  },
  recoveryDialog: {
    header: 'Restaurar circuito sin guardar',
    message: 'El editor se cerró antes de guardar estos cambios.',
    edited: 'Último cambio: {{relative}}',
    restore: 'Restaurar',
    restoreNamed: 'Restaurar «{{name}}»',
    discard: 'Descartar',
    discardNamed: 'Descartar «{{name}}»',
    later: 'Decidir más tarde',
    laterHint:
      'Si decides más tarde, los encontrarás en Archivo → Restaurar circuitos sin guardar. Se conservan en este navegador durante 30 días.',
    discardHeader: '¿Descartar el circuito sin guardar?',
    discardMessage:
      'Los cambios sin guardar de «{{name}}» se eliminarán. Esta acción no se puede deshacer.',
    discardFailed: 'No se pudo descartar el circuito sin guardar.',
    restored:
      'Circuito sin guardar restaurado. Guárdalo para conservar los cambios.',
    restoredAsNewProject:
      'El proyecto se modificó o eliminó entretanto, así que tu circuito sin guardar se restauró como proyecto nuevo. Guárdalo para conservarlo.',
    restoredAsNewComponent:
      'El componente se modificó o eliminó entretanto, así que tu circuito sin guardar se restauró como componente local nuevo.',
    restoreFailed: 'No se pudo restaurar el circuito sin guardar.',
    gone: 'Este circuito ya se restauró o descartó en otra pestaña.',
    componentOpen:
      'Este componente ya está abierto con cambios sin guardar. Guárdalo o ciérralo primero.'
  },
  closeTab: {
    header: 'Cambios sin guardar',
    message:
      '«{{name}}» tiene cambios sin guardar. ¿Guardarlos antes de cerrar?',
    promotionWarning:
      'Al guardar también se suben {{count}} componente(s) local(es) a tu biblioteca en la nube.',
    save: 'Guardar',
    discard: 'Descartar',
    cancel: 'Cancelar'
  },
  saveConflict: {
    header: 'Modificado en otro sitio',
    message:
      '«{{name}}» se modificó en otra pestaña o en otro dispositivo después de que lo abrieras, así que tus cambios no se guardaron.',
    copyHint:
      'Guarda tu versión como un documento privado nuevo en tu biblioteca en la nube. Sigues trabajando en la copia.',
    copy: 'Guardar como copia',
    reloadHint:
      'Abre la versión de la nube. Tus cambios sin guardar se pierden.',
    reload: 'Recargar',
    overwriteHint:
      'Sustituye la versión de la nube por la tuya. Los cambios hechos allí se pierden.',
    overwrite: 'Sobrescribir',
    overwriteConfirm:
      'La versión de la nube se sustituye y no se puede recuperar. ¿Sobrescribirla?',
    copySuffix: '(copia)',
    copySaved: 'Guardado como «{{name}}». Ahora trabajas en la copia.'
  },
  sourceIndicator: {
    cloudTitle: 'Guardado en tu biblioteca en la nube',
    localTitle: 'Guardado solo en este navegador',
    draftTitle: 'Aún sin guardar. Guárdalo en la nube o en este navegador.',
    shareTitle: 'Abierto desde un enlace para compartir (solo lectura)',
    label: {
      server: 'Nube',
      browser: 'Local',
      draft: 'Borrador',
      share: 'Compartido',
      embedded: 'Incrustado'
    },
    title: {
      server: 'Guardado en tu biblioteca en la nube',
      browser: 'Guardado solo en este navegador',
      draft: 'Aún sin guardar',
      share: 'Abierto desde un enlace para compartir',
      embedded: 'Copia incrustada: su componente de la biblioteca ya no existe'
    }
  },
  toolBar: {
    save: 'Guardar',
    open: 'Abrir',
    newComp: 'Nuevo componente',
    copy: 'Copiar',
    cut: 'Cortar',
    paste: 'Pegar',
    delete: 'Eliminar',
    rotateCw: 'Girar en sentido horario',
    rotateCcw: 'Girar en sentido antihorario',
    undo: 'Deshacer',
    redo: 'Rehacer',
    zoomOut: 'Alejar',
    zoomIn: 'Acercar',
    pan: 'Desplazar',
    parts: 'Piezas',
    placeComponent: 'Colocando componente',

    wireTool: 'Herramienta de cable',
    select: 'Seleccionar',
    selExact: 'Cortar cables en el borde de la selección (mantén para activar)',
    selExactShort: 'Cortar cables',
    eraser: 'Borrador',
    text: 'Texto',
    startSim: 'Iniciar simulación',
    exitSim: 'Salir de la simulación',
    play: 'Ejecutar',
    pause: 'Pausar',
    step: 'Paso',
    stopSim: 'Detener',
    speed: 'Velocidad de simulación',
    speedFrame: 'Cada fotograma',
    speedFrameHint:
      'Un tick por cada refresco de pantalla, así que se dibuja cada cambio.',
    speedFixed: 'Velocidad fija',
    speedFixedHint: 'Avanza al ritmo que elijas.',
    speedMax: 'Lo más rápido posible',
    speedMaxShort: 'Velocidad máx.',
    speedMaxHint: 'Sin límite. La pantalla muestra solo algunos de los ticks.',
    speedRate: 'Ticks por segundo',
    speedRateHint: 'Por ejemplo 0,5 · 20 · 2,5k · 1M',
    speedBehind:
      'Más lento que la velocidad fija: el circuito es demasiado grande para seguir el ritmo.',
    clocks: 'Relojes a esta velocidad',
    clockSquare: 'Cuadrada, retardo {{delay}}',
    clockPulse: 'Pulso, retardo {{delay}}',
    clocksMore: '+{{count}} más',
    ticks: '{{ticks}} ticks'
  },
  mobile: {
    account: 'Cuenta',
    palette: 'Componentes',
    settings: 'Ajustes',
    ports: 'Puertos'
  },
  logging: {
    error: 'Error',
    warn: 'Advertencia',
    success: 'Éxito',
    info: 'Información',
    debug: 'Depuración',
    offline: 'No tienes conexión.',
    unexpectedError:
      'Algo salió mal y puede que algunas acciones no hayan terminado. Los detalles están en la consola del navegador.'
  },
  clipboard: {
    clear: 'Vaciar portapapeles',
    pastePartial:
      'Algunos elementos no se pegaron porque su tipo de componente ya no existe.',
    pastePlugsSkipped:
      'Los conectores de entrada y salida no se pegaron. Solo funcionan dentro de un componente personalizado.'
  },
  wireRepair: {
    repaired:
      'Se repararon {{count}} problema(s) de cables. Comprueba que tu circuito siga funcionando como esperas antes de guardar.',
    loadDetected:
      'Este circuito tiene {{count}} problema(s) de cables, como cables superpuestos. Un cable con un problema puede estar conectado de otra forma de lo que parece.',
    repairAction: 'Reparar cables',
    leftSimulation: 'La simulación se detuvo para reparar los cables.',
    clean: 'No se encontraron problemas de cables.'
  },
  bugReport: {
    title: 'Informar de un problema',
    badgeTooltip: 'Informar de un error',
    intro:
      'Describe qué estabas haciendo cuando ocurrió el error. Lo que más ayuda son los pasos para volver a provocarlo.',
    errorIntro:
      'Se ha producido un error inesperado. Cuéntanos qué estabas haciendo para que podamos localizarlo.',
    errorDetails: 'Detalles del error',
    placeholder: '¿Qué ha ocurrido?',
    stepsLabel: '¿Qué hiciste?',
    problemLabel: '¿Qué salió mal?',
    minLengthHint: 'Al menos {{count}} caracteres.',
    minLengthError: 'Escribe al menos {{count}} caracteres.',
    emailLabel: 'Tu correo electrónico (opcional)',
    emailHint: 'Solo se usa para responder a este informe.',
    emailInvalid: 'Esta dirección de correo no es válida.',
    sentAs: 'Se enviará como {{username}}',
    limitReached:
      'Ya has enviado varios informes. Inténtalo de nuevo más tarde.',
    dataNotice:
      'Tu proyecto actual, los detalles del navegador y la actividad reciente se adjuntan para ayudarnos a reproducir el problema.',
    send: 'Enviar informe',
    cancel: 'Cancelar',
    sent: 'Gracias, tu informe se ha enviado.',
    failed: 'No se pudo enviar el informe. Inténtalo de nuevo.'
  },
  persistence: {
    cloudSaveFailed: 'Los cambios no se guardaron en la nube.',
    copyToBrowser: 'Copiar a este navegador',
    copiedToBrowser: 'Se guardó una copia en tus proyectos locales.',
    projectSaved: 'Proyecto guardado.',
    projectSavedLocal: 'Proyecto guardado en el almacenamiento local.',
    componentSaved: 'Componente guardado.',
    componentSavedLocal: 'Componente guardado en el almacenamiento local.',
    componentUploaded: 'Componente subido a tu biblioteca en la nube.',
    projectUploaded: 'Proyecto subido a tu biblioteca en la nube.',
    projectCreated: 'Proyecto creado.',
    projectExported: 'Proyecto exportado a archivo.',
    exportAsFile: 'Exportar como archivo',
    exportFailed: 'No se pudo exportar el proyecto a un archivo.',
    localSaveFailed:
      'No se pudo guardar el proyecto en el almacenamiento local.',
    localComponentSaveFailed:
      'No se pudo guardar el componente en el almacenamiento local.',
    saveFailed: 'No se pudo guardar: {{detail}}',
    saveFailedGeneric: 'No se pudo guardar el proyecto.',
    createFailed: 'No se pudo crear el proyecto: {{detail}}',
    saveTooLarge:
      'Este circuito es demasiado grande para guardarlo en la nube. Elimina algunos componentes e inténtalo de nuevo.',
    storageFull:
      'Tu almacenamiento en la nube está lleno. Elimina proyectos o componentes que ya no necesites para hacer sitio.',
    saveStorageFull:
      'Tu almacenamiento en la nube está lleno, así que los cambios no se guardaron. Elimina proyectos o componentes que ya no necesites, o guarda una copia con Archivo → Exportar a archivo.',
    componentSaveStorageFull:
      'Tu almacenamiento en la nube está lleno, así que los cambios no se guardaron. Elimina proyectos o componentes que ya no necesites para hacer sitio.',
    loadFailed: 'No se pudo cargar el proyecto.',
    localProjectMissing:
      'Este proyecto ya no está guardado aquí. Los proyectos locales existen solo en el navegador en el que se guardaron, y al borrar los datos del sitio se eliminan.',
    componentLoadFailed: 'No se pudo cargar el componente.',
    shareLoadFailed: 'No se pudo cargar el circuito compartido.',
    shareAuthRequired:
      'Inicia sesión para añadir este circuito compartido a tu biblioteca en la nube.',
    shareSignIn: 'Iniciar sesión',
    shareCloned: 'Circuito compartido clonado a tu biblioteca en la nube.',
    shareCloneFailed: 'No se pudo clonar el circuito compartido.',
    dumpElementCountChanged:
      'El número de elementos del volcado del proyecto cambió al cargar: los identificadores y el historial de acciones no se restauraron.',
    skippedCustomOne:
      'Se omitió un componente personalizado porque falta su definición.',
    skippedCustomMany:
      'Se omitieron {{count}} componentes personalizados porque faltan sus definiciones.'
  },
  browserSupport: {
    unsupported:
      'Este navegador no es compatible, así que partes del editor pueden no funcionar. Si tienes problemas, prueba a actualizarlo.'
  },
  reloadDialog: {
    newVersion: {
      header: 'Nueva versión disponible',
      message:
        'Logigator se ha actualizado. Recarga la página para usar la nueva versión.'
    },
    graphicsLost: {
      header: 'No se puede dibujar el tablero',
      message:
        'El navegador ha dejado de dibujar el tablero. Tu circuito sigue ahí. Recarga la página para volver a verlo.'
    },
    unsaved: 'Tienes cambios sin guardar. ¿Guardarlos antes de recargar?',
    reload: 'Recargar',
    save: 'Guardar y recargar',
    discard: 'Recargar sin guardar',
    later: 'Más tarde'
  },
  editor: {
    partLoadFailed:
      'No se pudo cargar una parte del editor. Comprueba tu conexión o recarga la página.',
    rendererInitFailed:
      'No se pudo iniciar el renderizador de gráficos. Puede que tu navegador o GPU no sean compatibles.',
    fontLoadFailed:
      'Las fuentes del editor no se cargaron, así que algunas etiquetas pueden verse mal.',
    eraseRestoreFailed:
      'Algunos componentes borrados no se pudieron restaurar.',
    circularDependency:
      'No se puede colocar este componente aquí. Crearía una dependencia circular.'
  },
  simulation: {
    workerMessageUnreadable:
      'El worker de simulación envió un mensaje ilegible. La simulación se detuvo.',
    engineInitFailed:
      'No se pudo iniciar el motor de simulación. Puede que tu navegador no admita WebAssembly.',
    workerLoadFailed:
      'No se pudo cargar el simulador. Comprueba tu conexión o recarga la página.',
    workerCrashed: 'La simulación se detuvo inesperadamente.',
    unsupportedComponent:
      'El componente «{{symbol}}» no es compatible con el simulador.',
    recursiveComponent:
      'El componente personalizado «{{name}}» se coloca a sí mismo dentro de su propio circuito.',
    componentNoCircuit:
      'El componente personalizado «{{name}}» no tiene circuito para simular.',
    plugMismatch:
      'El componente personalizado «{{name}}» declara {{declaredInputs}}/{{declaredOutputs}} puertos, pero su circuito tiene {{actualInputs}}/{{actualOutputs}} conectores.'
  },
  watch: {
    rendererFailed:
      'No se pudo abrir la vista de monitor porque el renderizador no se inició.',
    noInnerCircuit:
      'Este componente no tiene circuito interno para inspeccionar.',
    circuitMismatch:
      'El circuito interno no coincide con la simulación compilada. Reinicia la simulación para inspeccionarlo.'
  },
  componentActions: {
    edit: 'Editar circuito',
    update: 'Actualizar a la última versión',
    updateAll: 'Actualizar todas las instancias ({{count}})',
    createFailed: 'No se pudo crear el componente.',
    openFailed: 'No se pudo abrir el componente.',
    goneFromLibrary:
      'Este componente ya no está en tu biblioteca, así que se quitó de la lista. Las instancias colocadas siguen funcionando.',
    cloudLoadFailed: 'No se pudo cargar el componente desde la nube.',
    view: 'Ver por dentro',
    viewTooltip:
      'Abre este componente en modo de solo lectura. Pertenece al circuito compartido, así que no se añade nada a tu biblioteca. Clona el circuito compartido para conservar una copia.',
    restore: 'Restaurar y editar',
    restoreTooltip:
      'La entrada de este componente en la biblioteca ya no existe, pero su circuito está incrustado en el proyecto. Restáuralo en tu biblioteca local para editarlo.',
    restored: 'Componente restaurado en tu biblioteca local.',
    restoreFailed: 'No se pudo restaurar este componente.',
    signInToEdit: 'Inicia sesión para editar',
    signInTooltip:
      'Este componente reside en tu biblioteca en la nube. Inicia sesión para cargarlo y editarlo.'
  },
  editComponentDetails: {
    button: 'Editar detalles',
    header: 'Editar detalles del componente',
    name: 'Nombre',
    symbol: 'Símbolo',
    description: 'Descripción',
    frozenInstancesHint:
      'Las instancias colocadas conservan sus detalles actuales. Usa «Actualizar a la última versión» en una instancia seleccionada para aplicar los nuevos.',
    save: 'Guardar',
    saved: 'Detalles del componente actualizados.',
    saveFailed: 'No se pudieron actualizar los detalles del componente.'
  },
  library: {
    loadFailed: 'Algunos componentes guardados no se pudieron cargar.'
  },
  logoutDialog: {
    header: 'Cambios sin guardar',
    message:
      'Estos documentos en la nube tienen cambios sin guardar. ¿Guardarlos antes de cerrar sesión?',
    promotionWarning:
      'Al guardar también se suben {{count}} componente(s) local(es) a tu biblioteca en la nube.',
    save: 'Guardar y cerrar sesión',
    discard: 'Cerrar sesión sin guardar',
    cancel: 'Cancelar',
    edited: 'Editado {{relative}}'
  },
  session: {
    offline:
      'No tienes conexión. Los proyectos y componentes en la nube necesitan conexión.',
    loggedOut: 'Sesión cerrada.',
    logoutFailed: 'No se pudo cerrar la sesión. Inténtalo de nuevo.',
    saveLoggedOut:
      'Has cerrado sesión. Inicia sesión de nuevo para guardar en la nube.',
    saveForeign: '«{{name}}» pertenece a otra cuenta y no se puede guardar.'
  },
  routing: {
    notFound: 'No se pudo abrir ese enlace.'
  },
  imageExport: {
    title: 'Exportar imagen',
    project: 'Proyecto',
    format: 'Formato',
    resolution: 'Resolución',
    background: 'Fondo',
    backgroundHint: 'Color del tema y cuadrícula',
    quality: 'Calidad',
    lossless: 'Sin pérdida',
    dimensions: '{{width}} × {{height}} px',
    clampedHint: '(reducido para ajustarse a los límites del dispositivo)',
    export: 'Exportar',
    cancel: 'Cancelar',
    success: 'Imagen exportada.',
    error: {
      unavailable:
        'El editor aún no está listo. Inténtalo de nuevo en un momento.',
      failed: 'Falló la exportación de la imagen.'
    },
    warn: {
      clamped:
        'Resolución reducida para ajustarse a los límites del dispositivo; exportada a {{width}} × {{height}} px.'
    }
  },
  shortcuts: {
    title: 'Atajos de teclado',
    actions: {
      save: 'Guardar',
      open: 'Abrir',
      newComponent: 'Nuevo componente',
      undo: 'Deshacer',
      redo: 'Rehacer',
      copy: 'Copiar',
      cut: 'Cortar',
      paste: 'Pegar',
      delete: 'Eliminar',
      rotateSelection: 'Girar en sentido horario',
      rotateSelectionCcw: 'Girar en sentido antihorario',
      moveSelectionUp: 'Mover la selección hacia arriba',
      moveSelectionDown: 'Mover la selección hacia abajo',
      moveSelectionLeft: 'Mover la selección hacia la izquierda',
      moveSelectionRight: 'Mover la selección hacia la derecha',
      zoomIn: 'Acercar',
      zoomOut: 'Alejar',
      zoom100: 'Zoom 100%',
      toolPan: 'Desplazar',
      toolWire: 'Herramienta de cable',
      toolSelect: 'Seleccionar',
      selectScissor: 'Cortar cables en el borde de la selección (mantener)',
      selectAdditive: 'Añadir a la selección o quitarlo de ella (mantener)',
      toolErase: 'Borrar',
      toolPlaceText: 'Colocar texto',
      toggleSimulation: 'Iniciar/detener simulación',
      cancel: 'Cancelar'
    } satisfies Record<ShortcutActionEnum, string>,
    groups: {
      fileOps: 'Archivo',
      editOps: 'Editar',
      viewOps: 'Vista',
      tools: 'Herramientas',
      interaction: 'Interacción'
    },
    manager: {
      resetAll: 'Restablecer todo',
      reset: 'Restablecer',
      unassign: 'Desasignar',
      edit: 'Editar atajo',
      cancelRecording: 'Cancelar la grabación',
      recordPrompt: 'Pulsa las teclas…'
    },
    toast: {
      reassignedFrom: 'Atajo desasignado de «{{action}}»',
      loadFailed:
        'No se pudieron cargar tus atajos, así que se usan los predeterminados.'
    }
  },
  onboarding: {
    menu: {
      startTutorial: 'Empezar el tutorial',
      showTipsAgain: 'Mostrar los consejos de nuevo'
    },
    nudge: {
      text: '¿Eres nuevo aquí? Construye tu primer circuito en un tutorial rápido.',
      start: 'Empezar el tutorial',
      dismiss: 'Descartar'
    },
    toast: {
      tipsReset: 'Los consejos de introducción están activados de nuevo.'
    },
    bubble: {
      next: 'Siguiente',
      finish: 'Finalizar',
      skip: 'Omitir el tutorial',
      turnOff: 'Desactivar todos los consejos'
    },
    hints: {
      dismiss: 'Descartar',
      wireTapActions:
        'Arrastra para dibujar cables. <strong>Toca un puerto</strong> para añadir o quitar una burbuja de negación, o toca un cruce para conectar o dividir cables.',
      scissorSelectDesktop:
        '<strong>Cortar cables</strong> corta todos los cables en el borde del recuadro de selección. Mantén <strong>Alt</strong> mientras arrastras un recuadro para activarlo.',
      scissorSelectCompact:
        '<strong>Cortar cables</strong> corta todos los cables en el borde del recuadro de selección.',
      portNegated:
        'La <strong>burbuja de negación</strong> invierte la señal en este puerto. Una puerta NO con una burbuja en la salida invierte dos veces, así que su salida es igual a su entrada. Toca el puerto otra vez para quitar la burbuja.',
      customPortNegation:
        'Los puertos de un <strong>componente personalizado</strong> no pueden tener burbujas de negación. Conecta una puerta NO al puerto o añade la burbuja dentro del componente.',
      eraser: 'Arrastra sobre cualquier cosa para eliminarla.',
      simControls:
        'La edición está bloqueada mientras la simulación está en marcha. Estos botones la pausan, la avanzan paso a paso y fijan su velocidad. Los interruptores y botones del tablero siguen respondiendo.',
      selectionActions:
        'Gira la selección con estos botones o con <strong>R</strong> y <strong>Shift+R</strong>. Las teclas de flecha la mueven.',
      pastePlacementDesktop:
        'Los elementos pegados flotan sobre el tablero hasta que los sueltas. Arrástralos a un sitio libre y suelta, o pulsa Esc para cancelar.',
      pastePlacementCompact:
        'Los elementos pegados flotan sobre el tablero hasta que los sueltas. Arrástralos a un sitio libre y levanta el dedo, o toca en otro sitio para cancelar.',
      portsPanelDesktop:
        'Aquí viven los conectores de este componente: coloca <strong>Entrada</strong> y <strong>Salida</strong> desde este panel, luego arrastra las filas para fijar el orden de los puertos y escribe sus nombres.',
      portsPanelCompact:
        'Aquí viven los conectores de este componente: coloca <strong>Entrada</strong> y <strong>Salida</strong> desde este panel, luego arrastra las filas para fijar el orden de los puertos y escribe sus nombres.',
      panZoomCompact:
        'Arrastra con dos dedos para desplazar, pellizca para hacer zoom. Con un solo dedo solo se desplaza en el modo de desplazamiento.',
      wireConflict:
        'Un <strong>cable naranja</strong> tiene un conflicto: dos salidas le dan valores distintos, o un biestable SR recibió un flanco de reloj con S y R a 1. Conecta una sola salida a cada cable y no pongas S y R a 1 a la vez. La simulación sigue en marcha, y el cable sigue contando como 1 mientras al menos una salida le dé 1. El ajuste <strong>Resaltar conflictos</strong> lo desactiva.'
    },
    tutorials: {
      gettingStarted: {
        steps: {
          welcome: {
            title: 'Bienvenido a Logigator',
            text: 'Vamos a construir un circuito funcional en aproximadamente un minuto. Puedes omitirlo en cualquier momento.'
          },
          moveAround: {
            title: 'Moverse',
            textDesktop:
              'Desplaza para hacer zoom, arrastra con el botón derecho o el botón central para desplazarte.',
            textCompact:
              'Pellizca para hacer zoom, arrastra con dos dedos para desplazarte.'
          },
          placeAnd: {
            title: 'Coloca una puerta Y',
            textDesktop:
              'Busca <strong>Y</strong> en la lista de componentes de la izquierda y luego haz clic en el lienzo para colocarla.',
            textCompact:
              'Toca <strong>+</strong> para abrir tus bloques de construcción, elige <strong>Y</strong> y luego toca el lienzo para colocarla.',
            nudge:
              'Eso no es una puerta Y. Elige <strong>Y</strong> para este paso. El borrador quita la otra pieza.'
          },
          addSwitches: {
            title: 'Añade dos interruptores',
            textDesktop:
              'Ahora coloca dos entradas de <strong>interruptor</strong> a la izquierda de la puerta. ({{placed}} de {{total}} colocados)',
            textCompact:
              'Toca <strong>+</strong>, elige un <strong>interruptor</strong> y luego toca el lienzo a la izquierda de la puerta. Coloca dos. ({{placed}} de {{total}} colocados)'
          },
          addLed: {
            title: 'Añade un LED',
            textDesktop:
              'Coloca un <strong>LED</strong> a la derecha de la puerta. Muestra la salida de la puerta.',
            textCompact:
              'Toca <strong>+</strong>, elige el <strong>LED</strong> y luego toca a la derecha de la puerta. Muestra la salida de la puerta.'
          },
          wireUp: {
            title: 'Conéctalo con cables',
            text: 'Cambia a la <strong>herramienta de cable</strong> y arrastra desde cada interruptor hasta las entradas de la puerta, y luego desde la salida de la puerta hasta el LED.'
          },
          startSim: {
            title: 'Inicia la simulación',
            text: 'Pulsa <strong>Iniciar</strong> para poner en marcha tu circuito. La edición está bloqueada mientras funciona.'
          },
          flipSwitch: {
            title: 'Acciona un interruptor',
            textDesktop:
              'Haz clic en un interruptor para alternarlo. Enciende <strong>ambos</strong> y observa cómo se ilumina el LED.',
            textCompact:
              'Toca un interruptor para alternarlo. Enciende <strong>ambos</strong> y observa cómo se ilumina el LED.'
          },
          complete: {
            title: 'Tu circuito funciona',
            textDesktop:
              'El LED solo se enciende mientras ambos interruptores están encendidos: una puerta Y da ALTO solo cuando todas sus entradas están en ALTO.<br><br>Para volver a hacer este tutorial, elige «Empezar el tutorial» en el menú <strong>Ayuda</strong>. La documentación está en el mismo menú.',
            textCompact:
              'El LED solo se enciende mientras ambos interruptores están encendidos: una puerta Y da ALTO solo cuando todas sus entradas están en ALTO.<br><br>Para volver a hacer este tutorial, elige «Empezar el tutorial» en el <strong>menú</strong>. La documentación está en el mismo menú.'
          }
        }
      }
    }
  }
};

export default es;
