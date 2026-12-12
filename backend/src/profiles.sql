ALTER TABLE users
  ADD COLUMN IF NOT EXISTS bio text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS location text NOT NULL DEFAULT '',
  ADD COLUMN avatar_webp bytea,
  ADD COLUMN profile_details jsonb NOT NULL DEFAULT '{}';
ALTER TABLE creator_profiles ADD COLUMN published boolean NOT NULL DEFAULT false;
