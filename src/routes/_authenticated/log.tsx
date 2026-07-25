import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Camera, Trash2, Sun, Utensils, Moon, Cookie } from "lucide-react";

export const Route = createFileRoute("/_authenticated/log")({
  head: () => ({
    meta: [
      { title: "سجل الطعام — بدون سكر" },
      { name: "description", content: "سجّل وجباتك اليومية." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LogPage,
});

type Meal = {
  id: string;
  date: string;
  meal_type: "breakfast" | "lunch" | "dinner" | "snack";
  notes: string | null;
  photo_path: string | null;
  has_sugar: boolean;
  has_bread: boolean;
  created_at: string;
};

const MEAL_TYPES = [
  { v: "breakfast", label: "الفطور", icon: Sun },
  { v: "lunch", label: "الغداء", icon: Utensils },
  { v: "dinner", label: "العشاء", icon: Moon },
  { v: "snack", label: "وجبة خفيفة", icon: Cookie },
] as const;

function LogPage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState<Meal["meal_type"] | null>(null);
  const [notes, setNotes] = useState("");
  const [hasSugar, setHasSugar] = useState(false);
  const [hasBread, setHasBread] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  const load = async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { data } = await supabase
      .from("meals")
      .select("*")
      .eq("user_id", u.user.id)
      .eq("date", today)
      .order("created_at", { ascending: true });
    setMeals((data as Meal[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  async function save() {
    if (!adding) return;
    setSaving(true);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    let photo_path: string | null = null;
    if (photo) {
      const ext = photo.name.split(".").pop() || "jpg";
      const path = `${u.user.id}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("meal-photos").upload(path, photo);
      if (upErr) toast.error("فشل رفع الصورة");
      else photo_path = path;
    }
    const { error } = await supabase.from("meals").insert({
      user_id: u.user.id,
      date: today,
      meal_type: adding,
      notes: notes.trim() || null,
      photo_path,
      has_sugar: hasSugar,
      has_bread: hasBread,
    });
    if (error) toast.error("فشل الحفظ");
    else toast.success("تم تسجيل الوجبة");
    setAdding(null);
    setNotes("");
    setHasSugar(false);
    setHasBread(false);
    setPhoto(null);
    setSaving(false);
    load();
  }

  async function remove(id: string) {
    const { error } = await supabase.from("meals").delete().eq("id", id);
    if (error) toast.error("فشل الحذف");
    else load();
  }

  return (
    <div className="max-w-md mx-auto w-full px-5 pt-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">سجل اليوم</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {new Date().toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" })}
        </p>
      </header>

      {/* Quick add */}
      <section className="grid grid-cols-4 gap-2 mb-6">
        {MEAL_TYPES.map(({ v, label, icon: Icon }) => (
          <button
            key={v}
            onClick={() => setAdding(v)}
            className="bg-white border border-border rounded-2xl py-3 flex flex-col items-center gap-1 active:scale-95 transition-transform"
          >
            <Icon className="size-5 text-primary" />
            <span className="text-[11px] font-medium">{label}</span>
          </button>
        ))}
      </section>

      {/* Add form */}
      {adding && (
        <section className="bg-white border-2 border-primary/40 rounded-3xl p-5 mb-6">
          <h3 className="font-bold mb-4">إضافة {MEAL_TYPES.find((m) => m.v === adding)?.label}</h3>
          <textarea
            placeholder="ماذا تناولت؟ (اختياري)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={500}
            rows={3}
            className="w-full bg-background border border-border rounded-2xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-primary/30 resize-none text-sm"
          />
          <label className="mt-3 flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={hasSugar} onChange={(e) => setHasSugar(e.target.checked)} className="size-4 accent-destructive" />
            يحتوي سكراً مضافاً
          </label>
          <label className="mt-2 flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={hasBread} onChange={(e) => setHasBread(e.target.checked)} className="size-4 accent-destructive" />
            يحتوي خبزاً أبيض
          </label>
          <label className="mt-3 flex items-center gap-2 text-sm cursor-pointer bg-background border border-border rounded-2xl p-3">
            <Camera className="size-4 text-muted-foreground" />
            <span className="flex-1 text-muted-foreground">{photo ? photo.name : "إضافة صورة (اختياري)"}</span>
            <input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} className="hidden" />
          </label>
          <div className="flex gap-2 mt-4">
            <button
              onClick={() => {
                setAdding(null);
                setNotes("");
                setHasSugar(false);
                setHasBread(false);
                setPhoto(null);
              }}
              className="flex-1 bg-white text-foreground py-3 rounded-2xl font-medium border border-border"
            >
              إلغاء
            </button>
            <button
              onClick={save}
              disabled={saving}
              className="flex-[2] bg-primary text-primary-foreground py-3 rounded-2xl font-semibold shadow-lg shadow-primary/20 disabled:opacity-50"
            >
              {saving ? "..." : "حفظ"}
            </button>
          </div>
        </section>
      )}

      {/* Meals list */}
      <section className="space-y-3">
        {loading ? (
          <div className="text-center text-muted-foreground py-8">جاري التحميل...</div>
        ) : meals.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-3xl border border-border/60">
            <Plus className="size-8 text-muted-foreground mx-auto" />
            <p className="text-muted-foreground mt-2 text-sm">لم تسجّل أي وجبة اليوم بعد.</p>
          </div>
        ) : (
          meals.map((m) => (
            <MealCard key={m.id} meal={m} onDelete={() => remove(m.id)} />
          ))
        )}
      </section>
    </div>
  );
}

function MealCard({ meal, onDelete }: { meal: Meal; onDelete: () => void }) {
  const info = MEAL_TYPES.find((t) => t.v === meal.meal_type)!;
  const Icon = info.icon;
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  useEffect(() => {
    if (meal.photo_path) {
      supabase.storage.from("meal-photos").createSignedUrl(meal.photo_path, 3600).then(({ data }) => {
        if (data) setImgUrl(data.signedUrl);
      });
    }
  }, [meal.photo_path]);

  return (
    <div className="bg-white border border-border rounded-2xl p-4">
      <div className="flex items-start gap-3">
        <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <Icon className="size-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <div className="font-semibold text-sm">{info.label}</div>
            <button onClick={onDelete} className="text-muted-foreground hover:text-destructive p-1">
              <Trash2 className="size-4" />
            </button>
          </div>
          {meal.notes && <p className="text-sm text-muted-foreground mt-1">{meal.notes}</p>}
          {(meal.has_sugar || meal.has_bread) && (
            <div className="flex gap-1.5 mt-2">
              {meal.has_sugar && (
                <span className="text-[10px] bg-destructive/10 text-destructive px-2 py-0.5 rounded-full font-medium">سكر</span>
              )}
              {meal.has_bread && (
                <span className="text-[10px] bg-destructive/10 text-destructive px-2 py-0.5 rounded-full font-medium">خبز أبيض</span>
              )}
            </div>
          )}
          {imgUrl && (
            <img src={imgUrl} alt="" className="mt-3 rounded-xl w-full max-h-48 object-cover" />
          )}
        </div>
      </div>
    </div>
  );
}
