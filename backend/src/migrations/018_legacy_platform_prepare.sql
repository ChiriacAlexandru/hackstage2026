-- Preserve installations that applied feature/platform-modules before AI Studio.
DO $$ DECLARE item record; BEGIN
 IF to_regclass('campaigns') IS NOT NULL AND NOT EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=current_schema() AND table_name='campaigns' AND column_name='product_id') THEN
  ALTER TABLE campaigns RENAME TO legacy_platform_campaigns;
  FOR item IN SELECT conname FROM pg_constraint WHERE conrelid='legacy_platform_campaigns'::regclass LOOP
   EXECUTE format('ALTER TABLE legacy_platform_campaigns RENAME CONSTRAINT %I TO %I',item.conname,'legacy_'||item.conname);
  END LOOP;
  IF to_regclass('collaborations') IS NOT NULL THEN
   ALTER TABLE collaborations RENAME TO legacy_platform_collaborations;
   FOR item IN SELECT conname FROM pg_constraint WHERE conrelid='legacy_platform_collaborations'::regclass LOOP
    EXECUTE format('ALTER TABLE legacy_platform_collaborations RENAME CONSTRAINT %I TO %I',item.conname,'legacy_'||item.conname);
   END LOOP;
  END IF;
 END IF;
END $$;
