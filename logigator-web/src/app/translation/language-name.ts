/**
 * A language's name in `displayLanguage`, by `Intl`. Falls back to the code
 * for one `Intl` cannot name or will not take.
 */
export function languageName(code: string, displayLanguage: string): string {
  try {
    return (
      new Intl.DisplayNames([displayLanguage], { type: 'language' }).of(code) ??
      code
    );
  } catch {
    return code;
  }
}
