CREATE TABLE public.newsletter_highlights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('featured','new','rental','post')),
  item_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (campaign_id, kind, item_key)
);
GRANT ALL ON public.newsletter_highlights TO service_role;
GRANT SELECT ON public.newsletter_highlights TO authenticated;
ALTER TABLE public.newsletter_highlights ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view newsletter highlights" ON public.newsletter_highlights
  FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX newsletter_highlights_kind_item_idx ON public.newsletter_highlights (kind, item_key, created_at DESC);
INSERT INTO public.newsletter_highlights (campaign_id, kind, item_key) VALUES
 ('whats-new-2026-12-05','post','food-truck-rental-generator-shore-power-costs'),
 ('whats-new-2026-12-05','post','food-trailer-rental-delivery-costs-insurance');