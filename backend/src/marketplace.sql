ALTER TABLE users ADD COLUMN bio text NOT NULL DEFAULT '',
 ADD COLUMN location text NOT NULL DEFAULT '', ADD COLUMN avatar_url text;

CREATE TABLE social_accounts (
 user_id uuid REFERENCES users ON DELETE CASCADE,
 platform text CHECK(platform IN ('instagram','tiktok','youtube','facebook')),
 url text NOT NULL,
 PRIMARY KEY(user_id,platform)
);

CREATE TABLE listings (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
 kind text NOT NULL CHECK(kind IN ('product','service')),
 title text NOT NULL, description text NOT NULL, category text NOT NULL,
 price_bani integer NOT NULL CHECK(price_bani >= 0), image_url text,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX listings_owner ON listings(owner_id);
CREATE INDEX listings_feed ON listings(kind,created_at DESC,id);

CREATE TABLE favorites (
 user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
 profile_id uuid REFERENCES users ON DELETE CASCADE,
 listing_id uuid REFERENCES listings ON DELETE CASCADE,
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK(num_nonnulls(profile_id,listing_id)=1 AND user_id IS DISTINCT FROM profile_id),
 UNIQUE(user_id,profile_id), UNIQUE(user_id,listing_id)
);

CREATE VIEW marketplace_profiles AS
 SELECT u.id,u.role,u.display_name AS "displayName",u.bio,u.location,u.avatar_url AS "avatarUrl",
 c.username,c.category,c.main_platform AS "mainPlatform",b.industry,b.company_name AS "companyName",
 CASE WHEN b.website ~* '^https?://' THEN b.website END AS website,
 COALESCE((SELECT jsonb_object_agg(platform,url) FROM social_accounts WHERE user_id=u.id),'{}') AS socials
 FROM users u LEFT JOIN creator_profiles c ON c.user_id=u.id
 LEFT JOIN brand_profiles b ON b.user_id=u.id;

CREATE VIEW marketplace_listings AS
 SELECT l.id,l.owner_id AS "ownerId",u.display_name AS "ownerName",l.kind,l.title,
 l.description,l.category,l.price_bani AS "priceBani",l.image_url AS "imageUrl",l.created_at AS "createdAt"
 FROM listings l JOIN users u ON u.id=l.owner_id;
