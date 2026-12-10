ALTER TABLE users
ADD status VARCHAR(10) NOT NULL DEFAULT 'active' CHECK (
    status IN ('active', 'inactive')
)