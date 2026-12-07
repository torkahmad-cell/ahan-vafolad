export async function writeAudit(db, { actorId = null, action, entityType, entityId, outcome = "success", metadata = {} }) {
  await db.prepare(`INSERT INTO market_audit_events
    (id,actor_user_id,action,entity_type,entity_id,outcome,metadata_json)
    VALUES (?,?,?,?,?,?,?)`)
    .bind(crypto.randomUUID(), actorId, action, entityType, entityId, outcome, JSON.stringify(metadata)).run();
}
