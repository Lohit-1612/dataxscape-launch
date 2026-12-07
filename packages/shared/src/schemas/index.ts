export function isValidBase64DataUrl(value: unknown): value is string {
  return typeof value === 'string' && /^data:([^;]+);base64,(.+)$/.test(value);
}

export function isNonEmptyObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
