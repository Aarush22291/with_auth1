-- =========================
-- Roles
-- =========================
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read their own roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- =========================
-- updated_at helper
-- =========================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- =========================
-- Drives (editable content)
-- =========================
CREATE TABLE public.drives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  subtitle text NOT NULL DEFAULT '',
  location text NOT NULL DEFAULT '',
  tag text NOT NULL DEFAULT '',
  caption text NOT NULL DEFAULT '',
  paragraphs text[] NOT NULL DEFAULT '{}',
  sort_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.drives TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.drives TO authenticated;
GRANT ALL ON public.drives TO service_role;

ALTER TABLE public.drives ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Published drives are public"
  ON public.drives FOR SELECT
  TO anon, authenticated
  USING (published = true OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert drives"
  ON public.drives FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update drives"
  ON public.drives FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete drives"
  ON public.drives FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER trg_drives_updated_at
  BEFORE UPDATE ON public.drives
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =========================
-- Contact submissions
-- =========================
CREATE TABLE public.contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  topic text NOT NULL DEFAULT 'General',
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT INSERT ON public.contact_submissions TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.contact_submissions TO authenticated;
GRANT ALL ON public.contact_submissions TO service_role;

ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit a contact message"
  ON public.contact_submissions FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(name) BETWEEN 1 AND 120
    AND char_length(email) BETWEEN 3 AND 200
    AND char_length(message) BETWEEN 1 AND 5000
  );

CREATE POLICY "Admins can read contact messages"
  ON public.contact_submissions FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete contact messages"
  ON public.contact_submissions FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- =========================
-- Donation intents
-- =========================
CREATE TABLE public.donation_intents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  amount_inr integer NOT NULL,
  frequency text NOT NULL DEFAULT 'one-time',
  donor_name text,
  donor_email text,
  message text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT INSERT ON public.donation_intents TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.donation_intents TO authenticated;
GRANT ALL ON public.donation_intents TO service_role;

ALTER TABLE public.donation_intents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can record a donation intent"
  ON public.donation_intents FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    amount_inr BETWEEN 5 AND 10000000
    AND frequency IN ('one-time', 'monthly')
  );

CREATE POLICY "Admins can read donation intents"
  ON public.donation_intents FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- =========================
-- Seed drives
-- =========================
INSERT INTO public.drives (slug, title, subtitle, location, tag, caption, sort_order, paragraphs)
VALUES
(
  'autonomous-ai-agent-teams',
  'Building Autonomous AI Agent Teams',
  'Empowering Students with the Future of Artificial Intelligence',
  'Online',
  '2-day workshop',
  'AI-building workshop for teens 💻',
  10,
  ARRAY[
    'Yuvkriti successfully conducted a two-day workshop, "Building Autonomous AI Agent Teams," aimed at introducing participants to the rapidly growing field of Multi-Agent Artificial Intelligence Systems.',
    'The workshop brought together students and technology enthusiasts eager to explore how autonomous AI agents can collaborate to solve complex tasks. Through interactive sessions, practical demonstrations, and hands-on activities, participants gained valuable insights into the design and implementation of AI-powered workflows.',
    'During the program, attendees learned the fundamentals of autonomous AI agents, agent communication, workflow automation, and the architecture of multi-agent systems. The workshop focused on practical applications, enabling participants to understand how AI can be used for research, content generation, analysis, and task automation.',
    'Participants also worked on real-world use cases and projects, giving them exposure to emerging AI technologies and industry-relevant skills. The event concluded with project assignments and certification, encouraging learners to continue applying their knowledge beyond the workshop.',
    'This initiative reflects Yuvkriti''s commitment to making cutting-edge technology education accessible and empowering young learners with future-ready skills in Artificial Intelligence and innovation.'
  ]
),
(
  'english-learning-drive-chhattisgarh',
  'English Learning Drive – Chhattisgarh',
  '7 days. Kharsia. Confidence built one conversation at a time.',
  'Kharsia, Chhattisgarh',
  '7-day workshop',
  '7-day spoken English workshop ✨',
  20,
  ARRAY[
    'As part of Yuvkriti''s commitment to empowering young minds through education, we successfully conducted a 7-day English Learning Drive for underprivileged children aged 10–12 years in Kharsia, Chhattisgarh.',
    'The program was designed to make English learning engaging, interactive, and enjoyable. Throughout the week, students participated in activities focused on improving their vocabulary, speaking confidence, reading skills, and everyday communication. Through games, conversations, storytelling sessions, and interactive exercises, children were encouraged to learn in a fun and supportive environment.',
    'Beyond academics, the drive aimed to build confidence and create a positive learning experience. The enthusiasm and curiosity shown by the students made every session memorable, and it was inspiring to witness their growth over the course of the program.',
    'To celebrate the successful completion of the drive, the children enjoyed a special pizza party, creating moments of joy, laughter, and togetherness. The event served as a reminder that learning becomes most impactful when combined with encouragement, creativity, and fun.',
    'This initiative reflects Yuvkriti''s vision of making quality education accessible to every child and helping young learners develop the skills and confidence needed for a brighter future.'
  ]
);
