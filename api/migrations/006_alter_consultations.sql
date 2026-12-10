ALTER TABLE consultations
ADD status VARCHAR(10) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed'))