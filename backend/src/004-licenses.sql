CREATE TABLE licenses (
 id uuid PRIMARY KEY,
 brand_id uuid NOT NULL REFERENCES brand_profiles(user_id) ON DELETE CASCADE,
 creator_id uuid NOT NULL REFERENCES creator_profiles(user_id) ON DELETE CASCADE,
 product text NOT NULL, territory text NOT NULL, channel text NOT NULL,
 image boolean NOT NULL, voice boolean NOT NULL, CHECK (image OR voice),
 fee numeric(12,2) NOT NULL CHECK (fee >= 500),
 starts date NOT NULL, ends date NOT NULL CHECK (ends >= starts),
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','declined','revoked')),
 consent_at timestamptz, ended_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX licenses_brand ON licenses(brand_id);
CREATE INDEX licenses_creator ON licenses(creator_id);
