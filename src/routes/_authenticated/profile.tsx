import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { LogOut, Award, Target, Bell, Calendar, Weight } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "حسابي — بدون سكر" },
      { name: "description", content: "إعداداتك ومعلوماتك." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProfilePage,
});

type Profile = {
  id: string;
  name: string | null;
  goal: "sugar" | "bread" | "both" | null;
  difficulty: "easy" | "medium" | "hard" | null;
  notifications_enabled: boolean;
  start_date: string;
  weight: number | null;
  target_weight: number | null;
};

const GOAL_LABEL: Record<string, string> = { sugar: "بدون سكر", bread: "بدون خبز", both: "بدون سكر ولا خبز" };
const DIFFICULTY_LABEL: Record<string, string> = { easy: "سهل", medium: "متوسط", hard: "صعب" };

function ProfilePage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [email, setEmail] = useState<string>("");

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      setEmail(u.user.email ?? "");
      const { data } = await supabase.from("profiles").select("*").eq("id", u.user.id).single();
      setProfile(data as Profile);
    })();
  }, []);

  async function toggleNotifs() {
    if (!profile) return;
    const next = !profile.notifications_enabled;
    setProfile({ ...profile, notifications_enabled: next });
    await supabase.from("profiles").update({ notifications_enabled: next }).eq("id", profile.id);
  }

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
    toast.success("تم تسجيل الخروج");
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="size-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto w-full px-5 pt-8">
      <header className="mb-6">
        <div className="flex items-center gap-4">
          <div className="size-16 rounded-2xl bg-primary/10 text-primary font-bold text-2xl flex items-center justify-center">
            {(profile.name?.[0] ?? "ب").toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-bold">{profile.name || "صديقي"}</h1>
            <p className="text-xs text-muted-foreground">{email}</p>
          </div>
        </div>
      </header>

      <section className="space-y-2 mb-6">
        <Row icon={Target} label="هدفي" value={profile.goal ? GOAL_LABEL[profile.goal] : "—"} />
        <Row icon={Award} label="المستوى" value={profile.difficulty ? DIFFICULTY_LABEL[profile.difficulty] : "—"} />
        <Row icon={Calendar} label="بدأت في" value={profile.start_date} />
        {profile.weight != null && (
          <Row icon={Weight} label="الوزن" value={`${profile.weight} كجم${profile.target_weight ? ` → ${profile.target_weight} كجم` : ""}`} />
        )}
        <button
          onClick={toggleNotifs}
          className="w-full bg-white border border-border rounded-2xl p-4 flex items-center gap-3 active:scale-[0.99] transition-transform"
        >
          <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <Bell className="size-5" />
          </div>
          <div className="flex-1 text-right">
            <div className="font-semibold text-sm">التنبيهات اليومية</div>
            <div className="text-xs text-muted-foreground">{profile.notifications_enabled ? "مفعّلة" : "متوقفة"}</div>
          </div>
          <div className={`w-11 h-6 rounded-full relative transition-colors ${profile.notifications_enabled ? "bg-primary" : "bg-border"}`}>
            <div className={`size-4 bg-white rounded-full absolute top-1 transition-all ${profile.notifications_enabled ? "right-1" : "right-6"}`} />
          </div>
        </button>
      </section>

      <Link
        to="/challenges"
        className="w-full bg-gradient-to-br from-primary to-emerald-600 text-white rounded-3xl p-5 flex items-center justify-between mb-3"
      >
        <div>
          <div className="font-bold text-lg">التحديات</div>
          <div className="text-xs opacity-90 mt-0.5">انضم إلى تحدٍ جديد</div>
        </div>
        <Award className="size-8 opacity-80" />
      </Link>

      <button
        onClick={signOut}
        className="w-full bg-white border border-border rounded-2xl p-4 flex items-center gap-3 text-destructive font-semibold active:scale-[0.99] transition-transform mb-8"
      >
        <LogOut className="size-5" />
        تسجيل الخروج
      </button>
    </div>
  );
}

function Row({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="w-full bg-white border border-border rounded-2xl p-4 flex items-center gap-3">
      <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
        <Icon className="size-5" />
      </div>
      <div className="flex-1 text-right">
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="font-semibold text-sm mt-0.5">{value}</div>
      </div>
    </div>
  );
}
