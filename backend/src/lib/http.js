export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", ...headers } });

export function corsHeaders(origin, allowedOrigins = []) {
  const allowed = allowedOrigins.includes(origin) ? origin : "";
  return {
    "access-control-allow-origin": allowed,
    "access-control-allow-methods": "GET,POST,PATCH,DELETE,OPTIONS",
    "access-control-allow-headers": "authorization,content-type,x-request-id",
    "access-control-max-age": "86400",
    "vary": "Origin",
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin"
  };
}
export function requestId(request) {
  return request.headers.get("x-request-id") || crypto.randomUUID();
}
