ALTER TABLE ai_video_jobs ADD COLUMN review_status text NOT NULL DEFAULT 'pending'
  CHECK (review_status IN ('pending', 'approved', 'rejected'));
