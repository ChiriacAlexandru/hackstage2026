CREATE TABLE catalog_items (
 owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 kind text NOT NULL CHECK (kind IN ('products','services')),
 id text NOT NULL,
 data jsonb NOT NULL,
 PRIMARY KEY (owner_id,kind,id)
);
CREATE TABLE creator_favorites (
 brand_id uuid REFERENCES brand_profiles(user_id) ON DELETE CASCADE,
 creator_id uuid REFERENCES creator_profiles(user_id) ON DELETE CASCADE,
 PRIMARY KEY (brand_id,creator_id)
);
