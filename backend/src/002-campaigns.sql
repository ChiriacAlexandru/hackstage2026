CREATE TABLE campaigns (
  id uuid PRIMARY KEY,
  brand_id uuid NOT NULL REFERENCES brand_profiles(user_id) ON DELETE CASCADE,
  name text NOT NULL,
  product_name text NOT NULL,
  objective text NOT NULL CHECK (objective IN ('Awareness', 'Conversii', 'Lansare produs', 'Retargeting')),
  type text NOT NULL CHECK (type IN ('ai_ads', 'classic', 'hybrid')),
  status text NOT NULL CHECK (status IN ('draft', 'active', 'paused', 'completed')),
  budget numeric(12, 2) NOT NULL CHECK (budget >= 500),
  start_date date NOT NULL,
  end_date date NOT NULL CHECK (end_date >= start_date),
  channels text[] NOT NULL CHECK (
    cardinality(channels) BETWEEN 1 AND 4 AND
    channels <@ ARRAY['instagram', 'tiktok', 'youtube', 'facebook']
  ),
  brief text NOT NULL,
  target_audience text NOT NULL,
  deliverables text[] NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX campaigns_brand_created_idx ON campaigns (brand_id, created_at DESC, id DESC);
