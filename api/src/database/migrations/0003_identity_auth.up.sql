ALTER TABLE accounts
    ADD COLUMN disabled_at timestamptz;

CREATE TABLE account_refresh_tokens (
    token_hash bytea PRIMARY KEY CHECK (octet_length(token_hash) = 32),
    account_id uuid NOT NULL REFERENCES accounts (id) ON DELETE CASCADE,
    family_id uuid NOT NULL,
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    used_at timestamptz,
    revoked_at timestamptz
);

CREATE INDEX account_refresh_tokens_account_idx ON account_refresh_tokens (account_id);
CREATE INDEX account_refresh_tokens_family_idx ON account_refresh_tokens (family_id);
