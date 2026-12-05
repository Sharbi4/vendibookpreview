CREATE TABLE public.seller_offer_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL,
  seller_id uuid NOT NULL,
  buyer_label text NOT NULL,
  amount_cents integer NOT NULL CHECK (amount_cents > 0),
  token_hash text NOT NULL UNIQUE,
  decision text CHECK (decision IN ('accepted','declined')),
  seller_message text CHECK (char_length(seller_message) <= 1000),
  responded_at timestamptz,
  expires_at timestamptz NOT NULL DEFAULT now() + interval '14 days',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.seller_offer_responses TO authenticated;
GRANT ALL ON public.seller_offer_responses TO service_role;
ALTER TABLE public.seller_offer_responses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins view offer responses" ON public.seller_offer_responses FOR SELECT TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));