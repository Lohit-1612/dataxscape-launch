export async function apiGet<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`GET ${url} failed (${res.status})`);
  }
  return (await res.json()) as T;
}

export async function apiPost<T, B = unknown>(url: string, body?: B): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  if (!res.ok) {
    throw new Error(`POST ${url} failed (${res.status})`);
  }
  return (await res.json()) as T;
}
