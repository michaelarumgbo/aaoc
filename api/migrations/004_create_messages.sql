CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    consultation_id UUID NOT NULL REFERENCES consultations (id) ON DELETE RESTRICT,
    sender_id UUID NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    reciever_id UUID NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
);