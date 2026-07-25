import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Award, Check } from "lucide-react";
import { differenceInDays, parseISO } from "date-fns";

export const Route = createFileRoute("/_authenticated/challenges")({
  head: () => ({
    meta: [
      { title: "التحديات — بدون سكر" },
      { name: "description", content: "انضم إلى تحدٍ جديد." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ChallengesPage,
});

type Challenge = {
  id: string;
  code: string;
  title_ar: string;
  description_ar: string;
  duration_days: number;
  type: "sugar" | "bread" | "both";
};

type UserChallenge = {
  id: string;
  challenge_id: string;
  started_at: string;
  completed_at: string | null;
  status: string;
};

function ChallengesPage() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [joined, setJoined] = useState<UserChallenge[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const [{ data: c }, { data: uc }] = await Promise.all([
      supabase.from("challenges").select("*").order("duration_days"),
      supabase.from("user_challenges").select("*").eq("user_id", u.user.id).eq("status", "active"),
    ]);
    setChallenges((c as Challenge[]) ?? []);
    setJoined((uc as UserChallenge[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  async function join(challengeId: string) {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("user_challenges").insert({
      user_id: u.user.id,
      challenge_id: challengeId,
      started_at: new Date().toISOString().slice(0, 10),
      status: "active",
    });
    if (error) toast.error("فشل الانضمام");
    else {
      toast.success("انضممت للتحدي!");
      load();
    }
  }

  const activeIds = new Set(joined.map((j) => j.challenge_id));

  return (
    <div className="max-w-md mx-auto w-full px-5 pt-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">التحديات</h1>
        <p className="text-sm text-muted-foreground mt-1">تحدٍ محدَّد الأيام يبني عادة أقوى.</p>
      </header>

      {loading ? (
        <div className="text-center py-8 text-muted-foreground">...</div>
      ) : (
        <div className="space-y-3 pb-8">
          {challenges.map((c) => {
            const uc = joined.find((j) => j.challenge_id === c.id);
            const daysIn = uc ? differenceInDays(new Date(), parseISO(uc.started_at)) + 1 : 0;
            const progress = uc ? Math.min(100, (daysIn / c.duration_days) * 100) : 0;
            const active = activeIds.has(c.id);
            return (
              <div key={c.id} className="bg-white border border-border rounded-3xl p-5">
                <div className="flex items-start gap-3">
                  <div className="size-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                    <Award className="size-5" />
                  </div>
                  <div className="flex-1">
                    <div className="font-bold">{c.title_ar}</div>
                    <div className="text-sm text-muted-foreground mt-1">{c.description_ar}</div>
                  </div>
                </div>
                {active ? (
                  <>
                    <div className="mt-4 flex items-center justify-between text-xs mb-1.5">
                      <span className="text-muted-foreground">التقدم</span>
                      <span className="font-semibold text-primary">
                        {daysIn}/{c.duration_days} يوم
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
                    </div>
                  </>
                ) : (
                  <button
                    onClick={() => join(c.id)}
                    className="mt-4 w-full bg-primary text-primary-foreground py-2.5 rounded-2xl text-sm font-semibold shadow-md shadow-primary/20 active:scale-[0.98]"
                  >
                    انضم للتحدي
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
