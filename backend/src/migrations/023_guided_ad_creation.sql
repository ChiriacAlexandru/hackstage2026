ALTER TABLE campaigns ADD COLUMN auto_generate_script boolean NOT NULL DEFAULT true;

CREATE TABLE ai_script_approval_requests (
  script_id uuid NOT NULL,
  collaboration_id uuid NOT NULL REFERENCES collaborations(id) ON DELETE CASCADE,
  version integer NOT NULL,
  requested_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (script_id, version) REFERENCES ai_script_versions(script_id, version) ON DELETE CASCADE,
  PRIMARY KEY (script_id, collaboration_id, version)
);

ALTER TABLE ai_video_jobs ADD COLUMN stage text;
UPDATE ai_video_jobs SET stage = CASE status
  WHEN 'PENDING' THEN 'QUEUED'
  WHEN 'PREPARING' THEN 'PREPARING'
  WHEN 'RENDERING' THEN 'VIDEO'
  WHEN 'READY' THEN 'COMPLETE'
  ELSE 'FAILED'
END;
ALTER TABLE ai_video_jobs ALTER COLUMN stage SET NOT NULL;
ALTER TABLE ai_video_jobs ALTER COLUMN stage SET DEFAULT 'QUEUED';
ALTER TABLE ai_video_jobs ADD CONSTRAINT ai_video_jobs_stage_check
  CHECK (stage IN ('QUEUED', 'PREPARING', 'VOICE', 'IMAGE', 'VIDEO', 'FINALIZING', 'COMPLETE', 'FAILED'));
ALTER TABLE ai_video_jobs ADD COLUMN lease_token uuid;
