DO $$ BEGIN
 IF to_regclass('legacy_platform_campaigns') IS NOT NULL THEN
  INSERT INTO products(id,brand_id,name,category,price,description,key_benefits)
  SELECT id,brand_id,product_name,'',0,'','[]' FROM legacy_platform_campaigns ON CONFLICT(id) DO NOTHING;
  INSERT INTO campaigns(id,brand_id,product_id,name,objective,type,status,budget,start_date,end_date,channels,brief,target_audience,deliverables,creation_key,created_at,updated_at)
  SELECT id,brand_id,id,name,objective,type,status,budget,start_date,end_date,to_jsonb(channels),brief,target_audience,to_jsonb(deliverables),'legacy:'||id::text,created_at,updated_at FROM legacy_platform_campaigns ON CONFLICT(id) DO NOTHING;
 END IF;
 IF to_regclass('legacy_platform_collaborations') IS NOT NULL THEN
  INSERT INTO collaborations(id,campaign_id,influencer_id,type,status,decision,fee,service,platform,deadline,brief,delivery,feedback,updated_at,accepted_at)
  SELECT id,campaign_id,creator_id,'classic',status,CASE WHEN status='invited' THEN 'new' WHEN status IN ('declined','cancelled') THEN 'declined' ELSE 'accepted' END,fee,service,platform,deadline,brief,delivery,feedback,updated_at,CASE WHEN status NOT IN ('invited','declined','cancelled') THEN updated_at END
  FROM legacy_platform_collaborations ON CONFLICT(id) DO NOTHING;
  IF to_regclass('collaboration_messages') IS NOT NULL THEN
   ALTER TABLE collaboration_messages DROP CONSTRAINT collaboration_messages_collaboration_id_fkey;
   ALTER TABLE collaboration_messages ADD CONSTRAINT collaboration_messages_collaboration_id_fkey FOREIGN KEY(collaboration_id) REFERENCES collaborations(id) ON DELETE CASCADE;
  END IF;
 END IF;
END $$;
