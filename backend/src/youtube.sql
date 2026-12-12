ALTER TABLE social_accounts ADD COLUMN youtube_channel jsonb;
CREATE TABLE youtube_oauth_states (
 state_hash text PRIMARY KEY,
 session_hash text NOT NULL REFERENCES auth_sessions(token_hash) ON DELETE CASCADE,
 expires_at timestamptz NOT NULL,
 verifier text NOT NULL,
 UNIQUE (session_hash)
);
