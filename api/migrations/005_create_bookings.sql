CREATE TABLE IF NOT EXISTS bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    email VARCHAR(255) NOT NULL,
    firstname VARCHAR(50) NOT NULL,
    lastname VARCHAR(50) NOT NULL,
    service_id UUID NOT NULL REFERENCES services (id) ON DELETE RESTRICT,
    booking_date DATE NOT NULL UNIQUE,
    booking_time TIMESTAMP NOT NULL,
    platform VARCHAR(20) NOT NULL CHECK (
        platform IN ('meet', 'zoom', 'skype')
    ),
    status VARCHAR(15) NOT NULL DEFAULT 'pending' CHECK (
        status in (
            'pending',
            'finished',
            'missed'
        )
    ),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);