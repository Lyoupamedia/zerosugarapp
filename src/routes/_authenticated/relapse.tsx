import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { AlertCircle } from "lucide-react";

const searchSchema = z.object({
  type: z.enum(["sugar", "bread", "both"]).catch("sugar"),
});

export const Route = createFileRoute("/_authenticated/relapse")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "سجل زلة — بدون سكر" },
      { name: "description", content: "افهم أنماطك." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: RelapsePage,
});

type Relapse = {
  id: string;
  date: string;
  type: "sugar" | "bread" | "both";
  reason: string;
  note: string | null;
};

const REASONS = [
  { v: "stress", label: "توتر", icon: "😰" },
  { v: "party", label: "مناسبة", icon: "🎉" },
  { v: "restaurant", label: "مطعم", icon: "🍽️" },
  { v: "travel", label: "سفر", icon: "✈️" },
  { v: "craving", label: "شهية", icon: "🍰" },
  { v: "boredom", label: "ملل", icon: "😴" },
  { v: "other", label: "أخرى", icon: "…" },
] as const;

const AR_WEEKDAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

function RelapsePage() {
  const { type: initialType } = Route.useSearch();
  const navigate = useNavigate();
  const [type, setType] = useState<"sugar" | "bread" | "both">(initialType);
  const [reason, setReason] = useState<typeof REASONS[number]["v"]>("craving");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [relapses, setRelapses] = useState<Relapse[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { data } = await supabase
      .from("relapses")
      .select("*")
      .eq("user_id", u.user.id)
      .order("date", { ascending: false })
      .limit(50);
    setRelapses((data as Relapse[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  async function save() {
    setSaving(true);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("relapses").insert({
      user_id: u.user.id,
      date: new Date().toISOString().slice(0, 10),
      type,
      reason,
      note: note.trim() || null,
    });
    if (error) toast.error("فشل الحفظ");
    else {
      toast.success("تم التسجيل. غداً بداية جديدة.");
      setNote("");
      load();
    }
    setSaving(false);
  }

  // Pattern: most common weekday
  const weekdayCounts = new Array(7).fill(0);
  relapses.forEach((r) => {
    const d = new Date(r.date);
    weekdayCounts[d.getDay()]++;
  });
  const maxIdx = weekdayCounts.indexOf(Math.max(...weekdayCounts));
  const showPattern = relapses.length >= 3;

  return (
    <div className="max-w-md mx-auto w-full px-5 pt-8">
      <header className="flex items-center gap-3 mb-6">
        <div className="size-11 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center">
          <AlertCircle className="size-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">سجّل زلة</h1>
          <p className="text-sm text-muted-foreground">لا تلوم نفسك — افهم فقط.</p>
        </div>
      </header>

      <section className="bg-white border border-border rounded-3xl p-5 mb-6">
        <label className="block text-xs font-bold text-muted-foreground uppercase mb-2">ماذا حدث؟</label>
        <div className="grid grid-cols-3 gap-2 mb-4">
          {(["sugar", "bread", "both"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`py-2.5 rounded-xl text-sm font-semibold border-2 transition-all ${
                type === t ? "border-primary bg-primary/5 text-primary" : "border-border bg-white text-muted-foreground"
              }`}
            >
              {t === "sugar" ? "سكر" : t === "bread" ? "خبز" : "الاثنين"}
            </button>
          ))}
        </div>

        <label className="block text-xs font-bold text-muted-foreground uppercase mb-2">لماذا؟</label>
        <div className="grid grid-cols-3 gap-2 mb-4">
          {REASONS.map((r) => (
            <button
              key={r.v}
              onClick={() => setReason(r.v)}
              className={`py-3 rounded-xl text-xs font-semibold border-2 transition-all flex flex-col items-center gap-1 ${
                reason === r.v ? "border-primary bg-primary/5" : "border-border bg-white"
              }`}
            >
              <span className="text-lg">{r.icon}</span>
              {r.label}
            </button>
          ))}
        </div>

        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="ملاحظة (اختياري)"
          maxLength={300}
          rows={2}
          className="w-full bg-background border border-border rounded-2xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-primary/30 resize-none text-sm"
        />

        <button
          onClick={save}
          disabled={saving}
          className="w-full mt-3 bg-primary text-primary-foreground py-3 rounded-2xl font-semibold shadow-lg shadow-primary/20 disabled:opacity-50"
        >
          {saving ? "..." : "حفظ"}
        </button>
      </section>

      {showPattern && (
        <section className="bg-primary/5 border border-primary/20 rounded-3xl p-5 mb-6">
          <p className="text-xs font-bold text-primary uppercase mb-1">نمط</p>
          <p className="text-sm text-foreground">
            معظم زلاتك تحدث يوم <span className="font-bold">{AR_WEEKDAYS[maxIdx]}</span>. خطّط له مسبقاً.
          </p>
        </section>
      )}

      <section>
        <h2 className="text-xs font-bold text-muted-foreground uppercase mb-3">السجل</h2>
        {loading ? (
          <div className="text-center text-muted-foreground py-8">...</div>
        ) : relapses.length === 0 ? (
          <div className="text-center py-8 bg-white rounded-3xl border border-border/60 text-sm text-muted-foreground">
            لا زلات مسجَّلة. أحسنت.
          </div>
        ) : (
          <div className="space-y-2">
            {relapses.map((r) => {
              const reasonInfo = REASONS.find((x) => x.v === r.reason);
              const d = new Date(r.date);
              return (
                <div key={r.id} className="bg-white border border-border rounded-2xl p-3 flex items-center gap-3">
                  <div className="text-2xl">{reasonInfo?.icon}</div>
                  <div className="flex-1 text-sm">
                    <div className="font-semibold">
                      {reasonInfo?.label} — {r.type === "sugar" ? "سكر" : r.type === "bread" ? "خبز" : "الاثنين"}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {AR_WEEKDAYS[d.getDay()]} · {r.date}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
