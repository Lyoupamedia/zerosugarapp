# Zero Sugar — بدون سكر

Arabic (RTL) habit tracker to help users quit white sugar and white bread. Motivating, minimal UI blending Notion + Duolingo + Apple Health.

## Scope (MVP v1)

1. **Auth** — Email + Google via Lovable Cloud (Supabase). Welcome screen with "ابدأ رحلتك" / "تسجيل الدخول".
2. **Onboarding** — Name, goal (sugar/bread/both), difficulty, notification pref, start date, optional weight & target.
3. **Dashboard** — Streak cards, today check-in buttons, progress stats, daily motivational quote (Arabic).
4. **Food Log** — Breakfast/lunch/dinner/snack with optional photo (Storage), notes, "contains sugar?" / "contains bread?" flags.
5. **Relapse Tracker** — Reason picker (stress/party/restaurant/travel/craving/boredom/other), history list, simple pattern insight (most common weekday).
6. **Statistics** — Recharts: weekly/monthly/yearly views for clean days, streaks, relapses, commitment %.
7. **Achievements** — Badge grid, auto-unlocked from streak milestones (1/7/14/30/60/90/180/365 + Sugar Warrior / Bread Warrior / Iron Discipline).
8. **Challenges** — Pre-seeded challenges (7 days no sugar, 14 no bread, 30 reset); user can join, progress tracked from daily check-ins.

## Design direction

- Arabic-first, `dir="rtl"`, `lang="ar"`, Cairo or Tajawal font via `<link>` in `__root.tsx`.
- Warm minimal palette: soft cream background, deep green (progress), warm amber (streak fire), muted red (relapse). Defined as oklch tokens in `src/styles.css`.
- Rounded cards, generous spacing, large numerals for streaks, subtle gradients for streak cards, shadcn components themed via tokens.
- Bottom tab nav on mobile (Home / Log / Stats / Achievements / Profile), sidebar on desktop.

I'll generate 3 rendered design directions after plan approval so you pick the visual style before I implement.

## Routes (TanStack Router)

```
/                         public welcome
/auth                     login/signup (email + Google)
/_authenticated/onboarding
/_authenticated/dashboard (home)
/_authenticated/log       food log
/_authenticated/relapse   new relapse + history
/_authenticated/stats
/_authenticated/achievements
/_authenticated/challenges
/_authenticated/profile
```

## Data model (Lovable Cloud / Postgres)

- `profiles(id→auth.users, name, goal, difficulty, notify_pref, start_date, weight, target_weight, created_at)`
- `daily_checkins(id, user_id, date, sugar_clean bool, bread_clean bool)` unique(user_id,date)
- `meals(id, user_id, date, meal_type, notes, photo_path, has_sugar, has_bread, created_at)`
- `relapses(id, user_id, date, type[sugar|bread|both], reason, note)`
- `achievements(id, user_id, code, unlocked_at)` unique(user_id,code)
- `challenges(id, code, title_ar, description_ar, duration_days, type)` — seeded
- `user_challenges(id, user_id, challenge_id, started_at, completed_at, status)`
- `quotes(id, text_ar, author)` — seeded (~30 Arabic quotes)

RLS: user-scoped policies on all user tables (`auth.uid() = user_id`). `quotes` and `challenges` readable by authenticated. Storage bucket `meal-photos` with per-user folder policies. Explicit GRANTs per template rules.

Streaks derived by SQL function `get_streaks(user_id)` reading `daily_checkins`; achievements unlocked client-side after each check-in via a server function that inserts new badges.

## Technical notes

- `createServerFn` for check-in write + achievement evaluation, relapse insert, and stats queries.
- Recharts for charts; date-fns with Arabic locale.
- react-hook-form + zod for onboarding & meal forms.
- Auth: Lovable Cloud email/password + Google (via `lovable.auth.signInWithOAuth`, redirect to `/auth`).
- `profiles` row auto-created via `handle_new_user` trigger.
- Motivation quote: server fn returns deterministic quote-of-day per user (`quotes[hash(user_id+date) % count]`).
- All UI strings in Arabic; no i18n framework needed for v1.

## Out of scope (v1)

- Push notifications (store preference only; no delivery).
- Social/friends, leaderboards, sharing.
- Calorie/macro tracking.
- Realtime multi-device sync beyond Supabase defaults (single-user app doesn't need channels).

## Build order

1. Enable Lovable Cloud + migration (schema, RLS, grants, seed quotes & challenges, storage bucket).
2. Design directions → user picks → apply tokens/fonts.
3. Auth + welcome + onboarding.
4. Dashboard with streak/check-in/quote.
5. Food log + photo upload.
6. Relapse tracker.
7. Stats + charts.
8. Achievements + challenges.
9. Profile/settings + polish pass.

Approve to proceed — I'll start with design directions, then Cloud + schema.
