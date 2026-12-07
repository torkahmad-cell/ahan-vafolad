import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

function fakeDb() {
  const calls = [];
  return {
    calls,
    prepare(sql) {
      const state = { sql, values: [] };
      const statement = {
        bind(...values) { state.values = values; calls.push(state); return statement; },
        async first() {
          if (sql.includes("sqlite_master")) return { n: 18 };
          if (sql.includes("FROM users WHERE phone_e164")) return null;
          if (sql.includes("FROM sessions s JOIN users")) return { id: "user-1", role: "member", status: "active" };
          if (sql.includes("FROM categories WHERE id")) return { id: "steel-rebar", slug: "steel-rebar" };
          return null;
        },
        async all() {
          if (sql.includes("FROM market_modules")) return { results: [
            { module_key: "steel", title: "بازار آهن" },
            { module_key: "roofing", title: "شیروانی و سوله" },
            { module_key: "agriculture", title: "تولید تا مصرف" },
            { module_key: "crafts", title: "صنایع دستی" },
            { module_key: "producers", title: "حمایت از تولیدکنندگان" },
            { module_key: "payments", title: "پرداخت امن" },
          ] };
          if (sql.includes("FROM categories")) return { results: [{ id: "steel-rebar", slug: "steel-rebar", title: "میلگرد" }] };
          if (sql.includes("FROM listings")) return { results: [{ id: "l1", title: "میلگرد", category_title: "میلگرد", listing_type: "sell" }] };
          return { results: [] };
        },
        async run() { return { success: true }; },
      };
      return statement;
    },
    async batch(statements) { return statements.map(() => ({ success: true })); },
  };
}

test("health endpoint reports the actual D1-backed service", async () => {
  const response = await worker.fetch(new Request("https://api.example/health"), { DB: fakeDb() });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.service, "bazar-ahan-api");
  assert.equal(body.version, "0.9.6");
  assert.equal(body.database, "connected");
});

test("module registry returns six configured domains", async () => {
  const response = await worker.fetch(new Request("https://api.example/api/market/v1/modules"), { DB: fakeDb() });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.count, 6);
  assert.deepEqual(body.items.map(x => x.module_key), ["steel", "roofing", "agriculture", "crafts", "producers", "payments"]);
});

test("core categories filter uses the verified categories table and selected slugs", async () => {
  const DB = fakeDb();
  const response = await worker.fetch(new Request("https://api.example/api/market/v1/categories?module=steel"), { DB });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.items[0].id, "steel-rebar");
  const query = DB.calls.find(x => x.sql.includes("FROM categories"));
  assert.match(query.sql, /slug IN/);
  assert.ok(query.values.includes("steel-rebar"));
});

test("core listings filter uses the verified listings/categories tables", async () => {
  const DB = fakeDb();
  const response = await worker.fetch(new Request("https://api.example/api/market/v1/listings?module=roofing&page=bad&limit=999"), { DB });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.items[0].id, "l1");
  assert.equal(body.page, 1);
  assert.equal(body.limit, 50);
  const query = DB.calls.find(x => x.sql.includes("FROM listings l JOIN categories"));
  assert.match(query.sql, /c\.slug IN/);
});

test("unknown modules do not accidentally expose a different module's listings", async () => {
  const response = await worker.fetch(new Request("https://api.example/api/market/v1/listings?module=unknown"), { DB: fakeDb() });
  const body = await response.json();
  assert.equal(response.status, 400);
  assert.equal(body.error, "invalid_module");
});

test("both approved domains and www hosts receive CORS permission", async () => {
  for (const origin of ["https://ofogeandishe.ir", "https://www.ofogeandishe.ir", "https://ofogheandishe.ir", "https://www.ofogheandishe.ir"]) {
    const response = await worker.fetch(new Request("https://api.example/health", { headers: { Origin: origin } }), { DB: fakeDb() });
    assert.equal(response.headers.get("access-control-allow-origin"), origin);
  }
});

test("registration creates a pending manual-review request, not a fake verified account", async () => {
  const DB = fakeDb();
  const response = await worker.fetch(new Request("https://api.example/api/market/v1/registration-requests", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ phone: "+989121234567", displayName: "کاربر آزمایشی" }),
  }), { DB });
  const body = await response.json();
  assert.equal(response.status, 201);
  assert.equal(body.status, "pending_review");
});

test("listing creation requires an active authenticated session", async () => {
  const response = await worker.fetch(new Request("https://api.example/api/market/v1/listings", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ categoryId: "steel-rebar", title: "میلگرد آجدار", listingType: "sell" }),
  }), { DB: fakeDb() });
  assert.equal(response.status, 401);
});


test("authenticated listing creation is atomic and module-bound", async () => {
  const DB = fakeDb();
  const response = await worker.fetch(new Request("https://api.example/api/market/v1/listings", {
    method: "POST", headers: { "content-type": "application/json", authorization: "Bearer a-valid-session-token-123456789" },
    body: JSON.stringify({ categoryId: "steel-rebar", title: "میلگرد آجدار", listingType: "sell", priceAmount: 120000, module: "steel" }),
  }), { DB });
  const body = await response.json();
  assert.equal(response.status, 201);
  assert.equal(body.listing.status, "pending");
  assert.equal(DB.calls.filter(x => x.sql.includes("INSERT INTO listings") || x.sql.includes("INSERT INTO admin_audit_log")).length, 2);
});

test("listing category cannot be submitted into a different module", async () => {
  const response = await worker.fetch(new Request("https://api.example/api/market/v1/listings", {
    method: "POST", headers: { "content-type": "application/json", authorization: "Bearer a-valid-session-token-123456789" },
    body: JSON.stringify({ categoryId: "steel-rebar", title: "میلگرد آجدار", listingType: "sell", module: "roofing" }),
  }), { DB: fakeDb() });
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, "category_module_mismatch");
});

test("OTP request fails closed when SMS provider secrets are absent", async () => {
  const response = await worker.fetch(new Request("https://api.example/api/market/v1/auth/otp/request", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ phone: "+989121234567" }),
  }), { DB: fakeDb() });
  assert.equal(response.status, 503);
  assert.equal((await response.json()).error, "otp_delivery_not_configured");
});
