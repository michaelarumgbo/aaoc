CREATE TABLE IF NOT EXISTS email_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    entity_id TEXT NOT NULL,
    email_type TEXT NOT NULL,
    email_sent_at TIMESTAMPTZ,
    claimed_at TIMESTAMPTZ,
    CONSTRAINT chk_hob_uniqueness UNIQUE (email_type, entity_id)
);