export function isValidBase64Image(value: unknown): value is string {
  return typeof value === 'string' && /^data:([^;]+);base64,(.+)$/.test(value);
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}
