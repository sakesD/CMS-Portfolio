/**
 * Helper utilities for SQLite JSON handling.
 * SQLite stores JSON as strings, so we need to serialize/deserialize.
 */

export function jsonParse(value: any): any {
  if (value === null || value === undefined) return {};
  if (typeof value === 'object') return value; // Already parsed
  try {
    return JSON.parse(value);
  } catch {
    return {};
  }
}

export function jsonStringify(value: any): string {
  if (typeof value === 'string') return value;
  return JSON.stringify(value || {});
}

/**
 * Parse JSON fields in a record (or array of records).
 * Specify which fields to parse.
 */
export function parseJsonFields<T extends Record<string, any>>(
  record: T,
  fields: string[],
): T {
  if (!record) return record;
  const result: any = { ...record };
  for (const field of fields) {
    if (field in result) {
      result[field] = jsonParse(result[field]);
    }
  }
  return result as T;
}

export function parseJsonFieldsArray<T extends Record<string, any>>(
  records: T[],
  fields: string[],
): T[] {
  return records.map((r) => parseJsonFields(r, fields));
}
