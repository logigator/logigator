import { hasLgixMagic } from '@logigator/core';
import { isCircuitDocument, looksLikeCircuit } from './import-error';

/**
 * What a file whose import failed appears to be. A closed set, so analytics
 * learns what people try to open without a file's name or content.
 */
export type FileKind =
  | 'lgix'
  | 'circuit-json'
  | 'report-dump'
  | 'json'
  | 'logisim'
  | 'html'
  | 'xml'
  | 'image'
  | 'pdf'
  | 'archive'
  | 'text'
  | 'binary'
  | 'empty';

const SIGNATURES: readonly (readonly [string, FileKind])[] = [
  ['\x89PNG', 'image'],
  ['\xff\xd8\xff', 'image'],
  ['GIF8', 'image'],
  ['RIFF', 'image'],
  ['%PDF', 'pdf'],
  ['PK\x03\x04', 'archive'],
  ['\x1f\x8b', 'archive'],
  ['Rar!', 'archive'],
  ['7z\xbc\xaf', 'archive']
];

export function fileKind(bytes: Uint8Array): FileKind {
  if (hasLgixMagic(bytes)) return 'lgix';
  const start = String.fromCharCode(...bytes.subarray(0, 4));
  const signature = SIGNATURES.find(([magic]) => start.startsWith(magic));
  if (signature) return signature[1];

  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes).trim();
  } catch {
    return 'binary';
  }
  if (text === '') return 'empty';
  if (text.includes('\0')) return 'binary';
  if (text.startsWith('<')) return markupKind(text);

  try {
    return jsonKind(JSON.parse(text));
  } catch {
    if (looksLikeCircuit(text)) return 'circuit-json';
    return /^[{[]/.test(text) ? 'json' : 'text';
  }
}

function markupKind(text: string): FileKind {
  if (/^<(?:!doctype html|html)\b/i.test(text)) return 'html';
  // Logisim's own `.circ`, and what its forks save.
  return /<project\b[^>]*\bsource=/.test(text) ? 'logisim' : 'xml';
}

function jsonKind(data: unknown): FileKind {
  if (isCircuitDocument(data)) return 'circuit-json';
  if (typeof data === 'object' && data !== null && 'dumpVersion' in data) {
    return 'report-dump';
  }
  // A bare number or string is JSON only by accident.
  return typeof data === 'object' ? 'json' : 'text';
}
