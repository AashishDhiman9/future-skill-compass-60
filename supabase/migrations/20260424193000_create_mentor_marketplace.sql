DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_type
    WHERE typname = 'app_role'
      AND typnamespace = 'public'::regnamespace
  ) THEN
    CREATE TYPE public.app_role AS ENUM ('user', 'mentor');
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_type
    WHERE typname = 'booking_status'
      AND typnamespace = 'public'::regnamespace
  ) THEN
    CREATE TYPE public.booking_status AS ENUM ('pending', 'confirmed', 'cancelled');
  END IF;
END
$$;

UPDATE public.profiles
SET id = user_id
WHERE id IS DISTINCT FROM user_id;

ALTER TABLE public.profiles
  ALTER COLUMN id DROP DEFAULT;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS role public.app_role NOT NULL DEFAULT 'user',
  ADD COLUMN IF NOT EXISTS avatar_url TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'profiles_id_fkey'
      AND conrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_id_fkey
      FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'profiles_user_id_matches_id'
      AND conrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_user_id_matches_id CHECK (user_id = id);
  END IF;
END
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    user_id,
    name,
    email,
    class,
    stream,
    role,
    avatar_url
  )
  VALUES (
    NEW.id,
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.raw_user_meta_data->>'full_name', ''),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'class', ''),
    COALESCE(NEW.raw_user_meta_data->>'stream', ''),
    COALESCE((NEW.raw_user_meta_data->>'role')::public.app_role, 'user'),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO UPDATE
  SET
    user_id = EXCLUDED.user_id,
    email = COALESCE(EXCLUDED.email, public.profiles.email),
    name = COALESCE(NULLIF(EXCLUDED.name, ''), public.profiles.name),
    class = COALESCE(NULLIF(EXCLUDED.class, ''), public.profiles.class),
    stream = COALESCE(NULLIF(EXCLUDED.stream, ''), public.profiles.stream),
    role = COALESCE(EXCLUDED.role, public.profiles.role),
    avatar_url = COALESCE(EXCLUDED.avatar_url, public.profiles.avatar_url);

  RETURN NEW;
END;
$$;

DROP POLICY IF EXISTS "Authenticated users can view mentor profiles" ON public.profiles;
CREATE POLICY "Authenticated users can view mentor profiles"
  ON public.profiles FOR SELECT
  USING (
    auth.role() = 'authenticated'
    AND role = 'mentor'
  );

CREATE TABLE IF NOT EXISTS public.mentors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  expertise TEXT NOT NULL,
  experience INTEGER NOT NULL CHECK (experience >= 0),
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  bio TEXT NOT NULL,
  skills TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.mentors ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can view mentors" ON public.mentors;
CREATE POLICY "Authenticated users can view mentors"
  ON public.mentors FOR SELECT
  USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Mentors can insert own mentor profile" ON public.mentors;
CREATE POLICY "Mentors can insert own mentor profile"
  ON public.mentors FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Mentors can update own mentor profile" ON public.mentors;
CREATE POLICY "Mentors can update own mentor profile"
  ON public.mentors FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Mentors can delete own mentor profile" ON public.mentors;
CREATE POLICY "Mentors can delete own mentor profile"
  ON public.mentors FOR DELETE
  USING (auth.uid() = user_id);

DROP TRIGGER IF EXISTS mentors_updated_at ON public.mentors;
CREATE TRIGGER mentors_updated_at
  BEFORE UPDATE ON public.mentors
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  mentor_id UUID NOT NULL REFERENCES public.mentors(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  time TIME NOT NULL,
  meet_link TEXT,
  status public.booking_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users and mentors can view related bookings" ON public.bookings;
CREATE POLICY "Users and mentors can view related bookings"
  ON public.bookings FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1
      FROM public.mentors
      WHERE public.mentors.id = mentor_id
        AND public.mentors.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can create own bookings" ON public.bookings;
CREATE POLICY "Users can create own bookings"
  ON public.bookings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users and mentors can update related bookings" ON public.bookings;
CREATE POLICY "Users and mentors can update related bookings"
  ON public.bookings FOR UPDATE
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1
      FROM public.mentors
      WHERE public.mentors.id = mentor_id
        AND public.mentors.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can delete own pending bookings" ON public.bookings;
CREATE POLICY "Users can delete own pending bookings"
  ON public.bookings FOR DELETE
  USING (
    auth.uid() = user_id
    AND status = 'pending'
  );

DROP TRIGGER IF EXISTS bookings_updated_at ON public.bookings;
CREATE TRIGGER bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX IF NOT EXISTS profiles_role_idx
  ON public.profiles (role);

CREATE INDEX IF NOT EXISTS mentors_user_id_idx
  ON public.mentors (user_id);

CREATE INDEX IF NOT EXISTS mentors_price_idx
  ON public.mentors (price);

CREATE INDEX IF NOT EXISTS bookings_user_id_date_idx
  ON public.bookings (user_id, date);

CREATE INDEX IF NOT EXISTS bookings_mentor_id_date_idx
  ON public.bookings (mentor_id, date);
