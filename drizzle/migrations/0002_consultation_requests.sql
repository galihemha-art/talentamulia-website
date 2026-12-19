CREATE TABLE public.consultation_requests (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, phone text NOT NULL, email text, time_pref text NOT NULL CHECK (time_pref IN ('Pagi','Siang','Sore')), session_mode text NOT NULL CHECK (session_mode IN ('tatap_muka','zoom','gmeet')), preferred_date date, status text NOT NULL DEFAULT 'baru' CHECK (status IN ('baru','dihubungi','terjadwal','batal')), created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX consultation_requests_created_at_idx ON public.consultation_requests (created_at DESC);
GRANT ALL ON public.consultation_requests TO service_role;
REVOKE ALL ON public.consultation_requests FROM anon, authenticated;
ALTER TABLE public.consultation_requests ENABLE ROW LEVEL SECURITY;