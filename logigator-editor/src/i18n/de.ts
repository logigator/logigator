import type { WorkMode } from '../app/work-mode/work-mode.enum';
import type { ShortcutActionEnum } from '../app/shortcuts/shortcut-action.enum';
import type { ComponentCategory } from '@logigator/core';
import type { TranslationSchema } from '../app/translation/translation-schema.model';
import { consentDe } from '@logigator/core/consent-text/de';

const de: TranslationSchema = {
  common: {
    showMore: 'Mehr anzeigen',
    showLess: 'Weniger anzeigen',
    save: 'Speichern',
    cancel: 'Abbrechen',
    untitled: 'Unbenannt',
    close: 'Schließen',
    back: 'Zurück',
    dismiss: 'Ausblenden',
    firstPage: 'Erste Seite',
    previousPage: 'Vorherige Seite',
    nextPage: 'Nächste Seite',
    lastPage: 'Letzte Seite',
    formatting: 'Formatierung',
    heading1: 'Überschrift 1',
    heading2: 'Überschrift 2',
    heading3: 'Überschrift 3',
    bold: 'Fett',
    italic: 'Kursiv',
    code: 'Code',
    link: 'Link',
    bulletedList: 'Aufzählung',
    numberedList: 'Nummerierte Liste',
    quote: 'Zitat',
    codeBlock: 'Codeblock',
    divider: 'Trennlinie',
    table: 'Tabelle',
    linkTools: 'Link',
    linkText: 'Link',
    linkUrl: 'Linkadresse',
    removeLink: 'Link entfernen',
    tableTools: 'Tabelle',
    insertRowAbove: 'Zeile oberhalb einfügen',
    insertRowBelow: 'Zeile unterhalb einfügen',
    insertColumnBefore: 'Spalte links einfügen',
    insertColumnAfter: 'Spalte rechts einfügen',
    deleteRow: 'Zeile löschen',
    deleteColumn: 'Spalte löschen',
    deleteTable: 'Tabelle löschen',
    alignLeft: 'Linksbündig',
    alignCenter: 'Zentriert',
    alignRight: 'Rechtsbündig',
    viewMode: 'Ansicht',
    richText: 'Formatiert',
    markdownSource: 'Markdown',
    moved: 'Auf Position {{position}} von {{total}} verschoben'
  },
  user: {
    loadFailed:
      'Dein Konto konnte nicht geladen werden. Bitte melde dich erneut an.'
  },
  userSettings: {
    notSignedIn: 'Nicht angemeldet',
    offline: 'Offline',
    theme: 'Design',
    language: 'Sprache',
    myProjects: 'Meine Projekte',
    myComponents: 'Meine Komponenten',
    account: 'Konto',
    logOut: 'Abmelden',
    logIn: 'Anmelden',
    signUp: 'Registrieren'
  },
  theming: {
    light: 'Hell',
    dark: 'Dunkel'
  },
  consent: consentDe,
  hexEditor: {
    wordView: 'Wörter',
    byteView: 'Bytes',
    hex: 'Hex',
    decimal: 'Dezimal',
    octal: 'Oktal',
    binary: 'Binär',
    address: 'Adr',
    goto: 'Zu Adresse springen',
    gotoPlaceholder: 'Adresse…',
    activeAddress: 'Adresse',
    value: 'Wert',
    noActiveCell: 'Keine Zelle ausgewählt',
    notLoaded: 'Nicht geladen',
    clear: 'Leeren',
    copy: 'Kopieren',
    follow: 'Folgen',
    clearConfirm: 'Gesamten Speicherinhalt leeren?',
    copyFailed: 'Konnte nicht in die Zwischenablage kopieren.',
    viewLabel: 'Zellgruppierung',
    radixLabel: 'Zahlensystem'
  },
  settings: {
    title: 'Editor-Einstellungen',
    options: {
      fpsCounter: 'FPS-Anzeige',
      showGrid: 'Raster anzeigen',
      autoStartSimulation: 'Simulation automatisch starten',
      dragSelectionInPanMode: 'Auswahl im Schwenkmodus verschieben',
      highlightConflicts: 'Konflikte hervorheben',
      onboardingTips: 'Einführungstipps anzeigen'
    },
    descriptions: {
      fpsCounter: 'Zeigt die Bilder pro Sekunde in der Ecke der Arbeitsfläche.',
      showGrid:
        'Zeichnet das Punktraster. Komponenten rasten in beiden Fällen ein.',
      autoStartSimulation:
        'Lässt die Schaltung laufen, sobald du die Simulation betrittst. Aus wartet sie pausiert bei Tick 0.',
      dragSelectionInPanMode:
        'Ein Ziehen mit „Schwenken“, das in der Auswahl beginnt, verschiebt die Auswahl. Aus verschiebt jedes Ziehen die Ansicht.',
      highlightConflicts:
        'Zeichnet in der Simulation eine Leitung orange, wenn die Ausgänge an ihr verschiedene Werte ausgeben oder ein SR-Flip-Flop mit S und R gleichzeitig auf 1 getaktet wurde.',
      onboardingTips:
        'Zeigt einen Tipp, wenn dir im Editor zum ersten Mal etwas Neues begegnet.'
    }
  },
  minimap: {
    expand: 'Minimap anzeigen',
    collapse: 'Minimap ausblenden'
  },
  components: {
    category: {
      hidden: 'Versteckt',
      logicGates: 'Logikgatter',
      addersAndSelectors: 'Addierer und Selektoren',
      memory: 'Speicher',
      timing: 'Zeitsteuerung',
      inputs: 'Eingaben',
      outputs: 'Ausgaben',
      port: 'Anschlüsse',
      user: 'Benutzerdefiniert'
    } satisfies Record<ComponentCategory, string>,
    def: {
      NOT: {
        name: 'NICHT-Gatter',
        description:
          'Ein NICHT-Gatter ist ein digitales Logikgatter, das die logische **Negation** umsetzt. Ein HIGH-Eingang (1) ergibt einen LOW-Ausgang (0), ein LOW-Eingang (0) einen HIGH-Ausgang (1).'
      },
      AND: {
        name: 'UND-Gatter',
        description:
          'Ein UND-Gatter ist ein digitales Logikgatter, das die logische **Konjunktion** umsetzt. Ein HIGH-Ausgang (1) ergibt sich nur, wenn alle Eingänge des UND-Gatters HIGH (1) sind. Ist ein Eingang LOW (0), ergibt sich ein LOW-Ausgang.'
      },
      OR: {
        name: 'ODER-Gatter',
        description:
          'Ein ODER-Gatter ist ein digitales Logikgatter, das die logische **Disjunktion** umsetzt. Ein HIGH-Ausgang (1) ergibt sich, wenn mindestens ein Eingang des ODER-Gatters HIGH (1) ist. Nur wenn jeder Eingang LOW (0) ist, ergibt sich ein LOW-Ausgang.'
      },
      XOR: {
        name: 'XOR-Gatter',
        description:
          'Ein XOR-Gatter ist ein digitales Logikgatter, das die **exklusive Disjunktion** umsetzt. Ein HIGH-Ausgang (1) ergibt sich, wenn eine ungerade Anzahl an Eingängen des XOR-Gatters HIGH (1) ist.'
      },
      DELAY: {
        name: 'Durchpass',
        description:
          'Ein Puffer, der seinen Eingang unverändert durchreicht und dem Signal einen Simulations-Tick Verzögerung hinzufügt.'
      },
      CLOCK: {
        name: 'Taktgeber',
        description:
          'Schaltet seinen Ausgang immer wieder um: für die eingestellte Verzögerung LOW, dann HIGH. Als Rechteck bleibt er so lange HIGH, wie er LOW war, als Puls einen Tick lang. Ein HIGH am `STP`-Eingang hält den Taktgeber an und den Ausgang LOW, und sobald `STP` wieder LOW ist, beginnt er einen neuen Zyklus.',
        options: {
          mode: 'Signalform',
          speed: 'Verzögerung'
        },
        modes: {
          square: 'Rechteck',
          pulse: 'Puls'
        }
      },
      TUNNEL: {
        name: 'Tunnel',
        description:
          'Funktioniert wie eine Leitung, aber drahtlos: Alle Tunnel mit **derselben Beschriftung** sind elektrisch verbunden.'
      },
      HALF_ADDER: {
        name: 'Halbaddierer',
        description:
          'Addiert zwei 1-Bit-Zahlen. `S` führt das Summenbit und `C` das Übertragsbit.'
      },
      FULL_ADDER: {
        name: 'Volladdierer',
        description:
          'Addiert drei 1-Bit-Zahlen (zwei Summanden und einen Übertrag-Eingang). `S` führt das Summenbit und `C` das Übertragsbit.'
      },
      ROM: {
        name: 'ROM',
        description:
          'Festwertspeicher. Die Ausgänge führen das Wort, das an der Adresse an den `A`-Eingängen gespeichert ist. Der Inhalt wird mit **Inhalt bearbeiten** festgelegt und ändert sich nicht, während die Simulation läuft.',
        options: {
          wordSize: 'Wortbreite',
          addressSize: 'Adressgröße',
          data: 'Inhalt bearbeiten',
          dataEditorTitle: 'ROM-Inhalt bearbeiten'
        }
      },
      D_FF: {
        name: 'D-Flip-Flop',
        description:
          'Speichert ein Bit Zustand. Der Zustand an `D` wird bei der steigenden Flanke von `CLK` gespeichert; `Q` führt den Zustand und `!Q` dessen Inverses.'
      },
      JK_FF: {
        name: 'JK-Flip-Flop',
        description:
          'Speichert ein Bit Zustand. Bei der steigenden Flanke von `CLK` gilt:\n\n- HIGH an `J` setzt den Zustand\n- HIGH an `K` setzt ihn zurück\n- HIGH an beiden schaltet ihn um\n\n`Q` führt den Zustand und `!Q` dessen Inverses.'
      },
      SR_FF: {
        name: 'SR-Flip-Flop',
        description:
          'Speichert ein Bit Zustand. Bei der steigenden Flanke von `CLK` gilt:\n\n- HIGH an `S` setzt den Zustand\n- HIGH an `R` setzt ihn zurück\n\n`Q` führt den Zustand und `!Q` dessen Inverses.'
      },
      RNG: {
        name: 'Zufallsgenerator',
        description:
          'Erzeugt bei jeder steigenden Flanke von `CLK` zufällige Daten an seinen Ausgängen.'
      },
      RAM: {
        name: 'RAM',
        description:
          'Speicher mit wahlfreiem Zugriff. Die Ausgänge zeigen das Wort, das an der Adresse an den Adresseingängen gespeichert ist. Bei der steigenden Flanke von `CLK` speichert er, solange `WE` HIGH ist, das Wort an den Dateneingängen an dieser Adresse. Liest er bei Takt, ändern sich die Ausgänge nur bei der steigenden Flanke von `CLK`, die das adressierte Wort liest oder das gespeicherte zeigt.',
        options: {
          wordSize: 'Wortbreite',
          addressSize: 'Adressgröße',
          read: 'Lesen'
        },
        reads: {
          async: 'Sofort',
          clocked: 'Bei Takt'
        }
      },
      DECODER: {
        name: 'Dekodierer',
        description:
          '1-aus-n-Binärdekodierer. Treibt genau den einen Ausgang, dessen Index dem Binärwert an den Eingängen entspricht.'
      },
      ENCODER: {
        name: 'Enkodierer',
        description:
          '2ⁿ-auf-n-Binärkodierer. Gibt den Binärindex des höchsten aktiven Eingangs aus. `V` ist HIGH, solange irgendein Eingang aktiv ist, sodass sich Eingang 0 von keinem aktiven Eingang unterscheiden lässt.',
        options: {
          validOutput: 'Gültig-Ausgang'
        }
      },
      MUX: {
        name: 'Multiplexer',
        description:
          'Leitet den durch die Auswahlleitungen adressierten Dateneingang an den einzelnen Ausgang.',
        options: {
          selectLines: 'Auswahlleitungen'
        }
      },
      DEMUX: {
        name: 'Demultiplexer',
        description:
          'Leitet den Dateneingang `I` an den durch die Auswahlleitungen adressierten Ausgang.',
        options: {
          selectLines: 'Auswahlleitungen',
          pinOrder: 'Pin-Reihenfolge'
        }
      },
      TEXT: {
        name: 'Text',
        description:
          'Eine Textnotiz, die auf der Arbeitsfläche platziert wird. Der Punkt markiert den Ankerpunkt der Beschriftung.',
        options: {
          text: 'Text bearbeiten',
          placeholder: 'Text eingeben…',
          fontSize: 'Schriftgröße'
        }
      },
      INPUT: {
        name: 'Eingang',
        description:
          'Ein Eingangsstecker. Definiert einen der Eingangsanschlüsse einer benutzerdefinierten Komponente; seine Beschriftung benennt den Anschluss und seine Reihenfolge bestimmt die Anschlussposition.'
      },
      OUTPUT: {
        name: 'Ausgang',
        description:
          'Ein Ausgangsstecker. Definiert einen der Ausgangsanschlüsse einer benutzerdefinierten Komponente; seine Beschriftung benennt den Anschluss und seine Reihenfolge bestimmt die Anschlussposition.'
      },
      BUTTON: {
        name: 'Taster',
        description:
          'Ein Taster. Während die Simulation läuft, ist sein Ausgang an, solange er gedrückt gehalten wird.'
      },
      GAMEPAD: {
        name: 'Gamepad',
        description:
          'Ein Gamecontroller mit einem Ausgang pro Taste: Jeder Ausgang ist an, solange seine Taste gedrückt gehalten wird. Während die Simulation läuft, öffnet ein Klick einen Controller auf dem Bildschirm, den du mit Tastatur, Maus oder einem echten Gamecontroller bedienst.',
        options: {
          face: 'Aktionstasten',
          shoulders: 'Schultertasten',
          menu: 'Menütasten',
          names: 'Tastennamen'
        },
        controls: {
          up: 'Hoch',
          down: 'Runter',
          left: 'Links',
          right: 'Rechts',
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
          control: '{{control}}, Taste {{key}}',
          namedControl: '{{name}}, {{control}}, Taste {{key}}',
          unboundControl: '{{control}}, keine Taste',
          namedUnboundControl: '{{name}}, {{control}}, keine Taste',
          nameFor: 'Name für {{control}}',
          pressKey: 'Taste drücken…'
        },
        window: {
          keyboardActive: 'Tastatur aktiv',
          keyboardInactive: 'Hier klicken, um die Tastatur zu nutzen',
          assignKeys: 'Tasten zuweisen',
          controller: 'Controller',
          controllerNone: 'Keiner',
          controllerHint:
            'Eine Taste am Controller drücken, um ihn zu verbinden',
          controllerUnsupported:
            'Die Tastenbelegung dieses Controllers wird nicht unterstützt'
        },
        assign: {
          hint: 'Ein Bedienelement anklicken, dann eine Taste drücken',
          reset: 'Standard wiederherstellen',
          done: 'Fertig',
          prompt: 'Taste für {{control}} drücken',
          assigned: '{{control}}: {{key}}',
          swapped: '{{control}}: {{key}} (getauscht mit {{other}})',
          cleared: '{{control}}: keine Taste',
          resetDone: 'Tasten auf Standard zurückgesetzt'
        },
        names: {
          hint: 'Namen stehen neben den Tasten und an den Anschlüssen. Ein leeres Feld behält den Standardnamen.',
          outsideFont:
            'Einige dieser Zeichen kann das Board nicht darstellen, daher fehlen sie in den Anschlussbeschriftungen.'
        }
      },
      KEYBOARD: {
        name: 'Tastatur',
        description:
          'Eine Tastatur.\n\n- An `D0`–`D7` liegt der Latin-1-Code der zuletzt gedrückten Taste an\n- `STB` gibt bei jedem Tastendruck einen Puls aus\n- `KD` ist an, solange eine Taste gedrückt ist\n\nWährend die Simulation läuft, öffnet ein Klick ein Fenster, das deine Eingaben entgegennimmt.',
        window: {
          field: 'In die Schaltung tippen',
          onD: 'An D',
          typing:
            'Eingaben gehen an die Schaltung · Umschalt+Tab zum Verlassen',
          clickToType: 'Hier klicken, um zu tippen',
          tapToType: 'Hier tippen, um zu schreiben',
          skippedOne:
            '{{char}} ist kein Latin-1-Zeichen und wurde übersprungen',
          skippedMany:
            '{{count}} Zeichen waren keine Latin-1-Zeichen und wurden übersprungen',
          truncated: 'Nur die ersten {{limit}} Zeichen wurden gesendet',
          refused:
            'Nichts gesendet: Warte, bis die noch ausstehenden Zeichen gesendet sind',
          sending: 'Sende {{count}}…',
          cancelSending: 'Senden abbrechen',
          typeText: 'Text eingeben…'
        },
        typeText: {
          header: 'Text eingeben',
          label: 'Text, den die Tastatur senden soll',
          skippedOne: '{{char}} ist kein Latin-1-Zeichen und wird übersprungen',
          skippedMany:
            '{{count}} Zeichen sind keine Latin-1-Zeichen und werden übersprungen',
          doesNotFit:
            'Warte, bis die noch ausstehenden Zeichen gesendet sind: Dieser Text passt noch nicht dahinter',
          send: 'Senden',
          cancel: 'Abbrechen'
        }
      },
      TERMINAL: {
        name: 'Terminal',
        description:
          'Ein Textbildschirm. Bei der steigenden Flanke von `CLK` gibt er das Zeichen aus, dessen Code an `D0`–`D7` anliegt. Codes wie Zeilenvorschub und Rückschritt bewegen stattdessen den Cursor.\n\nWährend die Simulation läuft, öffnet ein Klick darauf ein Fenster mit allem, was er ausgegeben hat.',
        options: {
          columns: 'Spalten',
          rows: 'Zeilen',
          textSize: 'Textgröße'
        },
        textSizes: {
          small: 'Klein',
          large: 'Groß'
        },
        window: {
          copyAll: 'Alles kopieren',
          copied: 'Terminaltext in die Zwischenablage kopiert.',
          copyFailed: 'Der Terminaltext konnte nicht kopiert werden.',
          lostOne: '1 Zeichen verloren',
          lostMany: '{{count}} Zeichen verloren'
        }
      },
      PULSE_BUTTON: {
        name: 'Impulstaster',
        description:
          'Ein Impulstaster. Während die Simulation läuft, sendet ein Klick einen einzelnen, einen Tick langen Puls an seinem Ausgang.'
      },
      SWITCH: {
        name: 'Schalter',
        description:
          'Ein rastender Schalter. Während die Simulation läuft, schaltet ein Klick seinen Ausgang zwischen an und aus um.'
      },
      LED: {
        name: 'LED',
        description:
          'Leuchtet, solange die an ihren Eingang angeschlossene Leitung unter Strom steht.'
      },
      SEGMENT_DISPLAY: {
        name: 'Segment Display',
        description:
          'Stellt den Binärwert an seinen Eingängen (Eingang 0 ist das niederwertigste Bit) als Zahl in der eingestellten Basis dar.',
        options: {
          base: 'Basis'
        }
      },
      LED_MATRIX: {
        name: 'LED-Matrix',
        description:
          'Ein quadratisches Raster aus LEDs, das ein Bild anzeigt. Bei der steigenden Flanke von `CLK` werden die Dateneingänge in die durch die Adresseingänge adressierte Zeile übernommen.',
        options: {
          size: 'Breite/Höhe'
        }
      }
    },
    options: {
      direction: 'Richtung',
      inputs: 'Eingänge',
      outputs: 'Ausgänge',
      label: 'Beschriftung',
      index: 'Index',
      nameMap: {
        summary: '{{count}} benannt'
      },
      memory: {
        summary: '{{count}} von {{total}} Wörtern belegt',
        empty: 'Leer'
      }
    }
  },
  sideBar: {
    title: 'Komponenten',
    search: 'Suchen…',
    outdatedInstances:
      '{{count}} platzierte Instanz(en) dieser Komponente sind veraltet'
  },
  board: {
    panel: 'Schaltplan'
  },
  tabBar: {
    mainProject: 'Hauptprojekt',
    close: 'Schließen',
    landmark: 'Geöffnete Projekte'
  },
  portsPanel: {
    title: 'Anschlüsse',
    badge: 'Komponente',
    inputs: 'Eingänge',
    outputs: 'Ausgänge',
    noInputs: 'Keine Eingangsstecker',
    noOutputs: 'Keine Ausgangsstecker',
    inputName: 'Eingang {{index}}',
    outputName: 'Ausgang {{index}}',
    nameLabel: 'Name von {{name}}, Port {{position}}'
  },
  statusBar: {
    modes: {
      pan: 'Schwenken: ziehen, um die Arbeitsfläche zu verschieben · scrollen oder mit zwei Fingern zoomen',
      wireTool:
        'Leitungswerkzeug: ziehen zum Zeichnen · auf einen Anschluss tippen zum Negieren · auf eine Kreuzung tippen zum Verbinden/Trennen · tippen zum Auswählen · {{additiveKey}} zum Hinzufügen oder Entfernen',
      sel: 'Auswählen: Auswahlrahmen ziehen zum Selektieren · Auswahl ziehen zum Verschieben · {{scissorKey}} halten zum Schneiden von Leitungen',
      selExact:
        'Leitungen schneiden: Auswahlrahmen ziehen zum Selektieren · Leitungen werden an seiner Kante geschnitten',
      erase:
        'Radiergummi: auf Elemente klicken oder darüberziehen, um sie zu löschen',
      placeComp:
        '{{componentName}} platzieren: ziehen zum Positionieren · Esc zum Abbrechen',
      simulation:
        'Simulation: Schalter klicken, Taster drücken · ziehen zum Schwenken'
    } satisfies Record<WorkMode, string>,
    saved: 'Gespeichert',
    unsaved: 'Ungespeicherte Änderungen',
    selected: 'Ausgewählt'
  },
  titleBar: {
    menuBar: {
      file: {
        label: 'Datei',
        items: {
          newProject: {
            label: 'Neues Projekt'
          },
          newComponent: {
            label: 'Neue Komponente'
          },
          open: {
            label: 'Öffnen'
          },
          restoreUnsaved: {
            label: 'Ungespeicherte Schaltungen wiederherstellen'
          },
          save: {
            label: 'Speichern'
          },
          uploadCloud: {
            label: 'In die Cloud hochladen'
          },
          share: {
            label: 'Teilen'
          },
          cloneShare: {
            label: 'In meine Projekte klonen'
          },
          cloneShareComponent: {
            label: 'In meine Komponenten klonen'
          },
          exportFile: {
            label: 'Als Datei exportieren'
          },
          generateImage: {
            label: 'Bild generieren'
          },
          installApp: {
            label: 'App installieren'
          }
        }
      },
      edit: {
        label: 'Bearbeiten',
        items: {
          undo: {
            label: 'Rückgängig'
          },
          redo: {
            label: 'Wiederholen'
          },
          cut: {
            label: 'Ausschneiden'
          },
          copy: {
            label: 'Kopieren'
          },
          paste: {
            label: 'Einfügen'
          },
          delete: {
            label: 'Löschen'
          },
          repairWires: {
            label: 'Leitungen reparieren'
          }
        }
      },
      view: {
        label: 'Ansicht',
        items: {
          zoomIn: {
            label: 'Einzoomen'
          },
          zoomOut: {
            label: 'Auszoomen'
          },
          zoom100: {
            label: 'Zoom 100%'
          }
        }
      },
      help: {
        label: 'Hilfe',
        items: {
          documentation: {
            label: 'Dokumentation'
          },
          changelog: {
            label: 'Neuigkeiten'
          },
          cookieSettings: {
            label: 'Cookie-Einstellungen'
          },
          about: {
            label: 'Über'
          }
        }
      }
    },
    rename: {
      label: 'Projekt umbenennen',
      cancel: 'Abbrechen',
      error: 'Das Projekt konnte nicht umbenannt werden.'
    },
    fork: {
      label: 'Fork',
      title: 'Fork von {{lineage}}',
      lineageEntry: '{{name}} von {{author}}'
    }
  },
  discardChanges: {
    header: 'Änderungen verwerfen?',
    message:
      'Das aktuelle Projekt hat ungespeicherte Änderungen, die verloren gehen. Trotzdem fortfahren?',
    accept: 'Verwerfen',
    reject: 'Abbrechen'
  },
  changelogDialog: {
    header: 'Neuigkeiten',
    loading: 'Änderungsprotokoll wird geladen…',
    loadError: 'Das Änderungsprotokoll konnte nicht geladen werden.',
    close: 'Schließen'
  },
  documentation: {
    header: 'Dokumentation',
    loading: 'Seite wird geladen…',
    loadError: 'Diese Seite konnte nicht geladen werden.',
    back: 'Alle Themen',
    learnMore: 'Mehr erfahren',
    help: 'Hilfe',
    search: {
      label: 'Dokumentation durchsuchen',
      placeholder: 'Suchen…',
      loading: 'Dokumentation wird geladen…',
      empty: 'Nichts passt zu „{{query}}“.'
    },
    sections: {
      basics: 'Grundlagen',
      building: 'Schaltungen bauen',
      components: 'Komponenten',
      simulation: 'Simulation',
      projects: 'Projekte und Cloud'
    },
    pages: {
      gettingStarted: 'Einstieg',
      boardAndTools: 'Arbeitsfläche und Werkzeuge',
      phonesAndTablets: 'Smartphones und Tablets',
      shortcuts: 'Tastaturbefehle',
      settings: 'Einstellungen',
      wiresAndConnections: 'Leitungen und Verbindungen',
      customComponents: 'Benutzerdefinierte Komponenten',
      componentsAndOptions: 'Komponenten und Optionen',
      logicGates: 'Logikgatter',
      addersAndSelectors: 'Addierer und Selektoren',
      memory: 'Speicher',
      clockAndTiming: 'Zeitsteuerung',
      inputs: 'Eingaben',
      outputs: 'Ausgaben',
      simulation: 'Simulation',
      inspection: 'Inspektion und Beobachtungen',
      savingAndFiles: 'Speichern und Dateien',
      cloud: 'Cloud und Teilen'
    }
  },
  aboutDialog: {
    header: 'Über Logigator',
    tagline:
      'Ein kostenloser Open-Source-Editor und -Simulator für Logikschaltungen.',
    version: 'Version',
    commit: 'Commit',
    buildDate: 'Build-Datum',
    license: 'Lizenz',
    licenseName: 'GNU AGPL v3',
    copyright: '© 2019–{{year}} Logigator',
    repository: 'Repository',
    privacyPolicy: 'Datenschutzerklärung',
    imprint: 'Impressum',
    close: 'Schließen'
  },
  openProjectDialog: {
    title: 'Projekt öffnen',
    localProjects: 'Lokale Projekte',
    cloudProjects: 'Cloud-Projekte',
    fromFile: 'Aus Datei',
    notLoggedIn: 'Melde dich an, um deine Cloud-Projekte zu sehen',
    close: 'Schließen',
    loading: 'Wird geladen…',
    uploadPrompt: 'Öffne eine auf deinem Gerät gespeicherte Schaltungsdatei.',
    chooseFile: 'Datei auswählen',
    deleteProject: 'Projekt löschen',
    renameProject: 'Projekt umbenennen',
    uploadProject: 'In die Cloud hochladen',
    shareProject: 'Teilen',
    cancelRename: 'Abbrechen',
    deleteConfirmMessage:
      'Möchtest du „{{name}}“ wirklich löschen? Das kann nicht rückgängig gemacht werden.',
    deleteAccept: 'Löschen',
    deleteReject: 'Abbrechen',
    searchPlaceholder: 'Projekte suchen…',
    searchButton: 'Suchen',
    noSearchResults: 'Keine Projekte gefunden',
    lastEdited: 'Zuletzt bearbeitet',
    errors: {
      listLocal: 'Deine lokalen Projekte konnten nicht geladen werden.',
      openLocal: 'Das lokale Projekt konnte nicht geöffnet werden.',
      deleteLocal: 'Das lokale Projekt konnte nicht gelöscht werden.',
      renameLocal: 'Das lokale Projekt konnte nicht umbenannt werden.',
      listCloud: 'Deine Cloud-Projekte konnten nicht geladen werden.',
      openCloud: 'Das Cloud-Projekt konnte nicht geöffnet werden.',
      deleteCloud: 'Das Cloud-Projekt konnte nicht gelöscht werden.',
      renameCloud: 'Das Cloud-Projekt konnte nicht umbenannt werden.',
      importFailed: 'Die Datei konnte nicht importiert werden.',
      importForeign:
        'Das ist keine Logigator-Datei. Aus dem Editor exportierte Dateien enden auf .lgix oder .json.',
      importDamaged: 'Die Datei ist beschädigt und lässt sich nicht öffnen.',
      importNewer:
        'Diese Datei wurde mit einer neueren Version von Logigator erstellt. Lade die Seite neu, um die aktuelle Version zu bekommen, und versuche es noch einmal.',
      readFailed: 'Die ausgewählte Datei konnte nicht gelesen werden.'
    }
  },
  saveProjectDialog: {
    name: 'Name',
    destination: 'Speicherort',
    destinationCloud: 'Cloud',
    destinationLocal: 'Lokal',
    notLoggedIn:
      'Du musst angemeldet sein, um Projekte in der Cloud zu speichern.',
    visibilityLabel: 'Wer kann es öffnen',
    localWarning:
      'Ein lokales Projekt gibt es nur in diesem Browser. Wenn du die Websitedaten des Browsers löschst, ist es weg.'
  },
  newComponentDialog: {
    name: 'Name',
    symbol: 'Symbol',
    description: 'Beschreibung',
    store: 'Speicherort',
    storeCloud: 'Cloud',
    storeLocal: 'Lokal',
    notLoggedIn:
      'Du musst angemeldet sein, um Komponenten in der Cloud zu speichern.',
    visibilityLabel: 'Wer kann es öffnen',
    localWarning:
      'Eine lokale Komponente gibt es nur in diesem Browser. Wenn du die Websitedaten des Browsers löschst, ist sie weg.',
    create: 'Erstellen'
  },
  uploadComponent: {
    button: 'In die Cloud hochladen',
    signInTooltip: 'Melde dich an, um in die Cloud hochzuladen'
  },
  visibility: {
    private: {
      label: 'Nur du',
      hint: 'Nur du kannst es öffnen, auch mit dem Link.'
    },
    unlisted: {
      label: 'Alle mit dem Link',
      hint: 'Wer den Link hat, kann es lesend öffnen. Es bleibt aus den Community-Listen und aus Suchmaschinen heraus.'
    },
    public: {
      label: 'Alle',
      hint: 'In der Community gelistet, für alle offen und von Suchmaschinen indexiert.'
    }
  },
  shareDialog: {
    /** Sent with the link by a share sheet, and the embed's alt text. */
    caption: '„{{name}}“ auf Logigator',
    header: 'Projekt teilen',
    headerComponent: 'Komponente teilen',
    intro: 'Wähle, wer „{{name}}“ öffnen kann.',
    visibilityLabel: 'Wer kann es öffnen',
    linkLabel: 'Freigabelink',
    noLink:
      'Solange das Dokument privat ist, kannst nur du es öffnen. Der Link bleibt derselbe: Wähle „Alle mit dem Link“, um ihn wieder herauszugeben oder neu zu generieren.',
    viewPublicPage: 'Community-Seite ansehen',
    copy: 'Link kopieren',
    linkCopied: 'Freigabelink in die Zwischenablage kopiert.',
    copyFailed: 'Der Link konnte nicht in die Zwischenablage kopiert werden.',
    regenerate: 'Link neu generieren',
    regenerateWarning:
      'Der alte Link funktioniert ab sofort für niemanden mehr. Die Schaltung selbst bleibt unverändert.',
    linkPublished:
      'Der Link wurde nicht ersetzt: Das Dokument ist veröffentlicht, und sein Link ist die Adresse seiner Seite.',
    linkRegenerated: 'Ein neuer Freigabelink wurde generiert.',
    regenerateFailed: 'Der Freigabelink konnte nicht neu generiert werden.',
    visibilityUpdated: 'Sichtbarkeit aktualisiert.',
    visibilityFailed: 'Die Sichtbarkeit konnte nicht aktualisiert werden.',
    share: 'Teilen',
    embed: 'Einbetten',
    embedHide: 'Einbetten ausblenden',
    embedCopy: 'Code kopieren',
    embedCopied: 'Einbettungscode in die Zwischenablage kopiert.',
    embedCopyFailed:
      'Der Einbettungscode konnte nicht in die Zwischenablage kopiert werden.',
    embedHint:
      'Zum Einfügen in einen Forenbeitrag, eine Wiki-Seite oder eine Unterrichtsstunde.',
    formatLabel: 'Format',
    formatMarkdown: 'Markdown',
    formatHtml: 'HTML',
    formatBbcode: 'BBCode',
    close: 'Schließen'
  },
  shareComponent: {
    button: 'Teilen'
  },
  deleteComponent: {
    button: 'Löschen',
    confirmMessageLocal:
      'Möchtest du „{{name}}“ aus deiner Bibliothek löschen? Das ist endgültig. Bereits platzierte Instanzen bleiben als eingebettete Kopien erhalten, die du später wiederherstellen kannst.',
    confirmMessageCloud:
      'Möchtest du „{{name}}“ aus deiner Cloud-Bibliothek löschen? Das ist endgültig und ihr Freigabelink funktioniert nicht mehr. Bereits platzierte Instanzen bleiben als eingebettete Kopien erhalten, die du später wiederherstellen kannst.',
    confirmAccept: 'Löschen',
    confirmReject: 'Abbrechen',
    deleted: '„{{name}}“ wurde aus deiner Bibliothek gelöscht.',
    deleteFailed: 'Die Komponente konnte nicht gelöscht werden.'
  },
  uploadDialog: {
    header: 'In die Cloud hochladen',
    introProject:
      '„{{name}}“ wird aus dem lokalen Speicher in deine Cloud-Bibliothek verschoben, sodass du von jedem Gerät darauf zugreifen kannst.',
    introComponent:
      '„{{name}}“ wird aus deiner lokalen Bibliothek in deine Cloud-Bibliothek verschoben, sodass du sie von jedem Gerät nutzen kannst.',
    introDraft:
      '„{{name}}“ bettet diese lokalen Komponenten ein. Sie werden gemeinsam damit in deine Cloud-Bibliothek hochgeladen.',
    depsTitle: 'Diese lokalen Komponenten werden ebenfalls hochgeladen',
    depsHint:
      'Ein Cloud-Projekt kann nur Cloud-Komponenten enthalten, daher wird jede davon zuerst in deine Cloud-Bibliothek hochgeladen und dann referenziert.',
    unresolvableWarning:
      '{{count}} eingebettete Komponente(n) können nicht mehr hochgeladen werden, weil ihr Bibliothekseintrag fehlt. Sie bleiben eingebettete Kopien.',
    visibilityLabel: 'Wer kann es öffnen',
    notLoggedIn: 'Du musst angemeldet sein, um in die Cloud hochzuladen.',
    cancel: 'Abbrechen',
    upload: 'Hochladen',
    analyzeFailed: 'Die Schaltung konnte für den Upload nicht gelesen werden.',
    dependencyFailed:
      'Die Komponente „{{name}}“ konnte nicht hochgeladen werden. Der Upload hat dort aufgehört, versuche es also erneut.',
    dependencyStorageFull:
      'Dein Cloud-Speicher ist voll, deshalb wurde die Komponente „{{name}}“ nicht hochgeladen und der Upload hat dort aufgehört. Lösche Projekte oder Komponenten, die du nicht mehr brauchst, um Platz zu schaffen.',
    uploadFailed: '„{{name}}“ konnte nicht in die Cloud hochgeladen werden.',
    storageFull:
      'Dein Cloud-Speicher ist voll, deshalb bleibt „{{name}}“ im lokalen Speicher. Lösche Projekte oder Komponenten, die du nicht mehr brauchst, um Platz zu schaffen.',
    draftStorageFull:
      'Dein Cloud-Speicher ist voll, deshalb wurde „{{name}}“ nicht gespeichert. Speichere es stattdessen lokal oder lösche Projekte oder Komponenten, die du nicht mehr brauchst.'
  },
  recoveryDialog: {
    header: 'Ungespeicherte Schaltung wiederherstellen',
    message:
      'Der Editor wurde geschlossen, bevor diese Änderungen gespeichert waren.',
    edited: 'Zuletzt geändert {{relative}}',
    restore: 'Wiederherstellen',
    restoreNamed: '„{{name}}“ wiederherstellen',
    discard: 'Verwerfen',
    discardNamed: '„{{name}}“ verwerfen',
    later: 'Später entscheiden',
    laterHint:
      'Wenn du später entscheidest, findest du sie unter Datei → Ungespeicherte Schaltungen wiederherstellen. Sie bleiben 30 Tage in diesem Browser.',
    discardHeader: 'Ungespeicherte Schaltung verwerfen?',
    discardMessage:
      'Die ungespeicherten Änderungen an „{{name}}“ werden gelöscht. Das lässt sich nicht rückgängig machen.',
    discardFailed:
      'Die ungespeicherte Schaltung konnte nicht verworfen werden.',
    restored:
      'Ungespeicherte Schaltung wiederhergestellt. Speichere sie, um die Änderungen zu behalten.',
    restoredAsNewProject:
      'Das Projekt wurde inzwischen geändert oder gelöscht, daher wurde deine ungespeicherte Schaltung als neues Projekt wiederhergestellt. Speichere es, um es zu behalten.',
    restoredAsNewComponent:
      'Die Komponente wurde inzwischen geändert oder gelöscht, daher wurde deine ungespeicherte Schaltung als neue lokale Komponente wiederhergestellt.',
    restoreFailed:
      'Die ungespeicherte Schaltung konnte nicht wiederhergestellt werden.',
    gone: 'Diese Schaltung wurde bereits in einem anderen Tab wiederhergestellt oder verworfen.',
    componentOpen:
      'Diese Komponente ist bereits mit ungespeicherten Änderungen geöffnet. Speichere oder schließe sie zuerst.'
  },
  closeTab: {
    header: 'Ungespeicherte Änderungen',
    message:
      '„{{name}}“ hat ungespeicherte Änderungen. Vor dem Schließen speichern?',
    promotionWarning:
      'Beim Speichern werden außerdem {{count}} lokale Komponente(n) in deine Cloud-Bibliothek hochgeladen.',
    save: 'Speichern',
    discard: 'Verwerfen',
    cancel: 'Abbrechen'
  },
  saveConflict: {
    header: 'An anderer Stelle geändert',
    message:
      '„{{name}}“ wurde nach dem Öffnen in einem anderen Tab oder auf einem anderen Gerät geändert. Deine Änderungen wurden deshalb nicht gespeichert.',
    copyHint:
      'Speichert deine Version als neues privates Dokument in deiner Cloud-Bibliothek. Du arbeitest in der Kopie weiter.',
    copy: 'Als Kopie speichern',
    reloadHint:
      'Öffnet die Version aus der Cloud. Deine ungespeicherten Änderungen gehen verloren.',
    reload: 'Neu laden',
    overwriteHint:
      'Ersetzt die Version in der Cloud durch deine. Die dort gemachten Änderungen gehen verloren.',
    overwrite: 'Überschreiben',
    overwriteConfirm:
      'Die Version in der Cloud wird ersetzt und lässt sich nicht wiederherstellen. Trotzdem überschreiben?',
    copySuffix: '(Kopie)',
    copySaved: 'Als „{{name}}“ gespeichert. Du arbeitest jetzt in der Kopie.'
  },
  sourceIndicator: {
    cloudTitle: 'In deiner Cloud-Bibliothek gespeichert',
    localTitle: 'Nur in diesem Browser gespeichert',
    draftTitle:
      'Noch nicht gespeichert. Speichere es in der Cloud oder in diesem Browser.',
    shareTitle: 'Über einen Freigabelink geöffnet (schreibgeschützt)',
    label: {
      server: 'Cloud',
      browser: 'Lokal',
      draft: 'Entwurf',
      share: 'Geteilt',
      embedded: 'Eingebettet'
    },
    title: {
      server: 'In deiner Cloud-Bibliothek gespeichert',
      browser: 'Nur in diesem Browser gespeichert',
      draft: 'Noch nicht gespeichert',
      share: 'Über einen Freigabelink geöffnet',
      embedded:
        'Eingebettete Kopie: Ihre Bibliothekskomponente gibt es nicht mehr'
    }
  },
  toolBar: {
    save: 'Speichern',
    open: 'Öffnen',
    newComp: 'Neue Komponente',
    copy: 'Kopieren',
    cut: 'Ausschneiden',
    paste: 'Einfügen',
    delete: 'Löschen',
    rotateCw: 'Im Uhrzeigersinn drehen',
    rotateCcw: 'Gegen den Uhrzeigersinn drehen',
    undo: 'Rückgängig',
    redo: 'Wiederholen',
    zoomOut: 'Auszoomen',
    zoomIn: 'Einzoomen',
    pan: 'Schwenken',
    parts: 'Bauteile',
    placeComponent: 'Komponente platzieren',

    wireTool: 'Leitungswerkzeug',
    select: 'Auswählen',
    selExact: 'Leitungen an der Auswahlkante schneiden (zum Aktivieren halten)',
    selExactShort: 'Leitungen schneiden',
    eraser: 'Radiergummi',
    text: 'Text',
    startSim: 'Simulation starten',
    exitSim: 'Simulation verlassen',
    play: 'Start',
    pause: 'Pause',
    step: 'Einzelschritt',
    stopSim: 'Stopp',
    speed: 'Simulationsgeschwindigkeit',
    speedFrame: 'Jedes Bild',
    speedFrameHint:
      'Ein Tick pro Bildaufbau, sodass jede Änderung gezeichnet wird.',
    speedFixed: 'Feste Geschwindigkeit',
    speedFixedHint: 'Tickt mit der eingestellten Rate.',
    speedMax: 'So schnell wie möglich',
    speedMaxShort: 'Maximal',
    speedMaxHint:
      'Keine Begrenzung. Der Bildschirm zeigt nur einen Teil der Ticks.',
    speedRate: 'Ticks pro Sekunde',
    speedRateHint: 'Zum Beispiel 0,5 · 20 · 2,5k · 1M',
    speedBehind:
      'Langsamer als die feste Geschwindigkeit: Die Schaltung ist zu groß, um mitzuhalten.',
    clocks: 'Taktgeber bei dieser Geschwindigkeit',
    clockSquare: 'Rechteck, Verzögerung {{delay}}',
    clockPulse: 'Puls, Verzögerung {{delay}}',
    clocksMore: '+{{count}} weitere',
    ticks: '{{ticks}} Ticks'
  },
  mobile: {
    account: 'Konto',
    palette: 'Komponenten',
    settings: 'Einstellungen',
    ports: 'Anschlüsse'
  },
  logging: {
    error: 'Fehler',
    warn: 'Warnung',
    success: 'Erfolg',
    info: 'Info',
    debug: 'Debug',
    offline: 'Du bist offline.',
    unexpectedError:
      'Etwas ist schiefgelaufen, und einige Aktionen wurden möglicherweise nicht abgeschlossen. Details stehen in der Browser-Konsole.'
  },
  clipboard: {
    clear: 'Zwischenablage leeren',
    pastePartial:
      'Einige Elemente wurden nicht eingefügt, weil es ihren Komponententyp nicht mehr gibt.',
    pastePlugsSkipped:
      'Ein- und Ausgangsstecker wurden nicht eingefügt. Sie funktionieren nur innerhalb einer benutzerdefinierten Komponente.'
  },
  wireRepair: {
    repaired:
      '{{count}} Leitungsproblem(e) behoben. Bitte prüfe vor dem Speichern, ob deine Schaltung noch wie erwartet funktioniert.',
    loadDetected:
      'Diese Schaltung hat {{count}} Leitungsproblem(e), zum Beispiel überlappende Leitungen. Eine Leitung mit einem Problem kann anders verbunden sein, als sie aussieht.',
    repairAction: 'Leitungen reparieren',
    leftSimulation:
      'Die Simulation wurde beendet, um die Leitungen zu reparieren.',
    clean: 'Keine Leitungsprobleme gefunden.'
  },
  bugReport: {
    title: 'Problem melden',
    badgeTooltip: 'Fehler melden',
    intro:
      'Beschreibe, was du getan hast, als der Fehler auftrat. Am meisten helfen Schritte, mit denen wir ihn wieder auslösen können.',
    errorIntro:
      'Ein unerwarteter Fehler ist aufgetreten. Sag uns, was du getan hast, damit wir ihn eingrenzen können.',
    errorDetails: 'Fehlerdetails',
    placeholder: 'Was ist passiert?',
    stepsLabel: 'Was hast du getan?',
    problemLabel: 'Was ist schiefgelaufen?',
    minLengthHint: 'Mindestens {{count}} Zeichen.',
    minLengthError: 'Bitte schreibe mindestens {{count}} Zeichen.',
    emailLabel: 'Deine E-Mail-Adresse (optional)',
    emailHint: 'Nur für eine Antwort auf diesen Bericht.',
    emailInvalid: 'Das ist keine gültige E-Mail-Adresse.',
    sentAs: 'Wird als {{username}} gesendet',
    limitReached:
      'Du hast schon mehrere Berichte gesendet. Bitte versuche es später noch einmal.',
    dataNotice:
      'Dein aktuelles Projekt, Browser-Details und die jüngste Aktivität werden angehängt, damit wir das Problem nachvollziehen können.',
    send: 'Bericht senden',
    cancel: 'Abbrechen',
    sent: 'Danke, dein Bericht wurde gesendet.',
    failed:
      'Der Bericht konnte nicht gesendet werden. Bitte versuche es erneut.'
  },
  persistence: {
    cloudSaveFailed: 'Die Änderungen wurden nicht in der Cloud gespeichert.',
    copyToBrowser: 'In diesen Browser kopieren',
    copiedToBrowser:
      'Eine Kopie wurde in deinen lokalen Projekten gespeichert.',
    projectSaved: 'Projekt gespeichert.',
    projectSavedLocal: 'Projekt im lokalen Speicher gespeichert.',
    componentSaved: 'Komponente gespeichert.',
    componentSavedLocal: 'Komponente im lokalen Speicher gespeichert.',
    componentUploaded: 'Komponente in deine Cloud-Bibliothek hochgeladen.',
    projectUploaded: 'Projekt in deine Cloud-Bibliothek hochgeladen.',
    projectCreated: 'Projekt erstellt.',
    projectExported: 'Projekt als Datei exportiert.',
    exportAsFile: 'Als Datei exportieren',
    exportFailed: 'Das Projekt konnte nicht als Datei exportiert werden.',
    localSaveFailed:
      'Das Projekt konnte nicht im lokalen Speicher gespeichert werden.',
    localComponentSaveFailed:
      'Die Komponente konnte nicht im lokalen Speicher gespeichert werden.',
    saveFailed: 'Speichern fehlgeschlagen: {{detail}}',
    saveFailedGeneric: 'Das Projekt konnte nicht gespeichert werden.',
    createFailed: 'Das Projekt konnte nicht erstellt werden: {{detail}}',
    saveTooLarge:
      'Diese Schaltung ist zu groß, um in der Cloud gespeichert zu werden. Entferne einige Komponenten und versuche es erneut.',
    storageFull:
      'Dein Cloud-Speicher ist voll. Lösche Projekte oder Komponenten, die du nicht mehr brauchst, um Platz zu schaffen.',
    saveStorageFull:
      'Dein Cloud-Speicher ist voll, deshalb wurden die Änderungen nicht gespeichert. Lösche Projekte oder Komponenten, die du nicht mehr brauchst, oder behalte eine Kopie mit Datei → Als Datei exportieren.',
    componentSaveStorageFull:
      'Dein Cloud-Speicher ist voll, deshalb wurden die Änderungen nicht gespeichert. Lösche Projekte oder Komponenten, die du nicht mehr brauchst, um Platz zu schaffen.',
    loadFailed: 'Das Projekt konnte nicht geladen werden.',
    localProjectMissing:
      'Dieses Projekt ist hier nicht mehr gespeichert. Lokale Projekte gibt es nur in dem Browser, in dem sie gespeichert wurden. Werden dessen Websitedaten gelöscht, gehen sie verloren.',
    componentLoadFailed: 'Die Komponente konnte nicht geladen werden.',
    shareLoadFailed: 'Die geteilte Schaltung konnte nicht geladen werden.',
    shareAuthRequired:
      'Melde dich an, um diese geteilte Schaltung zu deiner Cloud-Bibliothek hinzuzufügen.',
    shareSignIn: 'Anmelden',
    shareCloned: 'Geteilte Schaltung in deine Cloud-Bibliothek geklont.',
    shareCloneFailed: 'Die geteilte Schaltung konnte nicht geklont werden.',
    dumpElementCountChanged:
      'Die Elementanzahl des Projekt-Dumps hat sich beim Laden geändert — IDs und Aktionsverlauf wurden nicht wiederhergestellt.',
    skippedCustomOne:
      'Eine benutzerdefinierte Komponente wurde übersprungen, weil ihre Definition fehlt.',
    skippedCustomMany:
      '{{count}} benutzerdefinierte Komponenten wurden übersprungen, weil ihre Definitionen fehlen.'
  },
  browserSupport: {
    unsupported:
      'Dieser Browser wird nicht unterstützt, daher funktionieren Teile des Editors möglicherweise nicht. Versuche bei Problemen, ihn zu aktualisieren.'
  },
  reloadDialog: {
    newVersion: {
      header: 'Neue Version verfügbar',
      message:
        'Logigator wurde aktualisiert. Lade die Seite neu, um die neue Version zu verwenden.'
    },
    graphicsLost: {
      header: 'Die Arbeitsfläche kann nicht gezeichnet werden',
      message:
        'Der Browser zeichnet die Arbeitsfläche nicht mehr. Deine Schaltung ist noch da. Lade die Seite neu, um sie wieder zu sehen.'
    },
    unsaved: 'Du hast ungespeicherte Änderungen. Vor dem Neuladen speichern?',
    reload: 'Neu laden',
    save: 'Speichern & neu laden',
    discard: 'Ohne Speichern neu laden',
    later: 'Später'
  },
  editor: {
    partLoadFailed:
      'Ein Teil des Editors konnte nicht geladen werden. Prüfe deine Verbindung oder lade die Seite neu.',
    rendererInitFailed:
      'Der Grafik-Renderer konnte nicht gestartet werden. Dein Browser oder deine GPU wird möglicherweise nicht unterstützt.',
    fontLoadFailed:
      'Die Editor-Schriftarten wurden nicht geladen, daher sehen einige Beschriftungen möglicherweise falsch aus.',
    eraseRestoreFailed:
      'Einige gelöschte Komponenten konnten nicht wiederhergestellt werden.',
    circularDependency:
      'Diese Komponente kann hier nicht platziert werden. Es würde eine zirkuläre Abhängigkeit entstehen.'
  },
  simulation: {
    workerMessageUnreadable:
      'Der Simulations-Worker hat eine unlesbare Nachricht gesendet. Simulation gestoppt.',
    engineInitFailed:
      'Die Simulations-Engine konnte nicht gestartet werden. Dein Browser unterstützt möglicherweise kein WebAssembly.',
    workerLoadFailed:
      'Der Simulator konnte nicht geladen werden. Prüfe deine Verbindung oder lade die Seite neu.',
    workerCrashed: 'Die Simulation wurde unerwartet beendet.',
    unsupportedComponent:
      'Die Komponente „{{symbol}}“ wird vom Simulator nicht unterstützt.',
    recursiveComponent:
      'Die benutzerdefinierte Komponente „{{name}}“ platziert sich in ihrer eigenen Schaltung.',
    componentNoCircuit:
      'Die benutzerdefinierte Komponente „{{name}}“ hat keine Schaltung zum Simulieren.',
    plugMismatch:
      'Die benutzerdefinierte Komponente „{{name}}“ deklariert {{declaredInputs}}/{{declaredOutputs}} Anschlüsse, aber ihre Schaltung hat {{actualInputs}}/{{actualOutputs}} Stecker.'
  },
  watch: {
    rendererFailed:
      'Die Beobachtungsansicht konnte nicht geöffnet werden, weil der Renderer nicht gestartet ist.',
    noInnerCircuit:
      'Diese Komponente hat keine innere Schaltung zum Inspizieren.',
    circuitMismatch:
      'Die innere Schaltung stimmt nicht mit der kompilierten Simulation überein. Starte die Simulation neu, um sie zu inspizieren.'
  },
  componentActions: {
    edit: 'Schaltung bearbeiten',
    update: 'Auf neueste Version aktualisieren',
    updateAll: 'Alle Instanzen aktualisieren ({{count}})',
    createFailed: 'Die Komponente konnte nicht erstellt werden.',
    openFailed: 'Die Komponente konnte nicht geöffnet werden.',
    goneFromLibrary:
      'Diese Komponente ist nicht mehr in deiner Bibliothek und wurde aus der Liste entfernt. Platzierte Instanzen funktionieren weiter.',
    cloudLoadFailed:
      'Die Komponente konnte nicht aus der Cloud geladen werden.',
    view: 'Hineinsehen',
    viewTooltip:
      'Öffnet diese Komponente schreibgeschützt. Sie gehört zur geteilten Schaltung, daher wird deiner Bibliothek nichts hinzugefügt. Klone die geteilte Schaltung, um eine Kopie zu behalten.',
    restore: 'Wiederherstellen & bearbeiten',
    restoreTooltip:
      'Der Bibliothekseintrag dieser Komponente fehlt, aber ihre Schaltung ist im Projekt eingebettet. Stelle sie in deiner lokalen Bibliothek wieder her, um sie zu bearbeiten.',
    restored: 'Komponente in deiner lokalen Bibliothek wiederhergestellt.',
    restoreFailed: 'Diese Komponente konnte nicht wiederhergestellt werden.',
    signInToEdit: 'Zum Bearbeiten anmelden',
    signInTooltip:
      'Diese Komponente liegt in deiner Cloud-Bibliothek. Melde dich an, um sie zu laden und zu bearbeiten.'
  },
  editComponentDetails: {
    button: 'Details bearbeiten',
    header: 'Komponentendetails bearbeiten',
    name: 'Name',
    symbol: 'Symbol',
    description: 'Beschreibung',
    frozenInstancesHint:
      'Platzierte Instanzen behalten ihre aktuellen Details. Nutze „Auf neueste Version aktualisieren“ bei einer ausgewählten Instanz, um die neuen zu übernehmen.',
    save: 'Speichern',
    saved: 'Komponentendetails aktualisiert.',
    saveFailed: 'Die Komponentendetails konnten nicht aktualisiert werden.'
  },
  library: {
    loadFailed: 'Einige gespeicherte Komponenten konnten nicht geladen werden.'
  },
  logoutDialog: {
    header: 'Ungespeicherte Änderungen',
    message:
      'Diese Cloud-Dokumente haben ungespeicherte Änderungen. Vor dem Abmelden speichern?',
    promotionWarning:
      'Beim Speichern werden außerdem {{count}} lokale Komponente(n) in deine Cloud-Bibliothek hochgeladen.',
    save: 'Speichern & Abmelden',
    discard: 'Ohne Speichern abmelden',
    cancel: 'Abbrechen',
    edited: 'Bearbeitet {{relative}}'
  },
  session: {
    offline:
      'Du bist offline. Cloud-Projekte und Cloud-Komponenten brauchen eine Verbindung.',
    loggedOut: 'Abgemeldet.',
    logoutFailed: 'Abmelden fehlgeschlagen. Bitte versuche es erneut.',
    saveLoggedOut:
      'Du bist abgemeldet. Melde dich erneut an, um in der Cloud zu speichern.',
    saveForeign:
      '„{{name}}“ gehört zu einem anderen Konto und kann nicht gespeichert werden.'
  },
  routing: {
    notFound: 'Dieser Link konnte nicht geöffnet werden.'
  },
  imageExport: {
    title: 'Bild exportieren',
    project: 'Projekt',
    format: 'Format',
    resolution: 'Auflösung',
    background: 'Hintergrund',
    backgroundHint: 'Design-Farbe und Raster',
    quality: 'Qualität',
    lossless: 'Verlustfrei',
    dimensions: '{{width}} × {{height}} px',
    clampedHint: '(reduziert, um Gerätegrenzen einzuhalten)',
    export: 'Exportieren',
    cancel: 'Abbrechen',
    success: 'Bild exportiert.',
    error: {
      unavailable:
        'Der Editor ist noch nicht bereit. Versuche es gleich noch einmal.',
      failed: 'Bildexport fehlgeschlagen.'
    },
    warn: {
      clamped:
        'Auflösung reduziert, um Gerätegrenzen einzuhalten; exportiert mit {{width}} × {{height}} px.'
    }
  },
  shortcuts: {
    title: 'Tastaturbefehle',
    actions: {
      save: 'Speichern',
      open: 'Öffnen',
      newComponent: 'Neue Komponente',
      undo: 'Rückgängig',
      redo: 'Wiederholen',
      copy: 'Kopieren',
      cut: 'Ausschneiden',
      paste: 'Einfügen',
      delete: 'Löschen',
      rotateSelection: 'Im Uhrzeigersinn drehen',
      rotateSelectionCcw: 'Gegen den Uhrzeigersinn drehen',
      moveSelectionUp: 'Auswahl nach oben verschieben',
      moveSelectionDown: 'Auswahl nach unten verschieben',
      moveSelectionLeft: 'Auswahl nach links verschieben',
      moveSelectionRight: 'Auswahl nach rechts verschieben',
      zoomIn: 'Einzoomen',
      zoomOut: 'Auszoomen',
      zoom100: 'Zoom 100%',
      toolPan: 'Schwenken',
      toolWire: 'Leitungswerkzeug',
      toolSelect: 'Auswählen',
      selectScissor: 'Leitungen an der Auswahlkante schneiden (halten)',
      selectAdditive: 'Zur Auswahl hinzufügen oder daraus entfernen (halten)',
      toolErase: 'Radieren',
      toolPlaceText: 'Text platzieren',
      toggleSimulation: 'Simulation starten/stoppen',
      cancel: 'Abbrechen'
    } satisfies Record<ShortcutActionEnum, string>,
    groups: {
      fileOps: 'Datei',
      editOps: 'Bearbeiten',
      viewOps: 'Ansicht',
      tools: 'Werkzeuge',
      interaction: 'Interaktion'
    },
    manager: {
      resetAll: 'Alle zurücksetzen',
      reset: 'Zurücksetzen',
      unassign: 'Zuweisung aufheben',
      edit: 'Tastenkürzel bearbeiten',
      cancelRecording: 'Aufzeichnung abbrechen',
      recordPrompt: 'Tasten drücken…'
    },
    toast: {
      reassignedFrom: 'Tastenkürzel von „{{action}}“ entfernt',
      loadFailed:
        'Deine Tastenkürzel konnten nicht geladen werden, daher gelten die Standardwerte.'
    }
  },
  onboarding: {
    menu: {
      startTutorial: 'Tutorial starten',
      showTipsAgain: 'Tipps erneut anzeigen'
    },
    nudge: {
      text: 'Neu hier? Bau deine erste Schaltung in einem kurzen Tutorial.',
      start: 'Tutorial starten',
      dismiss: 'Ausblenden'
    },
    toast: {
      tipsReset: 'Einführungstipps sind wieder aktiviert.'
    },
    bubble: {
      next: 'Weiter',
      finish: 'Abschließen',
      skip: 'Tutorial überspringen',
      turnOff: 'Alle Tipps deaktivieren'
    },
    hints: {
      dismiss: 'Ausblenden',
      wireTapActions:
        'Ziehen, um Leitungen zu zeichnen. <strong>Tippe auf einen Anschluss</strong>, um eine Negationsblase hinzuzufügen oder zu entfernen, oder tippe auf eine Kreuzung, um Leitungen zu verbinden oder zu trennen.',
      scissorSelectDesktop:
        '<strong>Leitungen schneiden</strong> schneidet jede Leitung an der Kante des Auswahlrahmens. Halte <strong>Alt</strong>, während du einen Rahmen ziehst, um es einzuschalten.',
      scissorSelectCompact:
        '<strong>Leitungen schneiden</strong> schneidet jede Leitung an der Kante des Auswahlrahmens.',
      portNegated:
        'Die <strong>Negationsblase</strong> invertiert das Signal an diesem Anschluss. Ein NICHT-Gatter mit einer Blase am Ausgang invertiert zweimal, sein Ausgang gleicht also dem Eingang. Tippe erneut auf den Anschluss, um die Blase zu entfernen.',
      customPortNegation:
        'Die Anschlüsse einer <strong>benutzerdefinierten Komponente</strong> können keine Negationsblasen haben. Schließe stattdessen ein NICHT-Gatter an den Anschluss an, oder füge die Blase innerhalb der Komponente hinzu.',
      eraser: 'Ziehe über etwas, um es zu löschen.',
      simControls:
        'Während die Simulation läuft, ist die Bearbeitung gesperrt. Diese Schaltflächen pausieren sie, führen einen Schritt aus und stellen die Geschwindigkeit ein. Schalter und Taster auf der Arbeitsfläche reagieren weiterhin.',
      selectionActions:
        'Drehe die Auswahl mit diesen Schaltflächen oder mit <strong>R</strong> und <strong>Shift+R</strong>. Die Pfeiltasten verschieben sie.',
      pastePlacementDesktop:
        'Eingefügte Elemente schweben über der Arbeitsfläche, bis du sie ablegst. Ziehe sie an eine freie Stelle und lass los, oder drücke Esc zum Abbrechen.',
      pastePlacementCompact:
        'Eingefügte Elemente schweben über der Arbeitsfläche, bis du sie ablegst. Ziehe sie an eine freie Stelle und hebe den Finger, oder tippe daneben zum Abbrechen.',
      portsPanelDesktop:
        'Hier liegen die Stecker dieser Komponente: Platziere <strong>Eingang</strong> und <strong>Ausgang</strong> aus diesem Panel, ziehe dann die Zeilen für die Port-Reihenfolge und tippe Namen ein.',
      portsPanelCompact:
        'Hier liegen die Stecker dieser Komponente: Platziere <strong>Eingang</strong> und <strong>Ausgang</strong> aus diesem Panel, ziehe dann die Zeilen für die Port-Reihenfolge und tippe Namen ein.',
      panZoomCompact:
        'Ziehe mit zwei Fingern zum Schwenken, spreize sie zum Zoomen. Mit einem Finger wird nur im Schwenkmodus geschwenkt.',
      wireConflict:
        'Eine <strong>orangefarbene Leitung</strong> hat einen Konflikt: Zwei Ausgänge an ihr geben verschiedene Werte aus, oder ein SR-Flip-Flop wurde mit S und R gleichzeitig auf 1 getaktet. Schließe nur einen Ausgang an eine Leitung an und setze S und R nicht zusammen auf 1. Die Simulation läuft weiter, und die Leitung zählt weiter als 1, solange mindestens ein Ausgang an ihr 1 ist. <strong>Konflikte hervorheben</strong> in den Einstellungen schaltet das ab.'
    },
    tutorials: {
      gettingStarted: {
        steps: {
          welcome: {
            title: 'Willkommen bei Logigator',
            text: 'Lass uns in etwa einer Minute eine funktionierende Schaltung bauen. Du kannst jederzeit überspringen.'
          },
          moveAround: {
            title: 'Navigieren',
            textDesktop:
              'Scrollen zum Zoomen, mit rechter oder mittlerer Maustaste ziehen zum Schwenken.',
            textCompact:
              'Spreizen zum Zoomen, mit zwei Fingern ziehen zum Schwenken.'
          },
          placeAnd: {
            title: 'Platziere ein UND-Gatter',
            textDesktop:
              'Finde <strong>UND</strong> in der Komponentenliste links und klicke dann auf die Arbeitsfläche, um es abzulegen.',
            textCompact:
              'Tippe auf <strong>+</strong>, um deine Bausteine zu öffnen, wähle <strong>UND</strong> und tippe dann auf die Arbeitsfläche, um es abzulegen.',
            nudge:
              'Das ist kein UND-Gatter. Wähle für diesen Schritt <strong>UND</strong>. Mit dem Radiergummi entfernst du das andere Bauteil.'
          },
          addSwitches: {
            title: 'Füge zwei Schalter hinzu',
            textDesktop:
              'Platziere nun zwei <strong>Schalter</strong> als Eingänge links vom Gatter. ({{placed}} von {{total}} platziert)',
            textCompact:
              'Tippe auf <strong>+</strong>, wähle einen <strong>Schalter</strong> und tippe dann links vom Gatter auf die Arbeitsfläche. Platziere zwei. ({{placed}} von {{total}} platziert)'
          },
          addLed: {
            title: 'Füge eine LED hinzu',
            textDesktop:
              'Platziere eine <strong>LED</strong> rechts vom Gatter. Sie zeigt den Ausgang des Gatters.',
            textCompact:
              'Tippe auf <strong>+</strong>, wähle die <strong>LED</strong> und tippe dann rechts vom Gatter. Sie zeigt den Ausgang des Gatters.'
          },
          wireUp: {
            title: 'Verdrahte es',
            text: 'Wechsle zum <strong>Leitungswerkzeug</strong> und ziehe von jedem Schalter zu den Eingängen des Gatters und dann vom Ausgang des Gatters zur LED.'
          },
          startSim: {
            title: 'Starte die Simulation',
            text: 'Drücke <strong>Start</strong>, um deine Schaltung laufen zu lassen. Während sie läuft, ist die Bearbeitung gesperrt.'
          },
          flipSwitch: {
            title: 'Betätige einen Schalter',
            textDesktop:
              'Klicke einen Schalter, um ihn umzuschalten. Schalte <strong>beide</strong> ein und beobachte, wie die LED aufleuchtet.',
            textCompact:
              'Tippe einen Schalter, um ihn umzuschalten. Schalte <strong>beide</strong> ein und beobachte, wie die LED aufleuchtet.'
          },
          complete: {
            title: 'Deine Schaltung funktioniert',
            textDesktop:
              'Die LED leuchtet nur, solange beide Schalter an sind: Ein UND-Gatter gibt nur HIGH aus, wenn alle Eingänge HIGH sind.<br><br>Um dieses Tutorial noch einmal zu machen, wähle „Tutorial starten“ im Menü <strong>Hilfe</strong>. Dort findest du auch die Dokumentation.',
            textCompact:
              'Die LED leuchtet nur, solange beide Schalter an sind: Ein UND-Gatter gibt nur HIGH aus, wenn alle Eingänge HIGH sind.<br><br>Um dieses Tutorial noch einmal zu machen, wähle „Tutorial starten“ im <strong>Menü</strong>. Dort findest du auch die Dokumentation.'
          }
        }
      }
    }
  }
};

export default de;
