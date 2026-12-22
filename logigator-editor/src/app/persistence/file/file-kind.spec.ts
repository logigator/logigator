import { describe, expect, it } from 'vitest';
import { encodeLgix } from '@logigator/core';
import { fileKind, type FileKind } from './file-kind';

describe('fileKind', () => {
  const texts: [string, FileKind][] = [
    ['', 'empty'],
    [' \n', 'empty'],
    ['{"version":2,"name":"A","components":[],"wires":""}', 'circuit-json'],
    ['\ufeff{"project":{"elements":[]}}', 'circuit-json'],
    ['{"version":2,"components":[{"t":1', 'circuit-json'],
    ['{"dumpVersion":1,"project":{"version":2}}', 'report-dump'],
    ['{"name":"package","version":"1.0.0"}', 'json'],
    ['[1,2', 'json'],
    ['null', 'json'],
    [
      '<?xml version="1.0"?>\n<project source="3.8.0" version="1.0">',
      'logisim'
    ],
    ['<?xml version="1.0"?><circuit></circuit>', 'xml'],
    ['<!DOCTYPE html><html></html>', 'html'],
    ['$ 1 0.000005 10.2 50 5 50', 'text'],
    ['42', 'text']
  ];
  for (const [text, kind] of texts) {
    it(`calls ${JSON.stringify(text)} ${kind}`, () => {
      expect(fileKind(new TextEncoder().encode(text))).toBe(kind);
    });
  }

  it('knows binary files by their first bytes', async () => {
    const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a];
    expect(fileKind(new Uint8Array(png))).toBe('image');
    expect(fileKind(new Uint8Array([0x50, 0x4b, 3, 4, 20]))).toBe('archive');
    expect(fileKind(new Uint8Array([0xc3, 0x28, 0xff]))).toBe('binary');
    expect(fileKind(new Uint8Array([65, 0, 66, 0]))).toBe('binary');
    expect(fileKind(await encodeLgix('{}'))).toBe('lgix');
  });
});
