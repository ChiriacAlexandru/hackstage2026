CREATE TABLE billing_profiles (
 brand_id uuid PRIMARY KEY REFERENCES brand_profiles(user_id) ON DELETE CASCADE,
 company text NOT NULL,
 tax_id text NOT NULL,
 address text NOT NULL,
 email text NOT NULL
);

CREATE TABLE billing_documents (
 transaction_id bigint PRIMARY KEY REFERENCES credit_transactions(id) ON DELETE CASCADE,
 recipient jsonb NOT NULL,
 reference_price_bani integer NOT NULL CHECK (reference_price_bani >= 0)
);

INSERT INTO billing_documents(transaction_id,recipient,reference_price_bani)
SELECT t.id, jsonb_build_object('company',p.company_name),
  CASE t.pack_id WHEN 'pack-s' THEN 24900 WHEN 'pack-m' THEN 69000 WHEN 'pack-l' THEN 169000 ELSE 0 END
FROM credit_transactions t JOIN brand_profiles p ON p.user_id=t.brand_id;
