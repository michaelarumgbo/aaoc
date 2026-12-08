CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    email VARCHAR(255) NOT NULL,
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
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_users_email_fullname UNIQUE (email, firstname, lastname),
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

CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);