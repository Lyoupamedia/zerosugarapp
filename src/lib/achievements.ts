export type BadgeDef = {
  code: string;
  title_ar: string;
  description_ar: string;
  icon: string;
  test: (ctx: BadgeContext) => boolean;
};

export type BadgeContext = {
  sugarStreak: number;
  breadStreak: number;
  longestSugar: number;
  longestBread: number;
  totalCleanDays: number;
};

export const BADGES: BadgeDef[] = [
  { code: "first_day", title_ar: "اليوم الأول", description_ar: "أول يوم نظيف. البداية دائماً أصعب.", icon: "🌱", test: (c) => c.sugarStreak >= 1 || c.breadStreak >= 1 },
  { code: "days_7", title_ar: "٧ أيام", description_ar: "أسبوع كامل من الالتزام.", icon: "🔥", test: (c) => c.sugarStreak >= 7 || c.breadStreak >= 7 },
  { code: "days_14", title_ar: "١٤ يوم", description_ar: "أسبوعان من الانضباط.", icon: "⚡", test: (c) => c.sugarStreak >= 14 || c.breadStreak >= 14 },
  { code: "days_30", title_ar: "٣٠ يوم", description_ar: "شهر كامل. تغيير حقيقي بدأ.", icon: "🏅", test: (c) => c.sugarStreak >= 30 || c.breadStreak >= 30 },
  { code: "days_60", title_ar: "٦٠ يوم", description_ar: "شهران. جسدك يشكرك.", icon: "🥈", test: (c) => c.sugarStreak >= 60 || c.breadStreak >= 60 },
  { code: "days_90", title_ar: "٩٠ يوم", description_ar: "ثلاثة أشهر. عادة راسخة.", icon: "🥇", test: (c) => c.sugarStreak >= 90 || c.breadStreak >= 90 },
  { code: "days_180", title_ar: "١٨٠ يوم", description_ar: "نصف سنة. أنت مختلف الآن.", icon: "💎", test: (c) => c.sugarStreak >= 180 || c.breadStreak >= 180 },
  { code: "days_365", title_ar: "٣٦٥ يوم", description_ar: "سنة كاملة. أسطورة.", icon: "👑", test: (c) => c.sugarStreak >= 365 || c.breadStreak >= 365 },
  { code: "sugar_warrior", title_ar: "محارب السكر", description_ar: "٣٠ يوم متواصل بدون سكر.", icon: "⚔️", test: (c) => c.sugarStreak >= 30 },
  { code: "bread_warrior", title_ar: "محارب الخبز", description_ar: "٣٠ يوم متواصل بدون خبز أبيض.", icon: "🛡️", test: (c) => c.breadStreak >= 30 },
  { code: "iron_discipline", title_ar: "انضباط حديدي", description_ar: "١٠٠ يوم نظيف إجمالاً.", icon: "🏆", test: (c) => c.totalCleanDays >= 100 },
];
