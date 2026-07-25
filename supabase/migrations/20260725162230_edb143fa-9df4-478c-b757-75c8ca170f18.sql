
-- ============ ENUMS ============
CREATE TYPE public.goal_type AS ENUM ('sugar', 'bread', 'both');
CREATE TYPE public.difficulty_level AS ENUM ('easy', 'medium', 'hard');
CREATE TYPE public.meal_type AS ENUM ('breakfast', 'lunch', 'dinner', 'snack');
CREATE TYPE public.relapse_type AS ENUM ('sugar', 'bread', 'both');
CREATE TYPE public.relapse_reason AS ENUM ('stress', 'party', 'restaurant', 'travel', 'craving', 'boredom', 'other');

-- ============ PROFILES ============
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT,
  goal public.goal_type,
  difficulty public.difficulty_level,
  notifications_enabled BOOLEAN NOT NULL DEFAULT true,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  weight NUMERIC(5,2),
  target_weight NUMERIC(5,2),
  onboarded BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile select" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "own profile insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- ============ DAILY CHECKINS ============
CREATE TABLE public.daily_checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  sugar_clean BOOLEAN,
  bread_clean BOOLEAN,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, date)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.daily_checkins TO authenticated;
GRANT ALL ON public.daily_checkins TO service_role;
ALTER TABLE public.daily_checkins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own checkins all" ON public.daily_checkins FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============ MEALS ============
CREATE TABLE public.meals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  meal_type public.meal_type NOT NULL,
  notes TEXT,
  photo_path TEXT,
  has_sugar BOOLEAN NOT NULL DEFAULT false,
  has_bread BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.meals TO authenticated;
GRANT ALL ON public.meals TO service_role;
ALTER TABLE public.meals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own meals all" ON public.meals FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============ RELAPSES ============
CREATE TABLE public.relapses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  type public.relapse_type NOT NULL,
  reason public.relapse_reason NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.relapses TO authenticated;
GRANT ALL ON public.relapses TO service_role;
ALTER TABLE public.relapses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own relapses all" ON public.relapses FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============ ACHIEVEMENTS ============
CREATE TABLE public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, code)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.achievements TO authenticated;
GRANT ALL ON public.achievements TO service_role;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own achievements all" ON public.achievements FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============ CHALLENGES (global catalog) ============
CREATE TABLE public.challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  title_ar TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  duration_days INT NOT NULL,
  type public.relapse_type NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.challenges TO authenticated;
GRANT ALL ON public.challenges TO service_role;
ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "challenges readable" ON public.challenges FOR SELECT TO authenticated USING (true);

-- ============ USER CHALLENGES ============
CREATE TABLE public.user_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  challenge_id UUID NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
  started_at DATE NOT NULL DEFAULT CURRENT_DATE,
  completed_at DATE,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, challenge_id, started_at)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_challenges TO authenticated;
GRANT ALL ON public.user_challenges TO service_role;
ALTER TABLE public.user_challenges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own user_challenges all" ON public.user_challenges FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============ QUOTES ============
CREATE TABLE public.quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  text_ar TEXT NOT NULL,
  author TEXT
);
GRANT SELECT ON public.quotes TO authenticated;
GRANT ALL ON public.quotes TO service_role;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "quotes readable" ON public.quotes FOR SELECT TO authenticated USING (true);

-- ============ UPDATED_AT TRIGGER ============
CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS TRIGGER
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER daily_checkins_updated_at BEFORE UPDATE ON public.daily_checkins
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ AUTO-CREATE PROFILE ON SIGNUP ============
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'name', NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============ SEED CHALLENGES ============
INSERT INTO public.challenges (code, title_ar, description_ar, duration_days, type) VALUES
  ('no_sugar_7', '٧ أيام بدون سكر', 'تحدَّ نفسك أسبوعاً كاملاً بدون سكر مضاف.', 7, 'sugar'),
  ('no_bread_14', '١٤ يوم بدون خبز أبيض', 'أسبوعان بلا خبز أبيض. استبدله بالحبوب الكاملة.', 14, 'bread'),
  ('reset_30', '٣٠ يوم إعادة ضبط', 'شهر كامل بدون سكر ولا خبز أبيض. تغيير حقيقي.', 30, 'both');

-- ============ SEED ARABIC QUOTES ============
INSERT INTO public.quotes (text_ar, author) VALUES
  ('الانضباط هو اختيار ما تريده الآن مقابل ما تريده بشدة.', NULL),
  ('صحتك هي استثمارك الأكبر، وليست عقبة في طريق استمتاعك.', NULL),
  ('كل يوم تصمد فيه هو انتصار على نسختك القديمة.', NULL),
  ('السكر يعطيك لذة لحظة، والصحة تعطيك سنوات.', NULL),
  ('لست بحاجة إلى قوة إرادة كبيرة، بل إلى عادة صغيرة تتكرر.', NULL),
  ('الصبر مفتاح كل تغيير حقيقي.', NULL),
  ('جسدك يستحق أن تعامله بلطف، ابدأ اليوم.', NULL),
  ('لا تكسر السلسلة. يوم واحد في كل مرة.', NULL),
  ('الأمس ذكرى، والغد أمل، واليوم فرصة.', NULL),
  ('الصحة تاج على رؤوس الأصحاء لا يراه إلا المرضى.', NULL),
  ('من جدَّ وجد، ومن زرع حصد.', NULL),
  ('قوتك أكبر من رغبتك في اللحظة.', NULL),
  ('التقدم أهم من الكمال.', NULL),
  ('كوب ماء الآن خير من ندم لاحق.', NULL),
  ('السكر الأبيض ليس طعاماً، بل عادة يمكن كسرها.', NULL),
  ('عندما تشتهي، تنفَّس عشراً ثم قرر.', NULL),
  ('أنت أقوى مما تظن.', NULL),
  ('العادة الجديدة تحتاج ٢١ يوماً، والحرية تحتاج قراراً واحداً.', NULL),
  ('لا شيء يذوق أحلى من صحتك.', NULL),
  ('كل خطوة صغيرة تحسبها الأيام.', NULL),
  ('ثباتك اليوم يصنع نتائجك غداً.', NULL),
  ('حرِّر جسدك من إدمان السكر.', NULL),
  ('الطعام النظيف يصنع عقلاً صافياً.', NULL),
  ('لا تقاس الرحلة بالسرعة، بل بالاستمرار.', NULL),
  ('كل يوم بدون سكر هو هدية لجسدك.', NULL),
  ('ابتسامتك أهم من قطعة حلوى.', NULL),
  ('لا تدع لحظة ضعف تمحو أسابيع من الجهد.', NULL),
  ('الصحة ليست وجهة، بل طريقة حياة.', NULL),
  ('من يزرع الانضباط يحصد الحرية.', NULL),
  ('أنت في تحوُّل. لا تتوقف.', NULL);
