-- Ekzekutoje nje here ne Neon pasi ekzistojne tabelat profilet,
-- udhetimet dhe kerkesa_vendesh.
ALTER TABLE kerkesa_vendesh
  ADD COLUMN IF NOT EXISTS id UUID NOT NULL DEFAULT gen_random_uuid();

CREATE UNIQUE INDEX IF NOT EXISTS kerkesa_vendesh_id_idx
  ON kerkesa_vendesh (id);

CREATE TABLE IF NOT EXISTS njoftimet (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kerkesa_id UUID NOT NULL REFERENCES kerkesa_vendesh(id) ON DELETE CASCADE,
  marresi_id TEXT NOT NULL REFERENCES profilet(github_id) ON DELETE CASCADE,
  lloji TEXT NOT NULL CHECK (lloji IN ('pranuar', 'refuzuar')),
  krijuar_me TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  lexuar_me TIMESTAMPTZ,
  UNIQUE (kerkesa_id, lloji)
);

CREATE INDEX IF NOT EXISTS njoftimet_marresi_lexuar_krijuar_idx
  ON njoftimet (marresi_id, lexuar_me, krijuar_me DESC);