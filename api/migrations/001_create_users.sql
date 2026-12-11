CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    email VARCHAR(255) UNIQUE NOT NULL,
    firstname VARCHAR(50) NOT NULL,
    lastname VARCHAR(50) NOT NULL,
    password VARCHAR(255),
    role VARCHAR(15) NOT NULL DEFAULT 'agent' CHECK (
        role IN (
            'agent',
            'admin',
            'super-admin',
            'client'
        )
    ),
    status VARCHAR(10) NOT NULL DEFAULT 'active' CHECK (
        status IN ('active', 'inactive')
    ),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_users_password CHECK (
        (
            role = 'client'
            AND password IS NULL
        )
        OR (
            role IN (
                'agent',
                'admin',
                'super-admin'
            )
            AND password IS NOT NULL
        )
    )
);