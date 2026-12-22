import 'vitest-canvas-mock';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

// The simulation engine's WASM binary, for specs that run the real engine
// (`src/testing/sim-engine.ts`). The spec bundles carry their own copy of the
// engine's JS glue, so the bytes cross over on a global rather than through a
// shared module.
(globalThis as { __LOGIGATOR_SIM_WASM__?: Uint8Array }).__LOGIGATOR_SIM_WASM__ =
  readFileSync(
    createRequire(import.meta.url).resolve(
      '@logigator/sim/wasm/sim_wasm_bg.wasm'
    )
  );

// jsdom lacks ResizeObserver, which BoardComponent uses to re-measure the
// canvas. A no-op stub keeps board instantiation from throwing in tests.
if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class {
    observe(): void {
      /* empty */
    }
    unobserve(): void {
      /* empty */
    }
    disconnect(): void {
      /* empty */
    }
  } as unknown as typeof ResizeObserver;
}

// No media query matches by default. jsdom evaluates them against its 1024px
// window, which is the compact breakpoint, while specs expect the desktop
// layout. Specs that need specific results override window.matchMedia themselves.
if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) =>
      ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {
          /* empty */
        },
        removeListener: () => {
          /* empty */
        },
        addEventListener: () => {
          /* empty */
        },
        removeEventListener: () => {
          /* empty */
        },
        dispatchEvent: () => false
      }) as unknown as MediaQueryList
  });
}

// Pointer capture throws for a pointer that is not active, and one dispatched by
// a spec never is.
if (typeof Element !== 'undefined') {
  Element.prototype.setPointerCapture = () => {
    /* empty */
  };
  Element.prototype.releasePointerCapture = () => {
    /* empty */
  };
}

// jsdom implements neither the FontFace constructor nor document.fonts, so
// PixiJS's loadWebFont parser (AssetsService.init -> Assets.load('Roboto'))
// takes its unsupported branch and warns. Provide a no-op FontFace + font set
// so the loader follows its success path silently.
if (typeof globalThis.FontFace === 'undefined') {
  globalThis.FontFace = class {
    readonly family: string;
    constructor(family: string) {
      this.family = family;
    }
    load(): Promise<this> {
      return Promise.resolve(this);
    }
  } as unknown as typeof FontFace;
}
if (typeof document !== 'undefined' && !document.fonts) {
  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: {
      add: () => {
        /* empty */
      },
      delete: () => {
        /* empty */
      },
      has: () => false
    }
  });
}
