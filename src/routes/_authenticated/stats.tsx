import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { computeStreak, computeLongestStreak, computeCleanDays, computeCommitmentPercent, type Checkin } from "@/lib/streaks";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, LineChart, Line, Tooltip, CartesianGrid } from "recharts";
import { format, subDays, parseISO } from "date-fns";

export const Route = createFileRoute("/_authenticated/stats")({
  head: () => ({
    meta: [
      { title: "الإحصائيات — بدون سكر" },
      { name: "description", content: "تصور تقدمك." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: StatsPage,
});

type Range = "week" | "month" | "year";

function StatsPage() {
  const [checkins, setCheckins] = useState<Checkin[]>([]);
  const [relapseCount, setRelapseCount] = useState(0);
  const [range, setRange] = useState<Range>("week");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const [{ data: c }, { count }] = await Promise.all([
        supabase.from("daily_checkins").select("date, sugar_clean, bread_clean").eq("user_id", u.user.id).order("date"),
        supabase.from("relapses").select("*", { count: "exact", head: true }).eq("user_id", u.user.id),
      ]);
      setCheckins((c as Checkin[]) ?? []);
      setRelapseCount(count ?? 0);
      setLoading(false);
    })();
  }, []);

  const days = range === "week" ? 7 : range === "month" ? 30 : 365;
  const bucket = range === "year" ? 30 : 1;
  const from = subDays(new Date(), days - 1);

  const seriesMap = new Map<string, { date: string; sugar: number; bread: number }>();
  for (let i = days - 1; i >= 0; i--) {
    const d = subDays(new Date(), i);
    const key = format(d, "yyyy-MM-dd");
    seriesMap.set(key, { date: format(d, range === "year" ? "MMM" : "MM/dd"), sugar: 0, bread: 0 });
  }
  checkins.forEach((c) => {
    if (parseISO(c.date) < from) return;
    const entry = seriesMap.get(c.date);
    if (!entry) return;
    if (c.sugar_clean) entry.sugar += 1;
    if (c.bread_clean) entry.bread += 1;
  });
  const series = Array.from(seriesMap.values());

  // For year view, group by month bucket (sum)
  const chartData = range === "year"
    ? Object.values(
        series.reduce((acc: Record<string, { date: string; sugar: number; bread: number }>, cur) => {
          if (!acc[cur.date]) acc[cur.date] = { date: cur.date, sugar: 0, bread: 0 };
          acc[cur.date].sugar += cur.sugar;
          acc[cur.date].bread += cur.bread;
          return acc;
        }, {}),
      )
    : series;

  const sugarStreak = computeStreak(checkins, "sugar_clean");
  const breadStreak = computeStreak(checkins, "bread_clean");
  const longestSugar = computeLongestStreak(checkins, "sugar_clean");
  const longestBread = computeLongestStreak(checkins, "bread_clean");
  const commit = computeCommitmentPercent(checkins, "both", days);
  const cleanDays = computeCleanDays(checkins.filter((c) => parseISO(c.date) >= from), "both");

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="size-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto w-full px-5 pt-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">الإحصائيات</h1>
        <p className="text-sm text-muted-foreground mt-1">تصوَّر تقدمك عبر الزمن.</p>
      </header>

      {/* Range switch */}
      <div className="bg-white border border-border rounded-2xl p-1 grid grid-cols-3 gap-1 mb-6">
        {(
          [
            { v: "week", l: "أسبوع" },
            { v: "month", l: "شهر" },
            { v: "year", l: "سنة" },
          ] as const
        ).map((r) => (
          <button
            key={r.v}
            onClick={() => setRange(r.v)}
            className={`py-2 rounded-xl text-sm font-semibold transition-all ${
              range === r.v ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground"
            }`}
          >
            {r.l}
          </button>
        ))}
      </div>

      {/* Summary */}
      <section className="grid grid-cols-2 gap-3 mb-6">
        <Metric label="التزام" value={`${commit}٪`} accent="primary" />
        <Metric label="أيام نظيفة" value={`${cleanDays}`} accent="primary" />
        <Metric label="أطول سلسلة سكر" value={`${longestSugar}`} accent="sugar" />
        <Metric label="أطول سلسلة خبز" value={`${longestBread}`} accent="bread" />
      </section>

      {/* Chart */}
      <section className="bg-white border border-border rounded-3xl p-5 mb-6">
        <h3 className="font-semibold mb-4 text-sm">أيام نظيفة {range === "week" ? "خلال الأسبوع" : range === "month" ? "خلال الشهر" : "خلال السنة"}</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.93 0.008 240)" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.93 0.008 240)" }} />
              <Bar dataKey="sugar" name="بدون سكر" fill="oklch(0.7 0.15 165)" radius={[6, 6, 0, 0]} />
              <Bar dataKey="bread" name="بدون خبز" fill="oklch(0.72 0.15 70)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="bg-white border border-border rounded-3xl p-5 mb-6">
        <h3 className="font-semibold mb-4 text-sm">السلاسل الحالية</h3>
        <div className="flex items-center justify-around">
          <StreakBig label="سكر" value={sugarStreak} />
          <div className="h-12 w-px bg-border" />
          <StreakBig label="خبز" value={breadStreak} />
        </div>
      </section>

      <section className="bg-white border border-border rounded-3xl p-5 mb-8">
        <h3 className="font-semibold mb-2 text-sm">الزلات</h3>
        <p className="text-3xl font-bold tabular-nums">{relapseCount}</p>
        <p className="text-xs text-muted-foreground mt-1">إجمالي الزلات المسجلة</p>
      </section>
    </div>
  );
}

function Metric({ label, value, accent }: { label: string; value: string; accent: "primary" | "sugar" | "bread" }) {
  const color = accent === "sugar" ? "text-primary" : accent === "bread" ? "text-bread" : "text-primary";
  return (
    <div className="bg-white border border-border rounded-2xl p-4">
      <div className="text-xs text-muted-foreground mb-1">{label}</div>
      <div className={`text-2xl font-bold tabular-nums ${color}`}>{value}</div>
    </div>
  );
}

function StreakBig({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-center">
      <div className="text-3xl font-bold text-primary tabular-nums">{value}</div>
      <div className="text-xs text-muted-foreground mt-1">{label}</div>
    </div>
  );
}
