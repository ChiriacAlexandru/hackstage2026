CREATE TABLE ai_video_jobs (
  id uuid PRIMARY KEY,
  script_id uuid NOT NULL REFERENCES ai_advertisement_scripts(id) ON DELETE CASCADE,
  collaboration_id uuid NOT NULL REFERENCES collaborations(id) ON DELETE CASCADE,
  script_version integer NOT NULL,
  status text NOT NULL CHECK (status IN ('PENDING','PREPARING','RENDERING','READY','FAILED')),
  fal_request_id text,
  lease_until timestamptz,
  next_check_at timestamptz NOT NULL DEFAULT now(),
  render_deadline timestamptz,
  video_mp4 bytea,
  error_message text,
  UNIQUE (script_id, collaboration_id, script_version)
);

CREATE INDEX ai_video_jobs_queue ON ai_video_jobs(next_check_at)
  WHERE status IN ('PENDING','PREPARING','RENDERING');
