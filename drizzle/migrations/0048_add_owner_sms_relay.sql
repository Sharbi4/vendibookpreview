CREATE TABLE public.sms_owner_relay_config (
  id text PRIMARY KEY DEFAULT 'default' CHECK (id = 'default'),
  owner_phone_e164 text NOT NULL CHECK (owner_phone_e164 ~ '^\+1[0-9]{10}$'),
  owner_number_verified boolean NOT NULL DEFAULT false,
  enabled boolean NOT NULL DEFAULT false,
  verification_code_hash text,
  verification_expires_at timestamptz,
  verification_attempts integer NOT NULL DEFAULT 0,
  verification_sent_at timestamptz,
  verified_at timestamptz,
  verified_by uuid,
  updated_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT owner_relay_enabled_requires_verification CHECK (enabled = false OR owner_number_verified = true)
);
GRANT ALL ON public.sms_owner_relay_config TO service_role;
ALTER TABLE public.sms_owner_relay_config ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.sms_owner_relay_config IS 'Server-only owner SMS relay settings. No anon or authenticated Data API grants; use the admin-gated edge function.';
INSERT INTO public.sms_owner_relay_config (owner_phone_e164) VALUES ('+15205511113');

CREATE TABLE public.sms_owner_relay_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference text NOT NULL UNIQUE CHECK (reference ~ '^[A-Z2-9]{8}$'),
  customer_phone_e164 text NOT NULL,
  support_ticket_id uuid REFERENCES public.support_tickets(id) ON DELETE SET NULL,
  inbound_message_sid text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  last_reply_at timestamptz
);
GRANT ALL ON public.sms_owner_relay_conversations TO service_role;
ALTER TABLE public.sms_owner_relay_conversations ENABLE ROW LEVEL SECURITY;
CREATE INDEX sms_owner_relay_conversations_customer_idx ON public.sms_owner_relay_conversations(customer_phone_e164, created_at DESC);
CREATE INDEX sms_owner_relay_conversations_expiry_idx ON public.sms_owner_relay_conversations(expires_at);
COMMENT ON TABLE public.sms_owner_relay_conversations IS 'Server-only exact owner-reply references. References expire and never select a recipient from the latest message.';

CREATE TABLE public.sms_owner_relay_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference text,
  event_type text NOT NULL,
  provider_message_sid text,
  status text NOT NULL,
  detail text,
  actor_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.sms_owner_relay_events TO service_role;
ALTER TABLE public.sms_owner_relay_events ENABLE ROW LEVEL SECURITY;
CREATE UNIQUE INDEX sms_owner_relay_events_sid_idx ON public.sms_owner_relay_events(provider_message_sid) WHERE provider_message_sid IS NOT NULL;
CREATE INDEX sms_owner_relay_events_created_idx ON public.sms_owner_relay_events(created_at DESC);
COMMENT ON TABLE public.sms_owner_relay_events IS 'Server-only audit trail for owner verification, alerts, commands, blocks and replies; verification codes are never stored.';

INSERT INTO public.sms_preferences (phone_e164, transactional_status, consent_source, consent_version)
SELECT '+15205511113', 'opted_in', 'founder_operational_relay_authorization', 'owner-relay-2026-11-29'
WHERE NOT EXISTS (SELECT 1 FROM public.sms_preferences WHERE phone_e164 = '+15205511113');