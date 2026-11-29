DROP TABLE account_refresh_tokens;

ALTER TABLE accounts
    DROP COLUMN disabled_at;
