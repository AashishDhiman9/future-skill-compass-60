DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'profiles'
      AND policyname = 'Admin can view all profiles'
  ) THEN
    DROP POLICY "Admin can view all profiles" ON public.profiles;
  END IF;

  CREATE POLICY "Admin can view all profiles"
    ON public.profiles FOR SELECT
    USING ((auth.jwt() ->> 'email') = 'aashishdhiman2021@gmail.com');
END
$$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'profiles'
      AND policyname = 'Admin can update profile roles'
  ) THEN
    DROP POLICY "Admin can update profile roles" ON public.profiles;
  END IF;

  CREATE POLICY "Admin can update profile roles"
    ON public.profiles FOR UPDATE
    USING ((auth.jwt() ->> 'email') = 'aashishdhiman2021@gmail.com')
    WITH CHECK ((auth.jwt() ->> 'email') = 'aashishdhiman2021@gmail.com');
END
$$;

DROP POLICY IF EXISTS "Authenticated users can view mentors" ON public.mentors;
CREATE POLICY "Authenticated users can view mentors"
  ON public.mentors FOR SELECT
  USING (
    approval_status = 'approved'
    OR auth.uid() = user_id
    OR (auth.jwt() ->> 'email') = 'aashishdhiman2021@gmail.com'
  );

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'mentors'
      AND policyname = 'Admin can update mentor approval'
  ) THEN
    DROP POLICY "Admin can update mentor approval" ON public.mentors;
  END IF;

  CREATE POLICY "Admin can update mentor approval"
    ON public.mentors FOR UPDATE
    USING ((auth.jwt() ->> 'email') = 'aashishdhiman2021@gmail.com')
    WITH CHECK ((auth.jwt() ->> 'email') = 'aashishdhiman2021@gmail.com');
END
$$;
