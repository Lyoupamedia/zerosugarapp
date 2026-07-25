import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Sparkles } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "بدون سكر — ابدأ رحلتك اليوم" },
      { name: "description", content: "تطبيق يساعدك على الإقلاع عن السكر والخبز الأبيض من خلال تتبع العادات والإنجازات." },
      { property: "og:title", content: "بدون سكر — ابدأ رحلتك اليوم" },
      { property: "og:description", content: "تطبيق يساعدك على الإقلاع عن السكر والخبز الأبيض من خلال تتبع العادات والإنجازات." },
    ],
  }),
  component: Welcome,
});

function Welcome() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: "/dashboard", replace: true });
      else setChecking(false);
    });
  }, [navigate]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="size-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-background via-background to-emerald-50/40 px-6 py-10">
      <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="size-14 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Sparkles className="size-7 text-primary" />
          </div>
        </div>
        <h1 className="text-4xl font-bold text-center tracking-tight text-foreground">
          بدون سكر
        </h1>
        <p className="text-center text-muted-foreground mt-3 text-lg leading-relaxed">
          تتبَّع رحلتك للإقلاع عن السكر والخبز الأبيض،
          <br />
          يوماً بيوم.
        </p>

        <div className="mt-16 space-y-6">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-white rounded-2xl p-4 border border-border/60">
              <div className="text-2xl font-bold text-primary">🔥</div>
              <div className="text-xs text-muted-foreground mt-1">سلاسل</div>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-border/60">
              <div className="text-2xl font-bold text-primary">🏆</div>
              <div className="text-xs text-muted-foreground mt-1">إنجازات</div>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-border/60">
              <div className="text-2xl font-bold text-primary">📊</div>
              <div className="text-xs text-muted-foreground mt-1">تقدم</div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto w-full space-y-3 pb-6">
        <Link
          to="/auth"
          search={{ mode: "signup" }}
          className="block w-full text-center bg-primary text-primary-foreground py-4 rounded-2xl font-semibold text-lg shadow-lg shadow-primary/20 active:scale-[0.98] transition-transform"
        >
          ابدأ رحلتك
        </Link>
        <Link
          to="/auth"
          search={{ mode: "signin" }}
          className="block w-full text-center bg-white text-foreground py-4 rounded-2xl font-medium border border-border active:scale-[0.98] transition-transform"
        >
          تسجيل الدخول
        </Link>
      </div>
    </div>
  );
}
