/** One translation namespace as a flat key → string map. */
export type Messages = Record<string, string>;

/**
 * Tiny i18next-compatible lookup for client components, so the i18next runtime stays on the server.
 * Supports {{var}} interpolation and `_one`/`_other` plurals (enough for en/es).
 */
export function createT(messages: Messages) {
  return (key: string, vars: Record<string, string | number> = {}) => {
    const plural = typeof vars.count === 'number' ? messages[`${key}_${vars.count === 1 ? 'one' : 'other'}`] : undefined;
    const str = plural ?? messages[key] ?? key;
    return str.replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  };
}
