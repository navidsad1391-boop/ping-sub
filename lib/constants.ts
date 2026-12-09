export const SITE = {
  name: "کافینو",
  nameEn: "Kafino",
  tagline: "میزکار حرفه‌ای کافی‌نت‌داران",
  description:
    "کافینو همهٔ ابزارهای روزانهٔ کافی‌نت را در یک پنل جمع می‌کند: سامانه‌ها و لینک‌های کاربردی، چک‌لیست، فاکتور A5، فایل‌رسان، لینک‌دونی، نرخ‌نامه، خدمات بانکی و جعبه‌ابزار حرفه‌ای.",
  phone: "021-9100-0000",
  phoneHref: "+982191000000",
  supportHours: "همه‌روزه، ۹ تا ۲۱ به‌وقت تهران",
  email: "hello@kafino.app",
  freeTrialDays: 7,
} as const;

export const PROVINCES = [
  "آذربایجان شرقی",
  "آذربایجان غربی",
  "اردبیل",
  "اصفهان",
  "البرز",
  "ایلام",
  "بوشهر",
  "تهران",
  "چهارمحال و بختیاری",
  "خراسان جنوبی",
  "خراسان رضوی",
  "خراسان شمالی",
  "خوزستان",
  "زنجان",
  "سمنان",
  "سیستان و بلوچستان",
  "فارس",
  "قزوین",
  "قم",
  "کردستان",
  "کرمان",
  "کرمانشاه",
  "کهگیلویه و بویراحمد",
  "گلستان",
  "گیلان",
  "لرستان",
  "مازندران",
  "مرکزی",
  "هرمزگان",
  "همدان",
  "یزد",
] as const;

export const PLANS = [
  {
    id: "monthly",
    name: "یک ماهه",
    months: 1,
    price: 85000,
    badge: null,
    popular: false,
  },
  {
    id: "quarterly",
    name: "سه ماهه",
    months: 3,
    price: 230000,
    badge: "پیشنهاد محبوب",
    popular: true,
  },
  {
    id: "biannual",
    name: "شش ماهه",
    months: 6,
    price: 550000,
    badge: "بلندمدت",
    popular: false,
  },
] as const;

export type PlanId = (typeof PLANS)[number]["id"];

export function planById(id: string) {
  return PLANS.find((p) => p.id === id);
}

export const SYSTEM_CATEGORIES = [
  "آموزش و سنجش",
  "بیمه",
  "ثبت‌نام‌ها",
  "مالیات",
  "بانکی و مالی",
  "اپراتورها",
  "قضایی و حقوقی",
  "خدمات عمومی",
  "ابزارهای آنلاین",
  "سایر خدمات",
] as const;
