-- PurrSync Sydney: Initial Supabase (PostgreSQL) Schema
-- Migration: 001_initial_schema.sql

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enum types for strong data integrity
DO $$ BEGIN
  CREATE TYPE cat_life_stage AS ENUM ('Kitten', 'Juvenile', 'Adult', 'Senior');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE cat_coat AS ENUM ('Short', 'Medium', 'Long');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE cat_status AS ENUM ('available', 'adopted', 'on_hold', 'removed');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE sync_status AS ENUM ('running', 'completed', 'failed');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Primary cats table
CREATE TABLE IF NOT EXISTS public.cats (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_platform   TEXT NOT NULL,
  source_listing_id TEXT NOT NULL,
  canonical_url     TEXT NOT NULL,
  name              TEXT NOT NULL,
  suburb            TEXT NOT NULL,
  region            TEXT NOT NULL,
  life_stage        cat_life_stage NOT NULL,
  age_label         TEXT NOT NULL,
  breed             TEXT NOT NULL DEFAULT 'Domestic Short Hair',
  coat              cat_coat NOT NULL DEFAULT 'Short',
  fee_aud           INTEGER NOT NULL CHECK (fee_aud >= 0),
  desexed           BOOLEAN NOT NULL DEFAULT false,
  microchipped      BOOLEAN NOT NULL DEFAULT false,
  vaccinated        BOOLEAN NOT NULL DEFAULT false,
  microchip_number  TEXT,
  image_url         TEXT NOT NULL,
  bio_raw           TEXT NOT NULL,
  archetype         TEXT NOT NULL,
  quirk             TEXT NOT NULL,
  traits_json       JSONB NOT NULL DEFAULT '{}'::jsonb,
  status            cat_status NOT NULL DEFAULT 'available',
  last_verified_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT cats_source_unique UNIQUE (source_platform, source_listing_id),
  CONSTRAINT cats_gumtree_guardrail CHECK (
    source_platform <> 'gumtree'
    OR (fee_aud <= 400 AND microchipped = true AND microchip_number IS NOT NULL)
  )
);

-- Indexes for fast lifestyle filtering
CREATE INDEX IF NOT EXISTS idx_cats_status ON public.cats (status);
CREATE INDEX IF NOT EXISTS idx_cats_region ON public.cats (region);
CREATE INDEX IF NOT EXISTS idx_cats_life_stage ON public.cats (life_stage);
CREATE INDEX IF NOT EXISTS idx_cats_fee_aud ON public.cats (fee_aud);
CREATE INDEX IF NOT EXISTS idx_cats_source_platform ON public.cats (source_platform);
CREATE INDEX IF NOT EXISTS idx_cats_traits_gin ON public.cats USING GIN (traits_json);

-- Ingestion & verification sync logs
CREATE TABLE IF NOT EXISTS public.sync_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform        TEXT NOT NULL,
  started_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at     TIMESTAMPTZ,
  status          sync_status NOT NULL DEFAULT 'running',
  fetched_count   INTEGER NOT NULL DEFAULT 0,
  upserted_count  INTEGER NOT NULL DEFAULT 0,
  skipped_count   INTEGER NOT NULL DEFAULT 0,
  error_message   TEXT
);

CREATE INDEX IF NOT EXISTS idx_sync_logs_platform_started
  ON public.sync_logs (platform, started_at DESC);

-- Row Level Security (RLS)
ALTER TABLE public.cats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sync_logs ENABLE ROW LEVEL SECURITY;

-- Public read access for available/verified cats
DROP POLICY IF EXISTS "Public can read cats" ON public.cats;
CREATE POLICY "Public can read cats"
  ON public.cats
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Service role has full access (used by /scripts/ingest.ts and /api/verify-listing)
DROP POLICY IF EXISTS "Service role manages cats" ON public.cats;
CREATE POLICY "Service role manages cats"
  ON public.cats
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Service role manages sync_logs" ON public.sync_logs;
CREATE POLICY "Service role manages sync_logs"
  ON public.sync_logs
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Explicit table-level privileges (required alongside RLS in Postgres)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT ON public.cats TO anon, authenticated;
GRANT ALL ON public.cats TO service_role;
GRANT ALL ON public.sync_logs TO service_role;
