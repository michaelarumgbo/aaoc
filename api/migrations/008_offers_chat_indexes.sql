-- at most one live offer per consultation (guards against two dispatchers racing)
CREATE UNIQUE INDEX IF NOT EXISTS uq_offers_one_pending ON offers (consultation_id)
WHERE
    status = 'pending';

CREATE INDEX IF NOT EXISTS idx_offers_agent ON offers (agent_id, offered_at DESC);

CREATE INDEX IF NOT EXISTS idx_messages_consultation_created ON messages (consultation_id, created_at);

CREATE INDEX IF NOT EXISTS idx_consultations_staff_status ON consultations (staff_id, status);