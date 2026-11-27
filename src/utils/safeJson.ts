/**
 * Safe JSON parsing utility for SQLite persisted JSON columns and local settings.
 * Prevents corrupted or partially-migrated JSON fields from crashing runtime views.
 */
export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    return fallback;
  }
  try {
    const parsed = JSON.parse(raw);
    return parsed === undefined || parsed === null ? fallback : (parsed as T);
  } catch {
    return fallback;
  }
}
