export class AppError extends Error {
  constructor(code, message, status = 400) {
    super(message); this.name = "AppError"; this.code = code; this.status = status;
  }
}
export function errorResponse(error, headers = {}) {
  const status = Number.isInteger(error?.status) ? error.status : 500;
  const code = error?.code || "internal_error";
  return new Response(JSON.stringify({ error: code, message: status === 500 ? "خطای داخلی سامانه" : error.message }), {
    status, headers: { "content-type": "application/json; charset=utf-8", ...headers }
  });
}
