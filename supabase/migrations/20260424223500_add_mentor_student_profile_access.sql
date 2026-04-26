DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'profiles'
      AND policyname = 'Mentors can view booked student profiles'
  ) THEN
    DROP POLICY "Mentors can view booked student profiles" ON public.profiles;
  END IF;

  CREATE POLICY "Mentors can view booked student profiles"
    ON public.profiles FOR SELECT
    USING (
      EXISTS (
        SELECT 1
        FROM public.bookings
        JOIN public.mentors ON public.mentors.id = public.bookings.mentor_id
        WHERE public.bookings.user_id = public.profiles.id
          AND public.mentors.user_id = auth.uid()
      )
    );
END
$$;
