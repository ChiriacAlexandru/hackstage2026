ALTER TABLE brand_profiles ADD COLUMN description text NOT NULL DEFAULT '', ADD COLUMN tone text NOT NULL DEFAULT '', ADD COLUMN target_audience text NOT NULL DEFAULT '';
ALTER TABLE creator_profiles ADD COLUMN restrictions jsonb NOT NULL DEFAULT '{"categories":[],"brands":[],"keywords":[],"requireManualApproval":true}';

CREATE TABLE products (
 id uuid PRIMARY KEY, brand_id uuid NOT NULL REFERENCES brand_profiles(user_id),
 name text NOT NULL, category text NOT NULL, price numeric(12,2) NOT NULL CHECK(price>=0),
 sku text NOT NULL DEFAULT '', url text NOT NULL DEFAULT '', image_url text NOT NULL DEFAULT '', description text NOT NULL,
 key_benefits jsonb NOT NULL, target_audience text NOT NULL DEFAULT '', active boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX products_brand ON products(brand_id);
CREATE TABLE campaigns (
 id uuid PRIMARY KEY, brand_id uuid NOT NULL REFERENCES brand_profiles(user_id), product_id uuid NOT NULL REFERENCES products(id),
 name text NOT NULL, objective text NOT NULL, type text NOT NULL CHECK(type IN ('ai_ads','hybrid','classic')),
 status text NOT NULL CHECK(status IN ('draft','active','paused','completed')), budget numeric(12,2) NOT NULL CHECK(budget>=0),
 start_date date NOT NULL, end_date date NOT NULL CHECK(end_date>=start_date), channels jsonb NOT NULL,
 brief text NOT NULL, target_audience text NOT NULL, deliverables jsonb NOT NULL,
 language text NOT NULL DEFAULT 'ro', duration_seconds integer NOT NULL DEFAULT 15 CHECK(duration_seconds BETWEEN 5 AND 120),
 aspect_ratio text NOT NULL DEFAULT '9:16', tone text NOT NULL DEFAULT '', visual_style text NOT NULL DEFAULT 'Realistic UGC',
 call_to_action text NOT NULL DEFAULT '', requirements text NOT NULL DEFAULT '', restrictions text NOT NULL DEFAULT '',
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX campaigns_brand_product ON campaigns(brand_id,product_id);
ALTER TABLE campaigns ADD COLUMN creation_key text NOT NULL;
CREATE UNIQUE INDEX campaigns_creation_key ON campaigns(brand_id,creation_key);
CREATE TABLE collaborations (
 id uuid PRIMARY KEY, campaign_id uuid NOT NULL REFERENCES campaigns(id), influencer_id uuid NOT NULL REFERENCES creator_profiles(user_id),
 type text NOT NULL CHECK(type IN ('ai_ad','classic')), status text NOT NULL DEFAULT 'invited' CHECK(status IN ('invited','in_progress','in_review','completed','cancelled')),
 decision text NOT NULL DEFAULT 'new' CHECK(decision IN ('new','accepted','declined')), fee numeric(12,2) NOT NULL DEFAULT 0,
 accepted_at timestamptz, note text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(campaign_id,influencer_id)
);
CREATE INDEX collaborations_influencer ON collaborations(influencer_id);
CREATE TABLE ai_licenses (
 id uuid PRIMARY KEY, collaboration_id uuid NOT NULL UNIQUE REFERENCES collaborations(id),
 status text NOT NULL DEFAULT 'pending_consent' CHECK(status IN ('pending_consent','active','expired','revoked')),
 image_consent boolean NOT NULL DEFAULT false, voice_consent boolean NOT NULL DEFAULT false, terms_consent boolean NOT NULL DEFAULT false,
 consented_at timestamptz, revoked_at timestamptz, scope_hash text, scope_snapshot jsonb,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE ai_advertisement_scripts (
 id uuid PRIMARY KEY, brand_id uuid NOT NULL REFERENCES brand_profiles(user_id), product_id uuid NOT NULL REFERENCES products(id),
 campaign_id uuid NOT NULL REFERENCES campaigns(id), collaboration_id uuid REFERENCES collaborations(id), influencer_id uuid REFERENCES creator_profiles(user_id),
 status text NOT NULL DEFAULT 'PENDING' CHECK(status IN ('PENDING','GENERATING','READY','EDITED','FAILED','OUTDATED')),
 current_version integer NOT NULL DEFAULT 0, campaign_context_snapshot jsonb, campaign_context_hash text,
 original_generated_content jsonb, current_content jsonb, model text, provider text NOT NULL DEFAULT 'openai',
 prompt_template_version text, input_tokens integer, output_tokens integer, generation_ms integer,
 generated_at timestamptz, edited_at timestamptz, edited_by uuid REFERENCES users(id), error_code text,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE NULLS NOT DISTINCT(campaign_id,product_id,collaboration_id)
);
CREATE INDEX ai_scripts_brand ON ai_advertisement_scripts(brand_id,product_id);
CREATE TABLE ai_script_versions (
 id uuid PRIMARY KEY, script_id uuid NOT NULL REFERENCES ai_advertisement_scripts(id) ON DELETE CASCADE,
 version integer NOT NULL, content jsonb NOT NULL, source text NOT NULL CHECK(source IN ('AI_GENERATED','MANUAL_EDIT','AI_REGENERATED','RESTORED')),
 additional_instructions text, created_by uuid NOT NULL REFERENCES users(id), created_at timestamptz NOT NULL DEFAULT now(),
 context_snapshot jsonb NOT NULL, context_hash text NOT NULL, model text, input_tokens integer, output_tokens integer,
 UNIQUE(script_id,version)
);
CREATE TABLE ai_generation_jobs (
 id uuid PRIMARY KEY, script_id uuid NOT NULL REFERENCES ai_advertisement_scripts(id) ON DELETE CASCADE,
 request_key text NOT NULL UNIQUE, status text NOT NULL DEFAULT 'PENDING' CHECK(status IN ('PENDING','GENERATING','READY','FAILED')),
 base_version integer NOT NULL, context_snapshot jsonb NOT NULL, context_hash text NOT NULL,
 additional_instructions text NOT NULL DEFAULT '', reference_content jsonb, requested_by uuid NOT NULL REFERENCES users(id),
 source text NOT NULL, lease_until timestamptz, created_at timestamptz NOT NULL DEFAULT now(), finished_at timestamptz
);
CREATE UNIQUE INDEX ai_one_active_job ON ai_generation_jobs(script_id) WHERE status IN ('PENDING','GENERATING');
CREATE INDEX ai_pending_jobs ON ai_generation_jobs(created_at) WHERE status='PENDING';
CREATE TABLE ai_script_approvals (
 script_id uuid NOT NULL REFERENCES ai_advertisement_scripts(id) ON DELETE CASCADE,
 collaboration_id uuid NOT NULL REFERENCES collaborations(id), version integer NOT NULL,
 content_hash text NOT NULL, approved_by uuid NOT NULL REFERENCES users(id), approved_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(script_id,collaboration_id)
);

-- Relevant resource edits invalidate scripts without discarding manual work.
CREATE FUNCTION invalidate_ai_scripts() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_TABLE_NAME='products' AND (to_jsonb(OLD)-'updated_at') IS DISTINCT FROM (to_jsonb(NEW)-'updated_at') THEN
  UPDATE ai_advertisement_scripts SET status='OUTDATED',updated_at=now() WHERE product_id=NEW.id AND current_version>0;
 ELSIF TG_TABLE_NAME='campaigns' AND (to_jsonb(OLD)-'updated_at'-'status'-'budget') IS DISTINCT FROM (to_jsonb(NEW)-'updated_at'-'status'-'budget') THEN
  UPDATE ai_advertisement_scripts SET status='OUTDATED',updated_at=now() WHERE campaign_id=NEW.id AND current_version>0;
 ELSIF TG_TABLE_NAME='brand_profiles' AND ROW(OLD.company_name,OLD.industry,OLD.description,OLD.tone,OLD.target_audience) IS DISTINCT FROM ROW(NEW.company_name,NEW.industry,NEW.description,NEW.tone,NEW.target_audience) THEN
  UPDATE ai_advertisement_scripts SET status='OUTDATED',updated_at=now() WHERE brand_id=NEW.user_id AND current_version>0;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER products_ai_context AFTER UPDATE ON products FOR EACH ROW EXECUTE FUNCTION invalidate_ai_scripts();
CREATE TRIGGER campaigns_ai_context AFTER UPDATE ON campaigns FOR EACH ROW EXECUTE FUNCTION invalidate_ai_scripts();
CREATE TRIGGER brand_ai_context AFTER UPDATE ON brand_profiles FOR EACH ROW EXECUTE FUNCTION invalidate_ai_scripts();
