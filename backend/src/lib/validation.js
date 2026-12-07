import { AppError } from "./errors.js";
export async function readJson(request, maxBytes = 32_768) {
  const type = request.headers.get("content-type") || "";
  if (!type.toLowerCase().includes("application/json")) throw new AppError("content_type", "درخواست باید JSON باشد", 415);
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > maxBytes) throw new AppError("payload_too_large", "حجم درخواست بیش از حد مجاز است", 413);
  try { return JSON.parse(raw); } catch { throw new AppError("invalid_json", "ساختار JSON معتبر نیست", 400); }
}
export function requiredString(value, field, max = 180) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > max)
    throw new AppError("validation_error", `مقدار ${field} معتبر نیست`, 422);
  return value.trim();
}
export function optionalNumber(value, field, min = 0) {
  if (value === undefined || value === null || value === "") return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < min) throw new AppError("validation_error", `مقدار ${field} معتبر نیست`, 422);
  return n;
}
