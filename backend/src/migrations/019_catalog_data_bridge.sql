-- Preserve products created through Stefania's catalog in the shared product model.
INSERT INTO products(id,brand_id,name,category,price,sku,url,image_url,description,key_benefits,target_audience,active)
SELECT CASE WHEN id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN id::uuid ELSE gen_random_uuid() END,
 owner_id,data->>'name',coalesce(data->>'category',''),(data->>'price')::numeric,coalesce(data->>'sku',''),coalesce(data->>'url',''),coalesce(data->>'imageUrl',''),coalesce(data->>'description',''),coalesce(data->'keyBenefits','[]'),coalesce(data->>'targetAudience',''),coalesce((data->>'active')::boolean,true)
FROM catalog_items WHERE kind='products' ON CONFLICT(id) DO NOTHING;
UPDATE brand_profiles b SET description=coalesce(u.profile_details->>'description',b.description),tone=coalesce(u.profile_details->>'tone',b.tone),target_audience=coalesce(u.profile_details->>'targetAudience',b.target_audience),settings=b.settings || u.profile_details
FROM users u WHERE u.id=b.user_id AND u.profile_details <> '{}'::jsonb;
