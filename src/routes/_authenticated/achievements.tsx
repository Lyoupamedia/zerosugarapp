import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { BADGES } from "@/lib/achievements";
import { Trophy } from "lucide-react";

export const Route = createFileRoute("/_authenticated/achievements")({
  head: () => ({
    meta: [
      { title: "الإنجازات — بدون سكر" },
      { name: "description", content: "أوسمتك وإنجازاتك." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AchievementsPage,
});

function AchievementsPage() {
  const [unlocked, setUnlocked] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const { data } = await supabase.from("achievements").select("code").eq("user_id", u.user.id);
      setUnlocked(new Set((data ?? []).map((a) => a.code)));
      setLoading(false);
    })();
  }, []);

  const total = BADGES.length;
  const gained = BADGES.filter((b) => unlocked.has(b.code)).length;

  return (
    <div className="max-w-md mx-auto w-full px-5 pt-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">الإنجازات</h1>
        <p className="text-sm text-muted-foreground mt-1">
          فتحت {gained} من {total} إنجازاً
        </p>
      </header>

      <div className="bg-gradient-to-br from-primary/10 to-emerald-100/40 border border-primary/20 rounded-3xl p-5 mb-6 flex items-center gap-4">
        <div className="size-14 rounded-2xl bg-white flex items-center justify-center text-2xl">
          <Trophy className="size-7 text-primary" />
        </div>
        <div>
          <div className="text-2xl font-bold tabular-nums">
            {gained}/{total}
          </div>
          <div className="text-xs text-muted-foreground">استمر وستفتح المزيد</div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8 text-muted-foreground">...</div>
      ) : (
        <div className="grid grid-cols-2 gap-3 pb-8">
          {BADGES.map((b) => {
            const has = unlocked.has(b.code);
            return (
              <div
                key={b.code}
                className={`p-4 rounded-3xl border transition-all ${
                  has
                    ? "bg-white border-primary/40 shadow-sm"
                    : "bg-white/60 border-border/60 grayscale opacity-50"
                }`}
              >
                <div className="text-4xl mb-2">{b.icon}</div>
                <div className={`font-bold text-sm ${has ? "text-foreground" : "text-muted-foreground"}`}>
                  {b.title_ar}
                </div>
                <div className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  {b.description_ar}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
