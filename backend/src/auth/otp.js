const encoder = new TextEncoder();
const hex = bytes => [...new Uint8Array(bytes)].map(v => v.toString(16).padStart(2, "0")).join("");
const sha256 = async value => hex(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
const validPhone = value => typeof value === "string" && /^\+[1-9]\d{7,14}$/.test(value);
const validName = value => typeof value === "string" && value.trim().length >= 2 && value.trim().length <= 100;
const randomCode = () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, "0");
const isoAfter = seconds => new Date(Date.now() + seconds * 1000).toISOString().replace("T", " ").replace("Z", "");

async function sendSms(env, phone, code) {
  // Provider-neutral HTTP contract. Configure only after selecting a real SMS provider.
  if (!env.SMS_PROVIDER_URL || !env.SMS_PROVIDER_TOKEN) return false;
  const response = await fetch(env.SMS_PROVIDER_URL, {
    method: "POST",
    headers: { "Authorization": `Bearer ${env.SMS_PROVIDER_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ to: phone, message: `کد ورود بازار آهن: ${code}` })
  });
  return response.ok;
}

export async function requestOtp(request, env) {
  if (!env.OTP_PEPPER || !env.SMS_PROVIDER_URL || !env.SMS_PROVIDER_TOKEN) {
    return json({ error: "otp_delivery_not_configured", message: "ارسال پیامک هنوز پیکربندی نشده است؛ هیچ کد آزمایشی صادر نمی‌شود." }, 503);
  }
  let body; try { body = await request.json(); } catch { body = null; }
  if (!body || !validPhone(body.phone)) return json({ error: "invalid_phone" }, 400);
  const phone = body.phone;
  const recent = await env.DB.prepare("SELECT COUNT(*) AS n FROM auth_otp_challenges WHERE phone_e164=? AND created_at>=datetime('now','-1 hour')").bind(phone).first();
  if ((recent?.n || 0) >= 5) return json({ error: "rate_limited", retryAfterSeconds: 3600 }, 429);
  const code = randomCode(), id = crypto.randomUUID();
  const codeHash = await sha256(`${id}:${phone}:${code}:${env.OTP_PEPPER}`);
  await env.DB.prepare("INSERT INTO auth_otp_challenges(id,phone_e164,code_hash,expires_at) VALUES(?,?,?,?)")
    .bind(id, phone, codeHash, isoAfter(300)).run();
  let delivered = false;
  try { delivered = await sendSms(env, phone, code); } catch { delivered = false; }
  if (!delivered) {
    await env.DB.prepare("UPDATE auth_otp_challenges SET status='delivery_failed' WHERE id=?").bind(id).run();
    return json({ error: "sms_delivery_failed", message: "ارسال پیامک انجام نشد؛ بعداً دوباره تلاش کنید." }, 503);
  }
  return json({ status: "sent", expiresInSeconds: 300, message: "کد تأیید ارسال شد." }, 200);
}

export async function verifyOtp(request, env) {
  if (!env.OTP_PEPPER) return json({ error: "otp_not_configured" }, 503);
  let body; try { body = await request.json(); } catch { body = null; }
  if (!body || !validPhone(body.phone) || !/^\d{6}$/.test(String(body.code || "")) || !validName(body.displayName)) {
    return json({ error: "invalid_verification" }, 400);
  }
  const challenge = await env.DB.prepare("SELECT id,code_hash,expires_at,attempts,status FROM auth_otp_challenges WHERE phone_e164=? AND status='pending' ORDER BY created_at DESC LIMIT 1").bind(body.phone).first();
  if (!challenge) return json({ error: "invalid_or_expired_code" }, 400);
  if (Date.parse(challenge.expires_at.replace(" ", "T") + "Z") <= Date.now()) {
    await env.DB.prepare("UPDATE auth_otp_challenges SET status='expired' WHERE id=?").bind(challenge.id).run();
    return json({ error: "invalid_or_expired_code" }, 400);
  }
  if (challenge.attempts >= 5) {
    await env.DB.prepare("UPDATE auth_otp_challenges SET status='locked' WHERE id=?").bind(challenge.id).run();
    return json({ error: "too_many_attempts" }, 429);
  }
  const supplied = await sha256(`${challenge.id}:${body.phone}:${body.code}:${env.OTP_PEPPER}`);
  if (supplied !== challenge.code_hash) {
    const attempts = challenge.attempts + 1;
    await env.DB.prepare("UPDATE auth_otp_challenges SET attempts=?,status=? WHERE id=?")
      .bind(attempts, attempts >= 5 ? "locked" : "pending", challenge.id).run();
    return json({ error: attempts >= 5 ? "too_many_attempts" : "invalid_or_expired_code" }, attempts >= 5 ? 429 : 400);
  }
  const existing = await env.DB.prepare("SELECT id,status FROM users WHERE phone_e164=? LIMIT 1").bind(body.phone).first();
  if (existing) {
    await env.DB.prepare("UPDATE auth_otp_challenges SET status='verified',verified_at=CURRENT_TIMESTAMP WHERE id=?").bind(challenge.id).run();
    return json({ status: existing.status === "active" ? "account_exists" : "pending_admin_approval", message: "شماره تأیید شد؛ وضعیت حساب نیازمند بررسی مدیر است." }, 200);
  }
  const userId = crypto.randomUUID();
  await env.DB.batch([
    env.DB.prepare("UPDATE auth_otp_challenges SET status='verified',verified_at=CURRENT_TIMESTAMP WHERE id=?").bind(challenge.id),
    env.DB.prepare("INSERT INTO users(id,phone_e164,display_name,role,status) VALUES(?,?,?,'member','pending')").bind(userId, body.phone, body.displayName.trim())
  ]);
  return json({ status: "pending_admin_approval", message: "شماره تلفن تأیید شد؛ حساب پس از تأیید مدیر فعال می‌شود." }, 201);
}
