CREATE TABLE IF NOT EXISTS consultations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    service_id UUID NOT NULL REFERENCES services (id) ON DELETE RESTRICT,
    client_id UUID NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    staff_id UUID REFERENCES users (id) ON DELETE RESTRICT,
    status VARCHAR(10) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
    closed_by UUID REFERENCES users (id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);