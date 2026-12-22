import { InvalidFileError, UnsupportedVersionError } from '@logigator/core';

/**
 * Why a chosen file cannot be opened:
 * - `'foreign'`: it holds no Logigator circuit.
 * - `'damaged'`: it holds one, but not all of it is readable.
 * - `'newer'`: a newer version of the editor wrote it.
 */
export type ImportFailure = 'foreign' | 'damaged' | 'newer';

/** A chosen file could not be read. Keeps the message of its cause. */
export class ImportError extends Error {
  constructor(
    public readonly failure: ImportFailure,
    cause: Error
  ) {
    super(cause.message, { cause });
    this.name = 'ImportError';
  }
}

/**
 * Explains why reading a file failed, `json` being its text, or `null` for an
 * `.lgix` container, which only the editor writes. An error that says nothing
 * about the file comes back as it is.
 */
export function toImportError(err: unknown, json: string | null): unknown {
  const newer = err instanceof UnsupportedVersionError;
  if (!newer && !(err instanceof InvalidFileError)) return err;
  if (json !== null && !looksLikeCircuit(json)) {
    return new ImportError('foreign', err);
  }
  return new ImportError(newer ? 'newer' : 'damaged', err);
}

/** Whether `json` is, or was before it was cut off, a circuit document. */
export function looksLikeCircuit(json: string): boolean {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return (
      /^\s*\{/.test(json) &&
      (/"version"\s*:\s*\d/.test(json) || /"project"\s*:/.test(json)) &&
      /"(?:components|elements)"\s*:/.test(json)
    );
  }
  return isCircuitDocument(data);
}

/**
 * Whether parsed JSON has the outline of a circuit document of any version. A
 * version number alone proves nothing, since much other JSON carries one.
 */
export function isCircuitDocument(data: unknown): boolean {
  if (typeof data !== 'object' || data === null) return false;
  const { version, components, wires, project } = data as Record<
    string,
    unknown
  >;
  if (Number.isInteger(version)) {
    return (
      (components !== undefined || wires !== undefined) &&
      (wires === undefined || typeof wires === 'string')
    );
  }
  return Array.isArray((project as { elements?: unknown } | null)?.elements);
}
