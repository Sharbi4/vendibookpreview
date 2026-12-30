CREATE TABLE public.geo_lookup_cache (
  cache_key text PRIMARY KEY,
  payload jsonb NOT NULL,
  fetched_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.geo_lookup_cache TO service_role;
ALTER TABLE public.geo_lookup_cache ENABLE ROW LEVEL SECURITY;
CREATE INDEX geo_lookup_cache_fetched_at_idx ON public.geo_lookup_cache (fetched_at);