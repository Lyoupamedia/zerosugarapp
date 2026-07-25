import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Check } from "lucide-react";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({
    meta: [
      { title: "لنبدأ — بدون سكر" },
      { name: "description", content: "أخبرنا عنك لنخصص لك تجربة أفضل." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Onboarding,
});

type Goal = "sugar" | "bread" | "both";
type Difficulty = "easy" | "medium" | "hard";

function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [goal, setGoal] = useState<Goal>("both");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [notifications, setNotifications] = useState(true);
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [weight, setWeight] = useState("");
  const [targetWeight, setTargetWeight] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        const meta = data.user.user_metadata;
        setName((meta?.name as string) || (meta?.full_name as string) || "");
      }
    })();
  }, []);

  async function finish() {
    setSaving(true);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase
      .from("profiles")
      .update({
        name: name.trim() || null,
        goal,
        difficulty,
        notifications_enabled: notifications,
        start_date: startDate,
        weight: weight ? Number(weight) : null,
        target_weight: targetWeight ? Number(targetWeight) : null,
        onboarded: true,
      })
      .eq("id", u.user.id);
    if (error) {
      toast.error("فشل الحفظ. حاول مرة أخرى.");
      setSaving(false);
      return;
    }
    toast.success("أهلاً بك في رحلتك!");
    navigate({ to: "/dashboard", replace: true });
  }

  const steps = ["الاسم", "الهدف", "المستوى", "التنبيهات", "الوزن"];

  return (
    <div className="min-h-screen bg-background px-6 py-8 flex flex-col max-w-md mx-auto w-full">
      {/* Progress */}
      <div className="flex gap-1.5 mb-8">
        {steps.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? "bg-primary" : "bg-border"}`}
          />
        ))}
      </div>

      <div className="flex-1">
        {step === 0 && (
          <>
            <h2 className="text-2xl font-bold">كيف نناديك؟</h2>
            <p className="text-muted-foreground mt-2">اسمك الأول يكفي.</p>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="عبدالله"
              maxLength={80}
              autoFocus
              className="mt-6 w-full bg-white border border-border rounded-2xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-primary/30 text-lg"
            />
          </>
        )}

        {step === 1 && (
          <>
            <h2 className="text-2xl font-bold">ما هدفك؟</h2>
            <p className="text-muted-foreground mt-2">اختر ما تريد الإقلاع عنه.</p>
            <div className="mt-6 space-y-3">
              {(
                [
                  { v: "sugar", t: "الإقلاع عن السكر", d: "السكر المضاف والحلويات" },
                  { v: "bread", t: "الإقلاع عن الخبز", d: "الخبز الأبيض والدقيق المكرر" },
                  { v: "both", t: "الاثنين معاً", d: "التحدي الأكبر — النتائج الأسرع" },
                ] as const
              ).map((o) => (
                <button
                  key={o.v}
                  onClick={() => setGoal(o.v)}
                  className={`w-full text-right p-4 rounded-2xl border-2 transition-all ${
                    goal === o.v ? "border-primary bg-primary/5" : "border-border bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold">{o.t}</div>
                      <div className="text-sm text-muted-foreground mt-0.5">{o.d}</div>
                    </div>
                    {goal === o.v && <Check className="size-5 text-primary" />}
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="text-2xl font-bold">ما مستوى التحدي؟</h2>
            <p className="text-muted-foreground mt-2">يمكنك تغييره لاحقاً.</p>
            <div className="mt-6 space-y-3">
              {(
                [
                  { v: "easy", t: "سهل", d: "أسمح لنفسي بزلات أحياناً" },
                  { v: "medium", t: "متوسط", d: "ملتزم مع مرونة" },
                  { v: "hard", t: "صعب", d: "لا تنازلات. صرامة تامة" },
                ] as const
              ).map((o) => (
                <button
                  key={o.v}
                  onClick={() => setDifficulty(o.v)}
                  className={`w-full text-right p-4 rounded-2xl border-2 transition-all ${
                    difficulty === o.v ? "border-primary bg-primary/5" : "border-border bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold">{o.t}</div>
                      <div className="text-sm text-muted-foreground mt-0.5">{o.d}</div>
                    </div>
                    {difficulty === o.v && <Check className="size-5 text-primary" />}
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="text-2xl font-bold">التنبيهات وتاريخ البدء</h2>
            <p className="text-muted-foreground mt-2">لتذكيرك يومياً.</p>
            <label className="mt-6 flex items-center justify-between bg-white border border-border rounded-2xl p-4">
              <div>
                <div className="font-semibold">تفعيل التنبيهات اليومية</div>
                <div className="text-sm text-muted-foreground">تذكير لطيف كل يوم</div>
              </div>
              <button
                onClick={() => setNotifications(!notifications)}
                className={`w-12 h-7 rounded-full transition-colors relative ${
                  notifications ? "bg-primary" : "bg-border"
                }`}
              >
                <div
                  className={`size-5 bg-white rounded-full absolute top-1 transition-all ${
                    notifications ? "right-1" : "right-6"
                  }`}
                />
              </button>
            </label>
            <div className="mt-4 bg-white border border-border rounded-2xl p-4">
              <label className="block font-semibold mb-2">تاريخ بدء رحلتك</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-background border border-border rounded-xl px-3 py-2 outline-none"
              />
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <h2 className="text-2xl font-bold">الوزن (اختياري)</h2>
            <p className="text-muted-foreground mt-2">لمتابعة تقدمك — يمكنك تخطيها.</p>
            <div className="mt-6 space-y-3">
              <div className="bg-white border border-border rounded-2xl p-4">
                <label className="block text-sm text-muted-foreground mb-1">وزنك الحالي (كجم)</label>
                <input
                  type="number"
                  inputMode="decimal"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="٧٥"
                  className="w-full bg-transparent outline-none text-2xl font-semibold"
                />
              </div>
              <div className="bg-white border border-border rounded-2xl p-4">
                <label className="block text-sm text-muted-foreground mb-1">هدفك (كجم)</label>
                <input
                  type="number"
                  inputMode="decimal"
                  value={targetWeight}
                  onChange={(e) => setTargetWeight(e.target.value)}
                  placeholder="٧٠"
                  className="w-full bg-transparent outline-none text-2xl font-semibold"
                />
              </div>
            </div>
          </>
        )}
      </div>

      <div className="flex gap-3 mt-8">
        {step > 0 && (
          <button
            onClick={() => setStep(step - 1)}
            className="flex-1 bg-white text-foreground py-3.5 rounded-2xl font-medium border border-border"
          >
            رجوع
          </button>
        )}
        {step < steps.length - 1 ? (
          <button
            onClick={() => setStep(step + 1)}
            disabled={step === 0 && !name.trim()}
            className="flex-[2] bg-primary text-primary-foreground py-3.5 rounded-2xl font-semibold shadow-lg shadow-primary/20 disabled:opacity-50"
          >
            التالي
          </button>
        ) : (
          <button
            onClick={finish}
            disabled={saving}
            className="flex-[2] bg-primary text-primary-foreground py-3.5 rounded-2xl font-semibold shadow-lg shadow-primary/20 disabled:opacity-50"
          >
            {saving ? "..." : "ابدأ الرحلة"}
          </button>
        )}
      </div>
    </div>
  );
}
