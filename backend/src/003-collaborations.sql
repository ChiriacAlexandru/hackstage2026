CREATE TABLE collaborations (
  id uuid PRIMARY KEY,
  campaign_id uuid NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  creator_id uuid NOT NULL REFERENCES creator_profiles(user_id) ON DELETE CASCADE,
  service text NOT NULL,
  platform text NOT NULL,
  fee numeric(12,2) NOT NULL CHECK (fee >= 300),
  deadline date NOT NULL,
  brief text NOT NULL,
  status text NOT NULL DEFAULT 'invited' CHECK (status IN
    ('invited','declined','cancelled','in_progress','in_review','revision','completed')),
  delivery text,
  feedback text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX one_open_offer ON collaborations(campaign_id, creator_id)
  WHERE status NOT IN ('declined','cancelled','completed');
CREATE INDEX creator_collaborations ON collaborations(creator_id, updated_at DESC);
CREATE INDEX campaign_collaborations ON collaborations(campaign_id);
