CREATE TABLE collaboration_messages (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 collaboration_id uuid NOT NULL REFERENCES collaborations(id) ON DELETE CASCADE,
 sender_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 body text NOT NULL CHECK (char_length(btrim(body)) BETWEEN 1 AND 2000),
 sent_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX collaboration_messages_thread ON collaboration_messages(collaboration_id,id DESC);
