ALTER TABLE social_accounts ADD COLUMN verified_profile jsonb;
CREATE TABLE social_oauth_states (
  state_hash text PRIMARY KEY,
  session_hash text NOT NULL REFERENCES auth_sessions(token_hash) ON DELETE CASCADE,
  platform text NOT NULL CHECK (platform IN ('instagram','tiktok','facebook')),
  expires_at timestamptz NOT NULL,
  UNIQUE (session_hash,platform)
);
