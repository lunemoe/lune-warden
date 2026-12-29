// Reject cleartext writes before dispatch. Keep local development on loopback usable.
export function requireHttps(request: Request): Response | null {
  const url = new URL(request.url);
  if (url.protocol !== 'http:' || ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) return null;
  const headers = new Headers({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('HTTPS required', { status: 403, headers });
  }
  url.protocol = 'https:';
  headers.set('Location', url.href);
  return new Response(null, { status: 308, headers });
}
