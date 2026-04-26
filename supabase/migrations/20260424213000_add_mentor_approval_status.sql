DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_type
    WHERE typname = 'mentor_approval_status'
      AND typnamespace = 'public'::regnamespace
  ) THEN
    CREATE TYPE public.mentor_approval_status AS ENUM ('pending', 'approved', 'rejected');
  END IF;
END
$$;

ALTER TABLE public.mentors
  ADD COLUMN IF NOT EXISTS approval_status public.mentor_approval_status NOT NULL DEFAULT 'pending';

UPDATE public.mentors
SET approval_status = 'approved'
WHERE user_id IN (
  SELECT id
  FROM public.profiles
  WHERE role = 'mentor'
);

DROP POLICY IF EXISTS "Authenticated users can view mentors" ON public.mentors;
CREATE POLICY "Authenticated users can view mentors"
  ON public.mentors FOR SELECT
  USING (
    approval_status = 'approved'
    OR auth.uid() = user_id
  );

CREATE INDEX IF NOT EXISTS mentors_approval_status_idx
  ON public.mentors (approval_status);
