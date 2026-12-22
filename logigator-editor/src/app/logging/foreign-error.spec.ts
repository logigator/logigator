import { describe, expect, it } from 'vitest';
import { isForeignError } from './foreign-error';

const BASE = 'https://logigator.com/editor/';

function errorWith(
  stack: string | undefined,
  message = 'x is undefined'
): Error {
  const error = new TypeError(message);
  Object.defineProperty(error, 'stack', { value: stack });
  return error;
}

/** What Angular's window listener makes of an event without an `error`. */
function wrappedEvent(init: ErrorEventInit): Error {
  const error = new Error(init.message, {
    cause: new ErrorEvent('error', init)
  });
  // Angular creates it, so its stack is the editor's.
  error.stack = `Error: ${init.message}
    at r (https://logigator.com/editor/chunk-B4GZ1K9T.js:3:99)`;
  return error;
}

describe('isForeignError', () => {
  describe('keeps an error of the editor', () => {
    const own: Record<string, string> = {
      'in Chrome': `TypeError: x is undefined
    at e.draw (https://logigator.com/editor/main-7QKX2LPD.js:12:3456)
    at https://logigator.com/editor/chunk-B4GZ1K9T.js:3:99
    at new Promise (<anonymous>)`,
      'in Safari': `draw@https://logigator.com/editor/main-7QKX2LPD.js:12:3456
@https://logigator.com/editor/chunk-B4GZ1K9T.js:3:99
forEach@[native code]`,
      'in Firefox': `draw@https://logigator.com/editor/main-7QKX2LPD.js:12:3456
async*open@https://logigator.com/editor/main-7QKX2LPD.js:4:17
`,
      'in a lazy chunk alone': `TypeError: x is undefined
    at https://logigator.com/editor/chunk-B4GZ1K9T.js:3:99`,
      'in the worker': `RuntimeError: unreachable
    at wasm://wasm/00c2a1be:wasm-function[41]:0x3f21
    at self.onmessage (https://logigator.com/editor/worker-MZ81QXTC.js:1:2048)`,
      'called through an extension': `TypeError: x is undefined
    at wrapped (chrome-extension://abcdefghijklmnop/inject.js:1:20)
    at e.draw (https://logigator.com/editor/main-7QKX2LPD.js:12:3456)`
    };
    for (const [where, stack] of Object.entries(own)) {
      it(where, () => {
        expect(isForeignError(errorWith(stack), BASE)).toBe(false);
      });
    }

    it('on the dev server', () => {
      const stack = `TypeError: x is undefined
    at _Project.add (http://localhost:4200/editor/@fs/home/me/.angular/cache/vite/deps/pixi__js.js?v=1a2b3c4d:120:7)`;
      expect(
        isForeignError(errorWith(stack), 'http://localhost:4200/editor/')
      ).toBe(false);
    });

    it('without a stack, or with one that names no place', () => {
      for (const stack of [
        undefined,
        '',
        'TypeError: x is undefined',
        'TypeError: x is undefined\n    at Array.forEach (<anonymous>)',
        'forEach@[native code]'
      ]) {
        expect(isForeignError(errorWith(stack), BASE), stack).toBe(false);
      }
      for (const thrown of ['a string', undefined, null, { code: 1 }]) {
        expect(isForeignError(thrown, BASE)).toBe(false);
      }
    });

    it('whose message ends like a place', () => {
      const message = 'Unexpected token at https://example.com/data:3:14';
      expect(
        isForeignError(errorWith(`SyntaxError: ${message}`, message), BASE)
      ).toBe(false);
    });

    it('that the browser reported with the address of the page', () => {
      expect(
        isForeignError(
          wrappedEvent({
            message: 'ResizeObserver loop completed',
            filename: 'https://logigator.com/editor/local/1'
          }),
          BASE
        )
      ).toBe(false);
    });
  });

  describe('recognizes', () => {
    it('an error whose details the browser hides', () => {
      expect(
        isForeignError(wrappedEvent({ message: 'Script error.' }), BASE)
      ).toBe(true);
    });

    const foreign: Record<string, string> = {
      'a Chrome extension': `TypeError: x is undefined
    at chrome-extension://abcdefghijklmnop/inject.js:1:20`,
      'a Safari extension':
        'sendMessage@webkit-masked-url://hidden/:14:1201\n@webkit-masked-url://hidden/:2:7',
      'a Firefox extension': 'run@moz-extension://0b1c-22/content.js:14:20\n',
      'a script injected without an address': `ReferenceError: U25 is not defined
    at <anonymous>:1:15`,
      'a script injected under the address of the page':
        'walk@https://logigator.com/editor/local/1:41:18\nwalk@https://logigator.com/editor/local/1:41:18',
      'a script of another origin, or of the site': `TypeError: x is undefined
    at a (https://cdn.example.com/editor/main.js:1:1)
    at b (https://logigator.com/main-7QKX2LPD.js:1:1)`
    };
    for (const [what, stack] of Object.entries(foreign)) {
      it(what, () => {
        expect(isForeignError(errorWith(stack), BASE)).toBe(true);
      });
    }
  });
});
