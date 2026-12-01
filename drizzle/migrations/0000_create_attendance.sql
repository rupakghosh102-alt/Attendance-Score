CREATE TYPE public.attendance_status AS ENUM ('present','absent','holiday');

CREATE TABLE public.semesters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT semester_dates CHECK (end_date >= start_date)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.semesters TO authenticated;
GRANT ALL ON public.semesters TO service_role;
ALTER TABLE public.semesters ENABLE ROW LEVEL SECURITY;
CREATE INDEX semesters_user_idx ON public.semesters (user_id, created_at DESC);
CREATE POLICY "own semesters select" ON public.semesters FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "own semesters insert" ON public.semesters FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "own semesters update" ON public.semesters FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "own semesters delete" ON public.semesters FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  semester_id uuid NOT NULL REFERENCES public.semesters(id) ON DELETE CASCADE,
  date date NOT NULL,
  status public.attendance_status NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (semester_id, date)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.attendance TO authenticated;
GRANT ALL ON public.attendance TO service_role;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
CREATE INDEX attendance_user_idx ON public.attendance (user_id);
CREATE POLICY "own attendance select" ON public.attendance FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "own attendance insert" ON public.attendance FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND semester_id IN (SELECT id FROM public.semesters WHERE user_id = (select auth.uid())));
CREATE POLICY "own attendance update" ON public.attendance FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()) AND semester_id IN (SELECT id FROM public.semesters WHERE user_id = (select auth.uid())));
CREATE POLICY "own attendance delete" ON public.attendance FOR DELETE TO authenticated USING (user_id = (select auth.uid()));