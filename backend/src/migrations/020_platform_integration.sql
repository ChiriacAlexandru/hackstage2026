ALTER TABLE collaborations DROP CONSTRAINT collaborations_status_check;
ALTER TABLE collaborations ADD CONSTRAINT collaborations_status_check CHECK(status IN ('invited','declined','cancelled','in_progress','in_review','revision','completed'));
ALTER TABLE collaborations ADD COLUMN service text NOT NULL DEFAULT '', ADD COLUMN platform text NOT NULL DEFAULT '', ADD COLUMN deadline date, ADD COLUMN brief text NOT NULL DEFAULT '', ADD COLUMN delivery text, ADD COLUMN feedback text;
UPDATE collaborations o SET deadline=c.end_date,brief=c.brief,platform=coalesce(c.channels->>0,'') FROM campaigns c WHERE c.id=o.campaign_id;
CREATE FUNCTION collaboration_defaults() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 SELECT coalesce(NEW.deadline,c.end_date), CASE WHEN NEW.brief='' THEN c.brief ELSE NEW.brief END, CASE WHEN NEW.platform='' THEN coalesce(c.channels->>0,'') ELSE NEW.platform END
 INTO NEW.deadline,NEW.brief,NEW.platform FROM campaigns c WHERE c.id=NEW.campaign_id;
 RETURN NEW;
END $$;
CREATE TRIGGER collaboration_defaults BEFORE INSERT ON collaborations FOR EACH ROW EXECUTE FUNCTION collaboration_defaults();
