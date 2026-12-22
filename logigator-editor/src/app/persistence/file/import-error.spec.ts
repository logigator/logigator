import { describe, expect, it } from 'vitest';
import { InvalidFileError, UnsupportedVersionError } from '@logigator/core';
import { ImportError, toImportError } from './import-error';

const invalid = new InvalidFileError('Malformed JSON');
const unsupported = new UnsupportedVersionError(9, 2);

function failure(err: Error, json: string | null): string | undefined {
  const result = toImportError(err, json);
  return result instanceof ImportError ? result.failure : undefined;
}

describe('toImportError', () => {
  it('calls a file without a circuit foreign', () => {
    for (const text of [
      '',
      'just some text',
      '<?xml version="1.0"?><project source="2.7.1"></project>',
      '[1, 2]',
      'null',
      '{"name":"my-package","version":"1.0.0"}',
      '{"project":{"title":"Notes"}}',
      '{"project":null}',
      // Another simulator's file, whose wires are a list.
      '{"version":2,"components":[],"wires":[{"from":1,"to":2}]}'
    ]) {
      expect(failure(invalid, text), text).toBe('foreign');
    }
  });

  it('does not take a version number alone for a newer circuit', () => {
    const sourceMap = '{"version":3,"sources":[],"mappings":""}';
    expect(failure(unsupported, sourceMap)).toBe('foreign');
  });

  it('calls a circuit of a later version newer', () => {
    const text = '{"version":9,"name":"A","components":{},"wires":""}';
    expect(failure(unsupported, text)).toBe('newer');
    expect(failure(unsupported, null)).toBe('newer');
  });

  it('calls a circuit that is cut off or malformed damaged', () => {
    for (const text of [
      '{"version":2,"name":"A","components":[{"t":1,"x":[1,2',
      '{"project":{"name":"A","elements":[{"t":1,"p',
      '{"version":2,"name":"A","components":"none","wires":""}',
      '{"project":{"elements":[{}]}}'
    ]) {
      expect(failure(invalid, text), text).toBe('damaged');
    }
    expect(failure(invalid, null)).toBe('damaged');
  });

  it('leaves an error that says nothing about the file alone', () => {
    const error = new DOMException('full', 'QuotaExceededError');
    expect(toImportError(error, '{}')).toBe(error);
  });
});
