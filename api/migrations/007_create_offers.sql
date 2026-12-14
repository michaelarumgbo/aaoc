CREATE TABLE IF NOT EXISTS offers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    consultation_id UUID NOT NULL REFERENCES consultations (id),
    agent_id UUID NOT NULL REFERENCES users (id),
    status VARCHAR(10) NOT NULL DEFAULT 'pending' CHECK (
        status IN (
            'pending',
            'accepted',
            'expired',
            'declined'
        )
    ),
    offered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    responded_at TIMESTAMPTZ
);