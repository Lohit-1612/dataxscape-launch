export function parseJsonBody<T = any>(req: any): T | undefined {
  let body = req.body;
  if (typeof body === 'string' && body.trim().length > 0) {
    body = JSON.parse(body);
  }
  return body as T;
}
