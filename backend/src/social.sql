CREATE TABLE IF NOT EXISTS social_accounts (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  platform text NOT NULL CHECK (platform IN ('instagram','tiktok','youtube','facebook')),
  url text NOT NULL,
  PRIMARY KEY (user_id,platform)
);
