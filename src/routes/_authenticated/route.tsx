import { createFileRoute, Outlet, redirect, useLocation, Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Home, Utensils, BarChart3, Trophy, User } from "lucide-react";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });
    return { user: data.user };
  },
  component: AuthenticatedLayout,
});

const tabs = [
  { to: "/dashboard", label: "الرئيسية", icon: Home },
  { to: "/log", label: "السجل", icon: Utensils },
  { to: "/stats", label: "الإحصائيات", icon: BarChart3 },
  { to: "/achievements", label: "الإنجازات", icon: Trophy },
  { to: "/profile", label: "حسابي", icon: User },
] as const;

function AuthenticatedLayout() {
  const { pathname } = useLocation();
  const hideNav = pathname === "/onboarding";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 pb-24">
        <Outlet />
      </div>
      {!hideNav && (
        <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/90 backdrop-blur-xl border-t border-border">
          <div className="max-w-md mx-auto px-4 py-2 pb-safe flex justify-between items-center">
            {tabs.map(({ to, label, icon: Icon }) => {
              const active = pathname === to || (to === "/dashboard" && pathname === "/dashboard");
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex flex-col items-center gap-1 py-2 px-3 min-w-14 transition-colors ${
                    active ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  <Icon className="size-5" strokeWidth={active ? 2.4 : 1.8} />
                  <span className={`text-[10px] ${active ? "font-bold" : "font-medium"}`}>{label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
