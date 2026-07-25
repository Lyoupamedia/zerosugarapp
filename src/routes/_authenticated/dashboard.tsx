import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { computeStreak, computeLongestStreak, computeCleanDays, computeCommitmentPercent, todayKey, type Checkin } from "@/lib/streaks";
import { BADGES } from "@/lib/achievements";
import { Flame, Check, X, TrendingUp, Trophy, Sparkles, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "الرئيسية — بدون سكر" },
      { name: "description", content: "لوحة تحكم رحلتك اليومية." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Dashboard,
});

type Profile = {
  id: string;
  name: string | null;
  goal: "sugar" | "bread" | "both" | null;
  onboarded: boolean;
};

function Dashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [checkins, setCheckins] = useState<Checkin[]>([]);
  const [quote, setQuote] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const [{ data: p }, { data: c }, { data: q }] = await Promise.all([
      supabase.from("profiles").select("id, name, goal, onboarded").eq("id", u.user.id).single(),
      supabase.from("daily_checkins").select("date, sugar_clean, bread_clean").eq("user_id", u.user.id).order("date", { ascending: false }).limit(400),
      supabase.from("quotes").select("text_ar"),
    ]);
    if (!p?.onboarded) {
      navigate({ to: "/onboarding", replace: true });
      return;
    }
    setProfile(p as Profile);
    setCheckins((c as Checkin[]) ?? []);
    if (q && q.length > 0) {
      const day = new Date().getDate();
      setQuote(q[day % q.length].text_ar);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  async function checkTodayFor(field: "sugar_clean" | "bread_clean", clean: boolean) {
    setSaving(true);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const today = todayKey();
    const existing = checkins.find((c) => c.date === today);
    const row = {
      user_id: u.user.id,
      date: today,
      sugar_clean: field === "sugar_clean" ? clean : existing?.sugar_clean ?? null,
      bread_clean: field === "bread_clean" ? clean : existing?.bread_clean ?? null,
    };
    const { error } = await supabase.from("daily_checkins").upsert(row, { onConflict: "user_id,date" });
    if (error) {
      toast.error("فشل الحفظ");
      setSaving(false);
      return;
    }

    if (!clean) {
      // Record a relapse quickly – prompt via navigation
      const type = field === "sugar_clean" ? "sugar" : "bread";
      navigate({ to: "/relapse", search: { type } as any });
    } else {
      toast.success("أحسنت! يوم نظيف ✨");
    }

    await load();
    await evaluateAchievements();
    setSaving(false);
  }

  async function evaluateAchievements() {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const ctx = {
      sugarStreak: computeStreak(checkins, "sugar_clean"),
      breadStreak: computeStreak(checkins, "bread_clean"),
      longestSugar: computeLongestStreak(checkins, "sugar_clean"),
      longestBread: computeLongestStreak(checkins, "bread_clean"),
      totalCleanDays: computeCleanDays(checkins, "both") + computeCleanDays(checkins, "sugar") + computeCleanDays(checkins, "bread"),
    };
    const { data: existing } = await supabase.from("achievements").select("code").eq("user_id", u.user.id);
    const have = new Set((existing ?? []).map((a) => a.code));
    const toUnlock = BADGES.filter((b) => b.test(ctx) && !have.has(b.code));
    if (toUnlock.length > 0) {
      await supabase.from("achievements").insert(toUnlock.map((b) => ({ user_id: u.user!.id, code: b.code })));
      toUnlock.forEach((b) => toast.success(`إنجاز جديد: ${b.title_ar} ${b.icon}`, { duration: 4000 }));
    }
  }

  if (loading || !profile) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="size-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const goal = profile.goal ?? "both";
  const sugarStreak = computeStreak(checkins, "sugar_clean");
  const breadStreak = computeStreak(checkins, "bread_clean");
  const longestSugar = computeLongestStreak(checkins, "sugar_clean");
  const longestBread = computeLongestStreak(checkins, "bread_clean");
  const totalClean = computeCleanDays(checkins, goal);
  const weekly = computeCommitmentPercent(checkins, goal, 7);
  const monthly = computeCommitmentPercent(checkins, goal, 30);

  const today = todayKey();
  const todayCheck = checkins.find((c) => c.date === today);
  const showSugar = goal === "sugar" || goal === "both";
  const showBread = goal === "bread" || goal === "both";

  return (
    <div className="max-w-md mx-auto w-full px-5 pt-8">
      {/* Header */}
      <header className="flex items-center justify-between mb-6">
        <div>
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" })}
          </p>
          <h1 className="text-2xl font-bold text-foreground mt-0.5">
            أهلاً، {profile.name || "صديقي"}
          </h1>
        </div>
        <Link to="/profile" className="size-11 rounded-full bg-primary/10 text-primary font-bold text-lg flex items-center justify-center">
          {(profile.name?.[0] ?? "ب").toUpperCase()}
        </Link>
      </header>

      {/* Streak cards */}
      <section className="grid grid-cols-2 gap-3">
        {showSugar && (
          <StreakCard days={sugarStreak} label="بدون سكر" tone="emerald" />
        )}
        {showBread && (
          <StreakCard days={breadStreak} label="بدون خبز" tone="amber" />
        )}
        {!showSugar && !showBread && <StreakCard days={sugarStreak} label="بدون سكر" tone="emerald" />}
      </section>

      {/* Today check-in */}
      <section className="mt-7">
        <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">تسجيل اليوم</h2>
        <div className="space-y-3">
          {showSugar && (
            <CheckRow
              label="السكر المضاف"
              status={todayCheck?.sugar_clean ?? null}
              disabled={saving}
              onClean={() => checkTodayFor("sugar_clean", true)}
              onAte={() => checkTodayFor("sugar_clean", false)}
            />
          )}
          {showBread && (
            <CheckRow
              label="الخبز الأبيض"
              status={todayCheck?.bread_clean ?? null}
              disabled={saving}
              onClean={() => checkTodayFor("bread_clean", true)}
              onAte={() => checkTodayFor("bread_clean", false)}
            />
          )}
        </div>
      </section>

      {/* Progress */}
      <section className="mt-7">
        <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">تقدُّمك</h2>
        <div className="grid grid-cols-2 gap-3">
          <StatCard icon={TrendingUp} label="هذا الأسبوع" value={`${weekly}٪`} />
          <StatCard icon={TrendingUp} label="هذا الشهر" value={`${monthly}٪`} />
          <StatCard icon={Trophy} label="أطول سلسلة" value={`${Math.max(longestSugar, longestBread)} يوم`} />
          <StatCard icon={Sparkles} label="أيام نظيفة" value={`${totalClean}`} />
        </div>
      </section>

      {/* Quote */}
      {quote && (
        <section className="mt-7">
          <div className="bg-white p-5 rounded-3xl border border-border/60 shadow-sm">
            <span className="text-primary text-xs font-bold uppercase tracking-widest block mb-2">
              إلهام اليوم
            </span>
            <p className="text-base leading-relaxed text-foreground/90">"{quote}"</p>
          </div>
        </section>
      )}

      {/* Quick relapse */}
      <section className="mt-4 mb-8">
        <Link
          to="/relapse"
          className="w-full bg-white border border-border rounded-2xl p-4 flex items-center gap-3 active:scale-[0.99] transition-transform"
        >
          <div className="size-10 rounded-full bg-destructive/10 text-destructive flex items-center justify-center">
            <AlertCircle className="size-5" />
          </div>
          <div className="flex-1 text-right">
            <div className="font-semibold text-sm">سجّل زلة</div>
            <div className="text-xs text-muted-foreground">افهم أنماطك لتتجنبها</div>
          </div>
        </Link>
      </section>
    </div>
  );
}

function StreakCard({ days, label, tone }: { days: number; label: string; tone: "emerald" | "amber" }) {
  const bg = tone === "emerald" ? "bg-sugar-soft border-primary/20" : "bg-bread-soft border-bread/30";
  const numColor = tone === "emerald" ? "text-primary" : "text-bread";
  const labelColor = tone === "emerald" ? "text-sugar-foreground" : "text-bread-foreground";
  return (
    <div className={`p-5 rounded-3xl border ${bg}`}>
      <div className="flex items-center gap-1 mb-2">
        <Flame className={`size-4 ${numColor}`} fill="currentColor" />
        <p className={`text-xs font-semibold ${labelColor}`}>{label}</p>
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className={`text-4xl font-bold ${numColor} tabular-nums`}>{days}</span>
        <span className={`text-sm ${labelColor}`}>يوم</span>
      </div>
    </div>
  );
}

function CheckRow({
  label,
  status,
  disabled,
  onClean,
  onAte,
}: {
  label: string;
  status: boolean | null;
  disabled: boolean;
  onClean: () => void;
  onAte: () => void;
}) {
  return (
    <div className="bg-white p-3 rounded-2xl border border-border flex items-center justify-between">
      <span className="font-semibold text-sm pr-1">{label}</span>
      <div className="flex gap-1.5">
        <button
          onClick={onClean}
          disabled={disabled}
          className={`h-10 px-4 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-all active:scale-95 ${
            status === true
              ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
              : "bg-primary/10 text-primary"
          }`}
        >
          <Check className="size-4" />
          نظيف
        </button>
        <button
          onClick={onAte}
          disabled={disabled}
          className={`h-10 px-4 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-all active:scale-95 ${
            status === false
              ? "bg-destructive text-destructive-foreground"
              : "bg-muted text-muted-foreground"
          }`}
        >
          <X className="size-4" />
          أكلت
        </button>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="bg-white p-4 rounded-2xl border border-border/60">
      <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1.5">
        <Icon className="size-3.5" />
        {label}
      </div>
      <div className="text-xl font-bold text-foreground tabular-nums">{value}</div>
    </div>
  );
}
