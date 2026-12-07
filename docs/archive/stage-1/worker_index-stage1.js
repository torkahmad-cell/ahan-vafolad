const allowedOrigins = new Set(["https://ofogeandishe.ir", "https://www.ofogeandishe.ir"]);
const enc = new TextEncoder();
const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff", "referrer-policy": "no-referrer", ...headers }
});
const digest = async value => [...new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(value)))].map(x => x.toString(16).padStart(2, "0")).join("");
const uuid = () => crypto.randomUUID();
const cors = request => {
  const origin = request.headers.get("Origin");
  const h = { vary: "Origin", "access-control-allow-methods": "GET,POST,PATCH,OPTIONS", "access-control-allow-headers": "content-type,authorization" };
  if (origin && allowedOrigins.has(origin)) { h["access-control-allow-origin"] = origin; h["access-control-allow-credentials"] = "true"; }
  return h;
};
const readBody = async request => { try { return await request.json(); } catch { return null; } };
async function currentUser(request, env) {
  const header = request.headers.get("Authorization") || "";
  if (!header.startsWith("Bearer ")) return null;
  const token = header.slice(7);
  if (token.length < 40 || token.length > 200) return null;
  return env.DB.prepare("SELECT s.id AS session_id,u.id,u.email,u.display_name,u.status FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>CURRENT_TIMESTAMP AND u.status='active' LIMIT 1").bind(await digest(token)).first();
}
async function businessRole(env, businessId, userId) {
  return env.DB.prepare("SELECT member_role FROM market_business_members WHERE business_id=? AND user_id=? AND status='active' LIMIT 1").bind(businessId, userId).first();
}
async function audit(env, actor, event, targetType, targetId, outcome = "success", metadata = {}) {
  await env.DB.prepare("INSERT INTO market_audit_events(id,actor_user_id,event_type,target_type,target_id,outcome,metadata_json) VALUES(?,?,?,?,?,?,?)")
    .bind(uuid(), actor || null, event, targetType || null, targetId || null, outcome, JSON.stringify(metadata)).run();
}
function validText(v, min, max) { return typeof v === "string" && v.trim().length >= min && v.trim().length <= max; }

export default {
  async fetch(request, env) {
    const headers = cors(request);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const url = new URL(request.url);
    const path = url.pathname;
    try {
      if (path === "/health" && request.method === "GET") {
        const db = await env.DB.prepare("SELECT COUNT(*) AS n FROM market_schema_migrations").first();
        return json({ service: "bazar-ahan-market-api", version: "0.1.0", database: "connected", market_schema_migrations: db.n }, 200, headers);
      }
      if (path === "/api/market/v1/categories" && request.method === "GET") {
        const { results = [] } = await env.DB.prepare("SELECT id,parent_id,code,name_fa,market_path,sort_order FROM market_categories WHERE is_active=1 ORDER BY sort_order,id").all();
        return json({ items: results, count: results.length }, 200, headers);
      }
      if (path === "/api/market/v1/listings" && request.method === "GET") {
        const q = (url.searchParams.get("q") || "").trim().slice(0, 100);
        const category = url.searchParams.get("category");
        const kind = url.searchParams.get("kind");
        const page = Math.max(1, Math.min(10000, Number(url.searchParams.get("page") || 1)));
        const limit = Math.max(1, Math.min(50, Number(url.searchParams.get("limit") || 20)));
        const where = ["l.status='published'"];
        const binds = [];
        if (q) { where.push("(l.title LIKE ? OR l.description LIKE ?)"); binds.push(`%${q}%`, `%${q}%`); }
        if (category) { where.push("l.category_id=?"); binds.push(category); }
        if (["product","service","job","worker","contractor"].includes(kind)) { where.push("l.listing_kind=?"); binds.push(kind); }
        const sql = `SELECT l.id,l.listing_kind,l.title,l.description,l.specifications_json,l.quantity,l.quantity_unit,l.price_amount_minor,l.currency_code,l.price_basis,l.city,l.region,l.country_code,l.published_at,c.name_fa AS category_name,b.display_name AS business_name FROM market_listings l JOIN market_categories c ON c.id=l.category_id JOIN market_businesses b ON b.id=l.business_id WHERE ${where.join(" AND ")} ORDER BY l.published_at DESC,l.id DESC LIMIT ? OFFSET ?`;
        const { results = [] } = await env.DB.prepare(sql).bind(...binds, limit, (page - 1) * limit).all();
        return json({ items: results, page, limit, count: results.length }, 200, headers);
      }
      if (path === "/api/market/v1/businesses" && request.method === "POST") {
        const user = await currentUser(request, env); if (!user) return json({ error: "unauthorized" }, 401, headers);
        const body = await readBody(request);
        if (!body || !validText(body.legalName, 2, 240) || !validText(body.displayName, 2, 180)) return json({ error: "invalid_business" }, 400, headers);
        const allowed = ["company","shop","manufacturer","contractor","individual","carrier"];
        const type = allowed.includes(body.businessType) ? body.businessType : "company";
        const id = uuid();
        await env.DB.batch([
          env.DB.prepare("INSERT INTO market_businesses(id,owner_user_id,legal_name,display_name,business_type,description,website_url) VALUES(?,?,?,?,?,?,?)").bind(id,user.id,body.legalName.trim(),body.displayName.trim(),type,typeof body.description === "string" ? body.description.slice(0,4000) : "",typeof body.websiteUrl === "string" ? body.websiteUrl.slice(0,500) : null),
          env.DB.prepare("INSERT INTO market_business_members(business_id,user_id,member_role,status) VALUES(?,?,'owner','active')").bind(id,user.id)
        ]);
        await audit(env,user.id,"business.created","business",id);
        return json({ business: { id, displayName: body.displayName.trim(), status: "pending_review" } }, 201, headers);
      }
      if (path === "/api/market/v1/listings" && request.method === "POST") {
        const user = await currentUser(request, env); if (!user) return json({ error: "unauthorized" }, 401, headers);
        const body = await readBody(request);
        if (!body || !validText(body.businessId, 8, 80) || !validText(body.categoryId, 2, 80) || !validText(body.title, 4, 240)) return json({ error: "invalid_listing" }, 400, headers);
        const member = await businessRole(env, body.businessId, user.id);
        if (!member || !["owner","manager","publisher"].includes(member.member_role)) return json({ error: "business_access_denied" }, 403, headers);
        const business = await env.DB.prepare("SELECT status FROM market_businesses WHERE id=?").bind(body.businessId).first();
        if (!business || business.status !== "active") return json({ error: "business_not_approved" }, 409, headers);
        const category = await env.DB.prepare("SELECT id FROM market_categories WHERE id=? AND is_active=1").bind(body.categoryId).first();
        if (!category) return json({ error: "category_not_found" }, 404, headers);
        const kinds = ["product","service","job","worker","contractor"];
        const kind = kinds.includes(body.listingKind) ? body.listingKind : "product";
        const id = uuid();
        await env.DB.prepare("INSERT INTO market_listings(id,business_id,category_id,created_by,listing_kind,title,description,specifications_json,quantity,quantity_unit,price_amount_minor,currency_code,price_basis,city,region,country_code,status) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'pending_review')")
          .bind(id,body.businessId,body.categoryId,user.id,kind,body.title.trim(),typeof body.description === "string" ? body.description.slice(0,8000) : "",JSON.stringify(body.specifications || {}),Number.isFinite(body.quantity) && body.quantity >= 0 ? body.quantity : null,typeof body.quantityUnit === "string" ? body.quantityUnit.slice(0,32) : null,Number.isSafeInteger(body.priceAmountMinor) && body.priceAmountMinor >= 0 ? body.priceAmountMinor : null,typeof body.currencyCode === "string" && /^[A-Z]{3}$/.test(body.currencyCode) ? body.currencyCode : "IRR",["fixed","negotiable","quote_only"].includes(body.priceBasis) ? body.priceBasis : "negotiable",typeof body.city === "string" ? body.city.slice(0,120) : null,typeof body.region === "string" ? body.region.slice(0,120) : null,typeof body.countryCode === "string" && /^[A-Z]{2}$/.test(body.countryCode) ? body.countryCode : "IR").run();
        await audit(env,user.id,"listing.created","listing",id,{status:"pending_review",kind});
        return json({ listing: { id, status: "pending_review" }, message: "آگهی برای بررسی و انتشار ثبت شد." }, 201, headers);
      }
      if (path === "/api/market/v1/trades" && request.method === "POST") {
        const user = await currentUser(request, env); if (!user) return json({ error: "unauthorized" }, 401, headers);
        const body = await readBody(request);
        if (!body || !validText(body.listingId, 8, 80) || !Number.isFinite(body.quantity) || body.quantity <= 0) return json({ error: "invalid_trade" }, 400, headers);
        const listing = await env.DB.prepare("SELECT l.id,l.created_by,l.status,l.currency_code,l.price_amount_minor FROM market_listings l WHERE l.id=?").bind(body.listingId).first();
        if (!listing || listing.status !== "published") return json({ error: "listing_unavailable" }, 404, headers);
        if (listing.created_by === user.id) return json({ error: "self_trade_not_allowed" }, 409, headers);
        const amount = Number.isSafeInteger(body.amountMinor) && body.amountMinor >= 0 ? body.amountMinor : listing.price_amount_minor;
        if (!Number.isSafeInteger(amount) || amount < 0) return json({ error: "price_required" }, 400, headers);
        const id = uuid();
        await env.DB.prepare("INSERT INTO market_trades(id,listing_id,buyer_user_id,seller_user_id,quantity,amount_minor,currency_code,terms_json) VALUES(?,?,?,?,?,?,?,?)")
          .bind(id,listing.id,user.id,listing.created_by,body.quantity,amount,listing.currency_code,JSON.stringify(body.terms || {})).run();
        await audit(env,user.id,"trade.created","trade",id);
        return json({ trade: { id, status: "terms_pending", paymentStatus: "not_started" } }, 201, headers);
      }
      const exceptionMatch = path.match(/^\/api\/market\/v1\/trades\/([a-f0-9-]+)\/exceptions$/i);
      if (exceptionMatch && request.method === "POST") {
        const user = await currentUser(request, env); if (!user) return json({ error: "unauthorized" }, 401, headers);
        const tradeId = exceptionMatch[1];
        const trade = await env.DB.prepare("SELECT id,buyer_user_id,seller_user_id FROM market_trades WHERE id=?").bind(tradeId).first();
        if (!trade || ![trade.buyer_user_id,trade.seller_user_id].includes(user.id)) return json({ error: "trade_not_found" }, 404, headers);
        const body = await readBody(request);
        if (!body || !validText(body.category, 2, 60) || !validText(body.description, 5, 4000)) return json({ error: "invalid_exception" }, 400, headers);
        const id = uuid();
        await env.DB.batch([
          env.DB.prepare("INSERT INTO market_exceptions(id,trade_id,opened_by,category,description,priority) VALUES(?,?,?,?,?,?)").bind(id,tradeId,user.id,body.category,body.description.trim(),["low","normal","high","urgent"].includes(body.priority) ? body.priority : "normal"),
          env.DB.prepare("UPDATE market_trades SET status='exception_open',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(tradeId)
        ]);
        await audit(env,user.id,"trade.exception_opened","exception",id);
        return json({ exception: { id, status: "open" } }, 201, headers);
      }
      return json({ error: "not_found" }, 404, headers);
    } catch (error) {
      console.error("market_api_error", error);
      return json({ error: "internal_error", requestId: uuid() }, 500, headers);
    }
  }
};
