import { requestOtp, verifyOtp } from "./auth/otp.js";
const ALLOWED_ORIGINS = new Set([
  "https://ofogeandishe.ir", "https://www.ofogeandishe.ir",
  "https://ofogheandishe.ir", "https://www.ofogheandishe.ir"
]);
const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", ...headers }
});
const uuid = () => crypto.randomUUID();
const hex = bytes => [...new Uint8Array(bytes)].map(x => x.toString(16).padStart(2, "0")).join("");
const digest = async value => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
const validText = (v, min, max) => typeof v === "string" && v.trim().length >= min && v.trim().length <= max;
const validPhone = v => typeof v === "string" && /^\+[1-9]\d{7,14}$/.test(v);
const boundedInt = (v, fallback, min, max) => { const n = Number.parseInt(v ?? "", 10); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback; };
const cors = request => {
  const origin = request.headers.get("Origin") || "";
  const headers = { Vary: "Origin", "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type,Authorization", "Access-Control-Max-Age": "86400" };
  if (ALLOWED_ORIGINS.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
};
const readBody = async request => { try { return await request.json(); } catch { return null; } };
async function currentUser(request, env) {
  const auth = request.headers.get("Authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (token.length < 24 || token.length > 512) return null;
  return env.DB.prepare("SELECT u.id,u.role,u.status FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>CURRENT_TIMESTAMP AND s.revoked_at IS NULL AND u.status='active' LIMIT 1").bind(await digest(token)).first();
}
const MODULE_SLUGS = {
  steel: ["steel-plate", "steel-rebar", "steel-beam", "steel-pipe", "metal-sheets", "galvanized-sheet"],
  roofing: ["roofing-materials", "metal-sheets", "flashing", "corrugated-sheet", "roof-panels", "tools-equipment"],
  producers: ["services", "jobs", "tools-equipment", "producer-support", "production-jobs", "producer-equipment"]
};
export default {
  async fetch(request, env) {
    const headers = cors(request);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const url = new URL(request.url), path = url.pathname;
    try {
      if (path === "/health" && request.method === "GET") {
        const row = await env.DB.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE type='table' AND name NOT LIKE '_cf_%'").first();
        return json({ service: "bazar-ahan-api", version: "0.9.6", status: "ok", database: "connected", application_tables: row.n, media_storage: "not_configured" }, 200, headers);
      }
      if (path === "/api/market/v1/modules" && request.method === "GET") {
        const { results = [] } = await env.DB.prepare("SELECT module_key,title,description,entry_url,api_base,icon_key,sort_order,integration_version FROM market_modules WHERE is_active=1 ORDER BY sort_order,module_key").all();
        return json({ items: results, count: results.length }, 200, headers);
      }
      if (path === "/api/market/v1/categories" && request.method === "GET") {
        const module = (url.searchParams.get("module") || "").trim();
        if (module && !Object.hasOwn(MODULE_SLUGS, module)) return json({ error: "invalid_module" }, 400, headers);
        const slugs = MODULE_SLUGS[module];
        let sql = "SELECT id,parent_id,slug,title,description,sort_order FROM categories WHERE is_active=1";
        const args = [];
        if (slugs) { sql += ` AND slug IN (${slugs.map(() => "?").join(",")})`; args.push(...slugs); }
        sql += " ORDER BY sort_order,id";
        const { results = [] } = await env.DB.prepare(sql).bind(...args).all();
        return json({ items: results, count: results.length, module: module || "all" }, 200, headers);
      }
      if (path === "/api/market/v1/listings" && request.method === "GET") {
        const q = (url.searchParams.get("q") || "").trim().slice(0, 100);
        const category = url.searchParams.get("category"), module = (url.searchParams.get("module") || "").trim();
        const kind = url.searchParams.get("kind"), page = boundedInt(url.searchParams.get("page"), 1, 1, 10000), limit = boundedInt(url.searchParams.get("limit"), 20, 1, 50);
        if (module && !Object.hasOwn(MODULE_SLUGS, module)) return json({ error: "invalid_module" }, 400, headers);
        const where = ["l.status='published'"], args = [];
        if (q) { where.push("(l.title LIKE ? OR l.description LIKE ?)"); args.push(`%${q}%`, `%${q}%`); }
        if (category) { where.push("l.category_id=?"); args.push(category); }
        const slugs = MODULE_SLUGS[module];
        if (slugs) { where.push(`c.slug IN (${slugs.map(() => "?").join(",")})`); args.push(...slugs); }
        if (kind === "product") where.push("l.listing_type IN ('sell','buy')");
        else if (["service", "job"].includes(kind)) { where.push("l.listing_type=?"); args.push(kind); }
        const sql = "SELECT l.id,l.category_id,c.title AS category_title,l.title,l.description,l.listing_type,l.price_amount,l.price_currency,l.province,l.city,l.contact_visibility,l.created_at FROM listings l JOIN categories c ON c.id=l.category_id WHERE " + where.join(" AND ") + " ORDER BY l.created_at DESC LIMIT ? OFFSET ?";
        const { results = [] } = await env.DB.prepare(sql).bind(...args, limit, (page - 1) * limit).all();
        return json({ items: results, page, limit, count: results.length, module: module || "all" }, 200, headers);
      }
      if (path === "/api/market/v1/auth/otp/request" && request.method === "POST") {
        const response = await requestOtp(request, env);
        return new Response(response.body, { status: response.status, headers: { ...Object.fromEntries(response.headers), ...headers } });
      }
      if (path === "/api/market/v1/auth/otp/verify" && request.method === "POST") {
        const response = await verifyOtp(request, env);
        return new Response(response.body, { status: response.status, headers: { ...Object.fromEntries(response.headers), ...headers } });
      }
      if (path === "/api/market/v1/registration-requests" && request.method === "POST") {
        const body = await readBody(request);
        if (!body || !validPhone(body.phone) || !validText(body.displayName, 2, 100)) return json({ error: "invalid_registration", message: "شماره تلفن باید با کد کشور و نام معتبر وارد شود." }, 400, headers);
        const existing = await env.DB.prepare("SELECT id,status FROM users WHERE phone_e164=?").bind(body.phone).first();
        if (existing) return json({ error: "phone_already_registered", status: existing.status }, 409, headers);
        const userId = uuid(), requestId = uuid();
        await env.DB.batch([
          env.DB.prepare("INSERT INTO users(id,phone_e164,display_name,role,status) VALUES(?,?,?,'member','pending')").bind(userId, body.phone, body.displayName.trim()),
          env.DB.prepare("INSERT INTO phone_verification_requests(id,phone_e164,user_id,verification_method,status) VALUES(?,?,?,'manual_review','pending')").bind(requestId, body.phone, userId)
        ]);
        return json({ requestId, status: "pending_review", message: "درخواست ثبت شد و پس از بررسی مدیر نتیجه اعلام می‌شود." }, 201, headers);
      }
      if (path === "/api/market/v1/listings" && request.method === "POST") {
        const user = await currentUser(request, env);
        if (!user) return json({ error: "unauthorized", message: "برای ثبت آگهی باید نشست معتبر حساب فعال داشته باشید." }, 401, headers);
        const body = await readBody(request);
        const kinds = ["sell", "buy", "service", "job"];
        if (!body || !validText(body.categoryId, 2, 100) || !validText(body.title, 4, 240) || !kinds.includes(body.listingType)) return json({ error: "invalid_listing" }, 400, headers);
        const category = await env.DB.prepare("SELECT id,slug FROM categories WHERE id=? AND is_active=1").bind(body.categoryId).first();
        if (!category) return json({ error: "invalid_category" }, 400, headers);
        const module = typeof body.module === "string" ? body.module : "steel";
        const allowedSlugs = MODULE_SLUGS[module];
        if (!allowedSlugs) return json({ error: "invalid_module" }, 400, headers);
        if (!allowedSlugs.includes(category.slug)) return json({ error: "category_module_mismatch" }, 400, headers);
        const price = body.priceAmount == null || body.priceAmount === "" ? null : Number(body.priceAmount);
        if (price !== null && (!Number.isSafeInteger(price) || price < 0)) return json({ error: "invalid_price" }, 400, headers);
        const id = uuid();
        const listingStatement = env.DB.prepare("INSERT INTO listings(id,owner_user_id,category_id,title,description,listing_type,price_amount,price_currency,province,city,contact_visibility,status) VALUES(?,?,?,?,?,?,?,?,?,?,?,'pending')")
          .bind(id, user.id, body.categoryId, body.title.trim(), typeof body.description === "string" ? body.description.slice(0, 8000) : "", body.listingType, price, "IRR", typeof body.province === "string" ? body.province.slice(0, 80) : null, typeof body.city === "string" ? body.city.slice(0, 80) : null, ["private", "masked", "public"].includes(body.contactVisibility) ? body.contactVisibility : "private");
        const auditStatement = env.DB.prepare("INSERT INTO admin_audit_log(id,actor_user_id,action,target_type,target_id,details_json) VALUES(?,?,?,?,?,?)")
          .bind(uuid(), user.id, "listing.created", "listing", id, JSON.stringify({ status: "pending", module }));
        await env.DB.batch([listingStatement, auditStatement]);
        return json({ listing: { id, status: "pending" }, message: "آگهی برای بررسی مدیر ثبت شد." }, 201, headers);
      }
      if (path === "/api/market/v1/my/listings" && request.method === "GET") {
        const user = await currentUser(request, env);
        if (!user) return json({ error: "unauthorized" }, 401, headers);
        const { results = [] } = await env.DB.prepare("SELECT l.id,l.title,l.description,l.listing_type,l.status,l.city,l.created_at,c.title AS category_title FROM listings l JOIN categories c ON c.id=l.category_id WHERE l.owner_user_id=? ORDER BY l.created_at DESC LIMIT 100").bind(user.id).all();
        return json({ items: results, count: results.length }, 200, headers);
      }
      return json({ error: "not_found" }, 404, headers);
    } catch (error) {
      console.error("bazar_ahan_api_error", error);
      return json({ error: "internal_error", requestId: uuid() }, 500, headers);
    }
  }
};
