CREATE TABLE IF NOT EXISTS udhetimet (
  id TEXT PRIMARY KEY,
  nisja TEXT NOT NULL,
  destinacioni TEXT NOT NULL,
  ora TEXT NOT NULL CHECK (ora ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  vendtakimi TEXT NOT NULL,
  vende INTEGER NOT NULL CHECK (vende >= 0)
);

CREATE TABLE IF NOT EXISTS profilet (
  github_id TEXT PRIMARY KEY,
  emri TEXT NOT NULL,
  roli TEXT NOT NULL DEFAULT 'udhetar' CHECK (roli IN ('udhetar', 'shofer'))
);

ALTER TABLE udhetimet ADD COLUMN IF NOT EXISTS shofer_id TEXT;

CREATE TABLE IF NOT EXISTS kerkesa_vendesh (
  id UUID NOT NULL DEFAULT gen_random_uuid(),
  udhetim_id TEXT NOT NULL REFERENCES udhetimet(id) ON DELETE CASCADE,
  udhetari_id TEXT NOT NULL REFERENCES profilet(github_id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('nepritje', 'pranuar')),
  krijuar_me TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  perditesuar_me TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (udhetim_id, udhetari_id)
);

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

INSERT INTO udhetimet (id, nisja, destinacioni, ora, vendtakimi, vende)
VALUES ('2', 'Ferizaj', 'AAB', '08:15', 'Stacioni kryesor', 2)
ON CONFLICT (id) DO NOTHING;

UPDATE udhetimet u
SET vende = 2
WHERE u.id = '2'
  AND NOT EXISTS (
    SELECT 1
    FROM kerkesa_vendesh k
    WHERE k.udhetim_id = u.id
  );

INSERT INTO udhetimet (id, nisja, destinacioni, ora, vendtakimi, vende)
VALUES
  ('1', 'Prishtinë', 'AAB', '08:00', 'Stacioni i autobusëve', 2),
  ('2', 'Fushë Kosovë', 'AAB', '08:15', 'Te stacioni kryesor', 1),
  ('3', 'Lipjan', 'AAB', '07:45', 'Qendra e qytetit', 0)
ON CONFLICT (id) DO NOTHING;

SELECT * FROM udhetimet ORDER BY id;
