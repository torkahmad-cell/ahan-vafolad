/**
 * Minimal D1-backed fixed-window limiter. Bind RATE_LIMITS to a dedicated table.
 * For production, use a Durable Object when strict global coordination is required.
 */
export async function allowRequest(db, key, limit = 60, windowSeconds = 60) {
  const now = Math.floor(Date.now() / 1000);
  const bucket = Math.floor(now / windowSeconds) * windowSeconds;
  await db.prepare(`INSERT INTO market_rate_limits (bucket,key,count) VALUES (?,?,1)
    ON CONFLICT(bucket,key) DO UPDATE SET count=count+1`).bind(bucket, key).run();
  const row = await db.prepare("SELECT count FROM market_rate_limits WHERE bucket=? AND key=?").bind(bucket, key).first();
  return Number(row?.count || 0) <= limit;
}
