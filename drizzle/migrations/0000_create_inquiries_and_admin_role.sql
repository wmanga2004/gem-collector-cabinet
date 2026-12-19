CREATE TYPE public.app_role AS ENUM ('admin');
CREATE TYPE public.inquiry_status AS ENUM ('new', 'contacted', 'done');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read their own roles" ON public.user_roles
  FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE TABLE public.inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  product_id text NOT NULL CHECK (char_length(product_id) BETWEEN 1 AND 64),
  piece_name text NOT NULL CHECK (char_length(piece_name) BETWEEN 1 AND 200),
  price numeric(10, 2) NOT NULL CHECK (price >= 0),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
  phone text NOT NULL CHECK (char_length(phone) BETWEEN 7 AND 20),
  street text NOT NULL CHECK (char_length(street) BETWEEN 1 AND 120),
  city text NOT NULL CHECK (char_length(city) BETWEEN 1 AND 60),
  region text NOT NULL CHECK (char_length(region) BETWEEN 1 AND 60),
  postal_code text NOT NULL CHECK (char_length(postal_code) BETWEEN 1 AND 16),
  country text NOT NULL CHECK (char_length(country) BETWEEN 1 AND 60),
  message text NOT NULL DEFAULT '' CHECK (char_length(message) <= 500),
  status public.inquiry_status NOT NULL DEFAULT 'new'
);
CREATE INDEX inquiries_created_at_idx ON public.inquiries (created_at DESC, id);
CREATE INDEX inquiries_status_idx ON public.inquiries (status);

GRANT INSERT ON public.inquiries TO anon, authenticated;
GRANT SELECT, UPDATE ON public.inquiries TO authenticated;
GRANT ALL ON public.inquiries TO service_role;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit a new inquiry" ON public.inquiries
  FOR INSERT TO anon, authenticated WITH CHECK (status = 'new');
CREATE POLICY "Admins can read inquiries" ON public.inquiries
  FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins can update inquiries" ON public.inquiries
  FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));