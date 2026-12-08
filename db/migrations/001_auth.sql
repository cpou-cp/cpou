CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY,
  username text NOT NULL,
  username_key text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  codeforces_handle text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS auth_rate_limits (
  bucket_hash text PRIMARY KEY,
  window_start_ms bigint NOT NULL,
  attempts integer NOT NULL CHECK (attempts > 0)
);
