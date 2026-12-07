/**
 * Authentication integration contract.
 * Adapter must validate an opaque session against the existing Ofogh Andishe identity
 * service or its authoritative D1 session table. Never trust user IDs supplied by clients.
 */
import { AppError } from "./errors.js";
export async function requireIdentity(request, env) {
  const header = request.headers.get("authorization") || "";
  const match = /^Bearer ([A-Za-z0-9._~-]{20,4096})$/.exec(header);
  if (!match) throw new AppError("unauthorized", "ورود معتبر لازم است", 401);
  if (typeof env.AUTH_VALIDATE_SESSION !== "function")
    throw new AppError("auth_not_configured", "اتصال احراز هویت هنوز پیکربندی نشده است", 503);
  const identity = await env.AUTH_VALIDATE_SESSION(match[1]);
  if (!identity?.userId || identity.status !== "active")
    throw new AppError("unauthorized", "نشست معتبر نیست یا منقضی شده است", 401);
  return { userId: identity.userId, roles: identity.roles || [] };
}
