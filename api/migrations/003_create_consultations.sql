CREATE TABLE IF NOT EXISTS consultations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    service_id UUID REFERENCES services (id) ON DELETE RESTRICT,
    client_id UUID REFERENCES users (id) ON DELETE RESTRICT,
    staff_id UUID REFERENCES users (id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
);