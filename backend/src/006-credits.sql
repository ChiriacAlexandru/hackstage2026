CREATE TABLE credit_wallets (
 brand_id uuid PRIMARY KEY REFERENCES brand_profiles(user_id) ON DELETE CASCADE,
 balance integer NOT NULL DEFAULT 0 CHECK (balance >= 0)
);

CREATE TABLE credit_transactions (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 brand_id uuid NOT NULL REFERENCES credit_wallets(brand_id) ON DELETE CASCADE,
 request_id uuid NOT NULL,
 pack_id text NOT NULL,
 description text NOT NULL,
 delta integer NOT NULL CHECK (delta > 0),
 balance_after integer NOT NULL CHECK (balance_after >= 0),
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (brand_id, request_id)
);
CREATE INDEX credit_history ON credit_transactions(brand_id,id DESC);
