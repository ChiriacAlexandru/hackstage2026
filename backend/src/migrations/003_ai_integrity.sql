ALTER TABLE campaigns ADD COLUMN creation_fingerprint text;
ALTER TABLE ai_generation_jobs ADD COLUMN request_fingerprint text;
ALTER TABLE ai_script_approvals ADD COLUMN decision text NOT NULL DEFAULT 'approve' CHECK(decision IN ('approve','reject'));
ALTER TABLE ai_script_approvals ADD COLUMN reason text;

CREATE OR REPLACE FUNCTION invalidate_ai_scripts() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_TABLE_NAME='products' THEN
  IF (to_jsonb(OLD)-'updated_at') IS DISTINCT FROM (to_jsonb(NEW)-'updated_at') THEN
   UPDATE ai_advertisement_scripts SET status='OUTDATED',updated_at=now() WHERE product_id=NEW.id AND current_version>0;
  END IF;
 ELSIF TG_TABLE_NAME='campaigns' THEN
  IF (to_jsonb(OLD)-'updated_at'-'status'-'budget') IS DISTINCT FROM (to_jsonb(NEW)-'updated_at'-'status'-'budget') THEN
   UPDATE ai_advertisement_scripts SET status='OUTDATED',updated_at=now() WHERE campaign_id=NEW.id AND current_version>0;
  END IF;
 ELSIF TG_TABLE_NAME='brand_profiles' THEN
  IF ROW(OLD.company_name,OLD.industry,OLD.description,OLD.tone,OLD.target_audience) IS DISTINCT FROM ROW(NEW.company_name,NEW.industry,NEW.description,NEW.tone,NEW.target_audience) THEN
   UPDATE ai_advertisement_scripts SET status='OUTDATED',updated_at=now() WHERE brand_id=NEW.user_id AND current_version>0;
  END IF;
 END IF;
 RETURN NEW;
END $$;
