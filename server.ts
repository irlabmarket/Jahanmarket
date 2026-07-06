import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

const PERSIAN_WEEKDAYS = ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"];
const JALALI_MONTH_NAMES = [
  "", "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
];

function getJalaliMonthIndex(name: string): number {
  const idx = JALALI_MONTH_NAMES.indexOf(name);
  return idx > 0 ? idx : 1;
}

// Convert Jalali to Gregorian Date
function jalaliToGregorian(jy: number, jm: number, jd: number): Date {
  let sal_a = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let gy: number;
  if (jy > 979) {
    gy = 1600;
    jy -= 979;
  } else {
    gy = 621;
  }
  let days = (365 * jy) + Math.floor(jy / 33) * 8 + Math.floor(((jy % 33) + 3) / 4) + 78 + jd + (jm > 7 ? (jm - 1) * 30 + 6 : (jm - 1) * 31);
  gy += 400 * Math.floor(days / 146097);
  days %= 146097;
  if (days > 36524) {
    gy += 100 * Math.floor(--days / 36524);
    days %= 36524;
    if (days >= 365) days++;
  }
  gy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    gy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  let gd = days + 1;
  let i = 0;
  for (; i < 12; i++) {
    let m = (i === 1 && ((gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0)) ? 29 : [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][i];
    if (gd <= m) break;
    gd -= m;
  }
  return new Date(Date.UTC(gy, i, gd));
}

// Convert Gregorian to Jalali
function gregorianToJalali(gy: number, gm: number, gd: number) {
  let g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let jy: number;
  if (gy > 1600) {
    jy = 979;
    gy -= 1600;
  } else {
    jy = 0;
    gy -= 621;
  }
  let gy2 = (gm > 2) ? (gy + 1) : gy;
  let days = (365 * gy) + Math.floor((gy + 3) / 4) - Math.floor((gy + 99) / 100) + Math.floor((gy + 399) / 400) - 80 + gd + g_d_m[gm - 1];
  jy += 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  let jm = (days < 186) ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  let jd = (days < 186) ? (days % 31) + 1 : ((days - 186) % 30) + 1;
  return { jy, jm, jd };
}

function getJalaliHoliday(jm: number, jd: number): string | null {
  if (jm === 1) {
    if (jd >= 1 && jd <= 4) return "عید نوروز";
    if (jd === 12) return "روز جمهوری اسلامی";
    if (jd === 13) return "روز طبیعت (سیزده‌بدر)";
  }
  if (jm === 3) {
    if (jd === 14) return "رحلت امام خمینی";
    if (jd === 15) return "قیام خونین ۱۵ خرداد";
  }
  if (jm === 12) {
    if (jd === 29) return "روز ملی شدن صنعت نفت";
  }
  return null;
}

// Applies exact solar date calculations to dynamic plans
function applyPreciseJalaliCalendar(
  tasks: any[], 
  startYearVal: number, 
  startMonthName: string, 
  startDayVal: number,
  durationVal: string
): any[] {
  const startJMonth = getJalaliMonthIndex(startMonthName);
  
  // Get starting Gregorian date
  const gDate = jalaliToGregorian(startYearVal, startJMonth, startDayVal);
  
  // Decide how many days to produce
  let daysToProduce = 30;
  if (durationVal === "daily") daysToProduce = 1;
  else if (durationVal === "weekly") daysToProduce = 7;
  else if (durationVal === "two_weeks") daysToProduce = 14;
  else if (durationVal === "1" || durationVal === "3" || durationVal === "6") daysToProduce = 30;

  const resultTasks: any[] = [];
  
  for (let i = 0; i < daysToProduce; i++) {
    // Add i days to start date
    const d = new Date(gDate.getTime());
    d.setUTCDate(d.getUTCDate() + i);
    
    // Convert back to Jalali
    const { jy, jm, jd } = gregorianToJalali(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
    const weekdayName = PERSIAN_WEEKDAYS[d.getUTCDay()];
    
    // Check if Friday or official holiday
    const holidayName = getJalaliHoliday(jm, jd);
    const isFriday = d.getUTCDay() === 5; // Friday
    
    let holidayLabel = "";
    if (isFriday) {
      holidayLabel = "جمعه (تعطیل رسمی)";
    } else if (holidayName) {
      holidayLabel = `${holidayName} (تعطیل رسمی)`;
    }

    // Get basic task details from original template or loop
    const originalTask = tasks[i % tasks.length] || { theme: "بهینه‌سازی کمپین", subtheme: "کنترل وضعیت لیدها", channel: "گوگل ادز", subChannel: "GA_C", weight: 2 };
    
    let notePrefix = "";
    if (isFriday || holidayName) {
      notePrefix = `[⚠️ توجه: این روز تعطیل رسمی (${holidayLabel}) است. کمپین‌های برندینگ فعال و پیامک‌های عمومی متوقف یا تعدیل شوند] `;
    }

    // Normalize task theme and title
    const tTitle = originalTask.theme || originalTask.taskTitle || "بهینه‌سازی مداوم کمپین";
    const tDesc = originalTask.subtheme || originalTask.taskDescription || "پیگیری فعالیت‌های لیدگیری";

    resultTasks.push({
      jalaliDay: jd,
      jalaliDate: `${jd} ${JALALI_MONTH_NAMES[jm]} ${jy}`,
      week: Math.floor(i / 7) + 1,
      weekday: isFriday ? "جمعه (تعطیل)" : holidayName ? `${weekdayName} (تعطیل: ${holidayName})` : weekdayName,
      theme: tTitle,
      subtheme: tDesc,
      channel: originalTask.channel || "گوگل ادز",
      subChannel: originalTask.subChannel || originalTask.estimatedCost || "GA_C",
      weight: originalTask.weight || (isFriday ? 0.5 : 2),
      notes: notePrefix + (originalTask.notes || ""),
      // Compatibility fields for UI:
      day: isFriday ? "جمعه (تعطیل)" : `${weekdayName} - ${jd}`,
      taskTitle: tTitle,
      taskDescription: tDesc,
      estimatedCost: originalTask.estimatedCost || "متوسط"
    });
  }
  
  return resultTasks;
}

// Dynamic daily action plan calendar generator matching the user's Jalali strategy
function generateDailyActionPlan(service: string, jobOfferField: string) {
  const weekdayNames = ["چهارشنبه", "پنجشنبه", "جمعه", "شنبه", "یکشنبه", "دوشنبه", "سه شنبه"];
  const monthName = "شهریور";
  const year = "۱۴۰۴";
  
  const themes = [
    { day: 1, theme: "لانچ ماه", subtheme: "درآمد مهندسی آلمان", rows: [
        { channel: "Google Ads", subChannel: "GA_C", weight: 2 },
        { channel: "Google Ads", subChannel: "GA_A", weight: 1 },
        { channel: "IG Public", subChannel: "IG_P", weight: 0.5 },
        { channel: "LinkedIn", subChannel: "LI_SP", weight: 0.3 }
    ]},
    { day: 2, theme: "موفقیت ویزای کار آلمان", subtheme: "Case Study <6mo", rows: [
        { channel: "Google Ads", subChannel: "GA_C", weight: 3 },
        { channel: "IG Influencer", subChannel: "IG_INF", weight: 1 },
        { channel: "SMS", subChannel: "SMS_K", weight: 0.3 },
        { channel: "LinkedIn", subChannel: "LI_SP", weight: 0.3 }
    ]},
    { day: 3, theme: "تحصیل پزشک چین", subtheme: "بورسیه 2025", rows: [
        { channel: "Google Ads", subChannel: "GA_E", weight: 3 },
        { channel: "SMS", subChannel: "SMS_T", weight: 0.5 },
        { channel: "IG Public", subChannel: "IG_P", weight: 1 }
    ]},
    { day: 4, theme: "رشته‌های پردرآمد کره", subtheme: "تحصیلی/کاری", rows: [
        { channel: "Google Ads", subChannel: "GA_E", weight: 2 },
        { channel: "IG Public", subChannel: "IG_P", weight: 0.5 },
        { channel: "LinkedIn", subChannel: "LI_SP", weight: 0.3 }
    ]},
    { day: 5, theme: "جاب آفر آلمان سری 3", subtheme: "کاری", rows: [
        { channel: "Google Ads", subChannel: "GA_C", weight: 3 },
        { channel: "SMS", subChannel: "SMS_K", weight: 0.3 },
        { channel: "LinkedIn", subChannel: "LI_SP", weight: 0.3 }
    ]},
    { day: 6, theme: "تحصیل اقتصادی ایتالیا", subtheme: "ددلاین‌ها", rows: [
        { channel: "Google Ads", subChannel: "GA_E", weight: 3 },
        { channel: "SMS", subChannel: "SMS_T", weight: 0.3 },
        { channel: "IG Public", subChannel: "IG_P", weight: 0.5 }
    ]},
    { day: 7, theme: "عمان سرمایه گذاری", subtheme: "Skill Teaser / Awareness", rows: [
        { channel: "IG Public", subChannel: "IG_P", weight: 0.5 },
        { channel: "LinkedIn", subChannel: "LI_SP", weight: 0.3 }
    ]},
    { day: 8, theme: "Skill Day", subtheme: "مهارت آموزی -> مهاجرت", rows: [
        { channel: "Google Ads", subChannel: "GA_C", weight: 1 },
        { channel: "Google Ads", subChannel: "GA_A", weight: 1 },
        { channel: "Google Ads", subChannel: "GA_E", weight: 1 },
        { channel: "SMS", subChannel: "SMS_AUS", weight: 0.3 },
        { channel: "IG Public", subChannel: "IG_P", weight: 0.5 },
        { channel: "IG Influencer", subChannel: "IG_INF", weight: 1 },
        { channel: "LinkedIn", subChannel: "LI_SP", weight: 0.3 }
    ]},
    { day: 9, theme: "B2B", subtheme: "چک لیست استارتاپ کانادا", rows: [
        { channel: "SMS", subChannel: "SMS_K", weight: 0.3 },
        { channel: "IG Influencer", subChannel: "IG_INF", weight: 1 },
        { channel: "LinkedIn", subChannel: "LI_SP", weight: 0.5 }
    ]},
    { day: 10, theme: "بورس هلند 2025", subtheme: "تحصیلی", rows: [
        { channel: "Google Ads", subChannel: "GA_E", weight: 3 },
        { channel: "SMS", subChannel: "SMS_T", weight: 0.5 },
        { channel: "IG Public", subChannel: "IG_P", weight: 1 }
    ]},
    { day: 11, theme: "وبینار آوسبیلدونگ", subtheme: "با دیپلم", rows: [
        { channel: "Google Ads", subChannel: "GA_A", weight: 2 },
        { channel: "SMS", subChannel: "SMS_AUS", weight: 0.5 },
        { channel: "IG Public", subChannel: "IG_P", weight: 0.5 },
        { channel: "LinkedIn", subChannel: "LI_SP", weight: 0.3 }
    ]},
    { day: 12, theme: "مهاجرت کاری آلمان", subtheme: "With Influencer", rows: [
        { channel: "Google Ads", subChannel: "GA_C", weight: 2 },
        { channel: "SMS", subChannel: "SMS_K", weight: 0.3 },
        { channel: "IG Influencer", subChannel: "IG_INF", weight: 1 },
        { channel: "LinkedIn", subChannel: "LI_SP", weight: 0.3 }
    ]},
    { day: 13, theme: "مهاجرت کاری اسپانیا", subtheme: "Awareness", rows: [
        { channel: "SMS", subChannel: "SMS_T", weight: 0.2 }
    ]},
    { day: 14, theme: "اینفلوئنسر کراس کاری/تحصیلی", subtheme: "Reminder", rows: [
        { channel: "Google Ads", subChannel: "GA_C", weight: 1 },
        { channel: "Google Ads", subChannel: "GA_E", weight: 1 },
        { channel: "SMS", subChannel: "SMS_K", weight: 0.3 },
        { channel: "IG Influencer", subChannel: "IG_INF", weight: 1 },
        { channel: "LinkedIn", subChannel: "LI_SP", weight: 0.3 }
    ]},
    { day: 15, theme: "درآمد مشاغل فنی آلمان", subtheme: "Awareness -> Lead", rows: [
        { channel: "Google Ads", subChannel: "GA_C", weight: 2 },
        { channel: "Google Ads", subChannel: "GA_A", weight: 1 },
        { channel: "SMS", subChannel: "SMS_K", weight: 0.3 },
        { channel: "IG Public", subChannel: "IG_P", weight: 0.5 },
        { channel: "LinkedIn", subChannel: "LI_SP", weight: 0.3 }
    ]},
    { day: 16, theme: "وبینار مهاجرت آلمان", subtheme: "ثبت نام", rows: [
        { channel: "Google Ads", subChannel: "GA_C", weight: 2 },
        { channel: "Google Ads", subChannel: "GA_A", weight: 2 },
        { channel: "SMS", subChannel: "SMS_K", weight: 0.5 },
        { channel: "IG Influencer", subChannel: "IG_INF", weight: 1 },
        { channel: "LinkedIn", subChannel: "LI_SP", weight: 0.5 }
    ]},
    { day: 17, theme: "اینفلوئنسر سری 2 کاری", subtheme: "Follow-up", rows: [
        { channel: "Google Ads", subChannel: "GA_A", weight: 1 },
        { channel: "SMS", subChannel: "SMS_K", weight: 0.3 },
        { channel: "IG Influencer", subChannel: "IG_INF", weight: 1 }
    ]},
    { day: 18, theme: "آوسبیلدونگ مسیر سریع", subtheme: "حقوق و کار", rows: [
        { channel: "Google Ads", subChannel: "GA_A", weight: 2 },
        { channel: "SMS", subChannel: "SMS_AUS", weight: 0.5 },
        { channel: "IG Public", subChannel: "IG_P", weight: 0.5 }
    ]},
    { day: 19, theme: "مراحل دریافت ویزای کاری", subtheme: "کاری", rows: [
        { channel: "Google Ads", subChannel: "GA_C", weight: 2 },
        { channel: "SMS", subChannel: "SMS_K", weight: 0.3 },
        { channel: "LinkedIn", subChannel: "LI_SP", weight: 0.5 }
    ]},
    { day: 20, theme: "اقامت با دیپلم", subtheme: "تحصیلی", rows: [
        { channel: "SMS", subChannel: "SMS_K", weight: 0.2 },
        { channel: "IG Public", subChannel: "IG_P", weight: 0.5 },
        { channel: "Google Ads", subChannel: "GA_C", weight: 2 }
    ]},
    { day: 21, theme: "ویزای آوسبیلدونگ با حقوق", subtheme: "حقوق و کار", rows: [
        { channel: "IG Public", subChannel: "IG_P", weight: 0.5 },
        { channel: "IG Influencer", subChannel: "IG_INF", weight: 1 },
        { channel: "LinkedIn", subChannel: "LI_SP", weight: 0.3 },
        { channel: "Google Ads", subChannel: "GA_C", weight: 2 }
    ]},
    { day: 22, theme: "تحصیل رایگان در اروپا", subtheme: "تحصیلی/کاری", rows: [
        { channel: "Google Ads", subChannel: "GA_C", weight: 1 },
        { channel: "Google Ads", subChannel: "GA_A", weight: 1 },
        { channel: "Google Ads", subChannel: "GA_E", weight: 1 },
        { channel: "SMS", subChannel: "SMS_T", weight: 0.3 },
        { channel: "IG Public", subChannel: "IG_P", weight: 0.5 },
        { channel: "LinkedIn", subChannel: "LI_SP", weight: 0.3 }
    ]},
    { day: 23, theme: "سوال: کدوم کشور رو انتخاب میکنی؟", subtheme: "Awareness -> Lead", rows: [
        { channel: "Google Ads", subChannel: "GA_C", weight: 2 },
        { channel: "SMS", subChannel: "SMS_All", weight: 0.5 },
        { channel: "IG Influencer", subChannel: "IG_INF", weight: 1 },
        { channel: "LinkedIn", subChannel: "LI_SP", weight: 0.3 }
    ]},
    { day: 24, theme: "اشتباه رایج در مهاجرت ۵", subtheme: "جوانان", rows: [
        { channel: "Google Ads", subChannel: "GA_A", weight: 2 },
        { channel: "SMS", subChannel: "SMS_AUS", weight: 0.3 },
        { channel: "IG Public", subChannel: "IG_P", weight: 0.5 },
        { channel: "IG Influencer", subChannel: "IG_INF", weight: 1 }
    ]},
    { day: 25, theme: "همزمان کل خانواده - بدون مدرک زبان", subtheme: "B2B Push", rows: [
        { channel: "Google Ads", subChannel: "GA_C", weight: 2 },
        { channel: "SMS", subChannel: "SMS_K", weight: 0.3 },
        { channel: "LinkedIn", subChannel: "LI_SP", weight: 0.5 }
    ]},
    { day: 26, theme: "نظرسنجی: با خانواده یا تنها؟", subtheme: "جوانان", rows: [
        { channel: "Google Ads", subChannel: "GA_E", weight: 2 },
        { channel: "SMS", subChannel: "SMS_T", weight: 0.3 },
        { channel: "IG Public", subChannel: "IG_P", weight: 0.5 }
    ]},
    { day: 27, theme: "نظرسنجی: تحصیل یا کار؟", subtheme: "جوانان", rows: [
        { channel: "Google Ads", subChannel: "GA_C", weight: 1 },
        { channel: "Google Ads", subChannel: "GA_A", weight: 1 },
        { channel: "Google Ads", subChannel: "GA_E", weight: 1 },
        { channel: "SMS", subChannel: "SMS_All", weight: 0.5 },
        { channel: "IG Influencer", subChannel: "IG_INF", weight: 1 },
        { channel: "LinkedIn", subChannel: "LI_SP", weight: 0.3 }
    ]},
    { day: 28, theme: "بدون مدرک زبان هم میشه رفت آلمان؟", subtheme: "Follow-up", rows: [
        { channel: "Google Ads", subChannel: "GA_C", weight: 1 },
        { channel: "SMS", subChannel: "SMS_All", weight: 0.2 },
        { channel: "LinkedIn", subChannel: "LI_SP", weight: 0.3 }
    ]},
    { day: 29, theme: "فقط امروز! مشاوره رایگان با ارسال عدد", subtheme: "fomo", rows: [
        { channel: "IG Public", subChannel: "IG_P", weight: 0.5 },
        { channel: "IG Influencer", subChannel: "IG_INF", weight: 1 }
    ]},
    { day: 30, theme: "کارآموزی در آلمان از زبان کسی که رفت", subtheme: "Conversion", rows: [
        { channel: "Google Ads", subChannel: "GA_C", weight: 1 },
        { channel: "Google Ads", subChannel: "GA_A", weight: 1 },
        { channel: "Google Ads", subChannel: "GA_E", weight: 1 },
        { channel: "SMS", subChannel: "SMS_All", weight: 0.6 },
        { channel: "LinkedIn", subChannel: "LI_SP", weight: 0.6 }
    ]},
    { day: 31, theme: "فرصت آخر شهریور برای مهاجرت", subtheme: "Live", rows: [
        { channel: "IG Public", subChannel: "IG_P", weight: 2 },
        { channel: "IG Influencer", subChannel: "IG_INF", weight: 2 }
    ]}
  ];

  const serviceLabel = service === "job_offer" 
    ? `جاب آفر آلمان (${jobOfferField === "it" ? "فناوری اطلاعات" : jobOfferField === "electrical" ? "برق" : jobOfferField === "mechanical" ? "مکانیک" : jobOfferField === "civil" ? "عمران" : "پیراپزشکی/پرستاری"})`
    : service === "study_europe" ? "تحصیل در اروپا"
    : service === "study_usa_canada" ? "تحصیل در آمریکا و کانادا"
    : "آوسبیلدونگ آلمان";

  const result: any[] = [];
  
  themes.forEach(t => {
    const weekdayIdx = (t.day - 1) % 7;
    const weekday = weekdayNames[weekdayIdx];
    const week = Math.ceil(t.day / 7);
    const jalaliDate = `${t.day} ${monthName} ${year}`;
    
    let adaptedTheme = t.theme;
    let adaptedSubtheme = t.subtheme;
    if (service !== "job_offer") {
      adaptedTheme = t.theme
        .replace("آلمان", service === "study_europe" ? "اروپا" : service === "study_usa_canada" ? "آمریکا و کانادا" : "آلمان")
        .replace("ویزای کار", service.startsWith("study") ? "ویزای تحصیلی" : "ویزای آوسبیلدونگ")
        .replace("مشاغل فنی", service.startsWith("study") ? "رشته‌های تحصیلی" : "دوره‌های آوسبیلدونگ");
      adaptedSubtheme = t.subtheme
        .replace("آلمان", service === "study_europe" ? "اروپا" : "آمریکا و کانادا")
        .replace("کاری", service.startsWith("study") ? "تحصیلی" : "کارآموزی");
    }

    t.rows.forEach(r => {
      result.push({
        jalaliDay: t.day,
        jalaliDate,
        week,
        weekday,
        theme: adaptedTheme,
        subtheme: adaptedSubtheme,
        channel: r.channel,
        subChannel: r.subChannel,
        weight: r.weight,
        notes: "",
        day: `${weekday} - ${t.day}`, // Legacy
        taskTitle: `${adaptedTheme} - فعال‌سازی کانال ${r.channel}`, // Legacy
        taskDescription: `راه‌اندازی و انتشار محتوای ویژه موضوع "${adaptedTheme}" در کانال ${r.channel} با ساب‌کانال ${r.subChannel}. هدف: جذب حداکثر لید تخصصی برای ${serviceLabel}.`, // Legacy
        estimatedCost: r.weight >= 2 ? "بالا" : r.weight >= 1 ? "متوسط" : "پایین" // Legacy
      });
    });
  });

  return result;
}

function getFallbackCompetitors(service: string) {
  if (service === "job_offer" || service === "ausbildung") {
    return [
      {
        name: "مجموعه مهاجرتی آلمان‌پلاس (GermanPluss)",
        strategy: "تمرکز بر تولید محتوای ویدیویی مستند و معرفی فرصت‌های کاری رایگان یا کم‌هزینه در یوتیوب و تلگرام برای جذب مخاطبان تشنه مهاجرت سریع.",
        strengths: [
          "تولید محتوای ویدیویی با کیفیت و بسیار واقعی از شهرهای مختلف آلمان",
          "جامعه تلگرامی بزرگ و پاسخگویی فعال به سوالات کاربران در گروه‌ها",
          "ارائه نمونه رزومه و انگیزه‌نامه‌های استاندارد آلمانی به صورت رایگان"
        ],
        weaknesses: [
          "پشتیبانی بسیار ضعیف در فرآیند قراردادهای رسمی و پاسخگویی تلفنی نامنظم",
          "هزینه‌های حق‌الوکاله بالا برای پرونده‌های غیررسمی یا جاب‌سیکرها",
          "تمرکز کمتر بر روی متخصصین با‌سابقه و اتکا به خدمات عمومی"
        ],
        differentiationSuggestion: "گروه جهانبان می‌تواند با ارائه قرارداد تضمینی جاب‌آفر با بازپرداخت وجه، تمرکز بر روی هماهنگی مستقیم با کارفرمایان آلمانی (B2B Recruitment) و ارائه فایل‌های ویدیویی دقیق از رضایت کارفرمایان، اعتماد متقاضیان را نسبت به ریسک شکست پرونده جلب کند."
      },
      {
        name: "هولدینگ مهاجرتی حامی مهاجر (Hami Mohajer)",
        strategy: "برندسازی دیجیتال قدرتمند و تبلیغات بنری گسترده به همراه تمرکز بر سئوی کلمات کلیدی پرسرچ مانند 'ویزای کار آلمان' و 'آوسبیلدونگ'.",
        strengths: [
          "تیم فروش بزرگ و سیستم پاسخگویی و پیگیری مشتریان (CRM) فوق‌العاده قوی",
          "آفیس بسیار بزرگ و شیک در تهران برای جلسات مشاوره حضوری و جلب اعتماد اولیه",
          "پوشش گسترده تمام روش‌های مهاجرتی و ایجاد لندینگ پیج‌های حرفه‌ای و بهینه شده"
        ],
        weaknesses: [
          "عدم تمرکز تخصصی بر روی آلمان و ارائه اطلاعات عمومی و سطحی توسط مشاوران اولیه",
          "کیفیت پایین خدمات پس از ورود و رها کردن متقاضی پس از دریافت ویزا در آلمان",
          "نارضایتی متقاضیان از عدم انطباق آفرهای ارائه شده با توانمندی واقعی آنان"
        ],
        differentiationSuggestion: "جهانبان باید بر روی 'تخصص انحصاری آلمان' تمرکز کند و خدمات جامع 'پس از ورود' (شامل ترانسفر فرودگاهی، اجاره خانه اول، ثبت نام بیمه و رجیستری در شهرداری آلمان) را به عنوان مزیت ویژه بازاریابی خود پروموت کند."
      },
      {
        name: "هلدینگ مهاجرتی ملک‌پور (MIE)",
        strategy: "تولید انبوه محتوای ویدیویی توسط مدیریت هلدینگ در شبکه‌های اجتماعی و وب‌سایت با هدف برندینگ شخصی و ایجاد اعتماد به همراه سئوی فوق‌العاده سنگین روی کلمات کلیدی مهاجرت کاری و آوسبیلدونگ.",
        strengths: [
          "تیم پشتیبانی دیجیتال بسیار بزرگ و سئوی رتبه یک در اکثر کلمات کلیدی حوزه مهاجرت کاری آلمان",
          "ایجاد سیستم قیف فروش اتوماتیک و پیگیری‌های بسیار مکرر توسط کارشناسان فروش",
          "استفاده از تکنیک‌های روانشناسی فروش و ویدیوهای انگیزشی متعدد برای ترغیب متقاضی"
        ],
        weaknesses: [
          "قیمت‌های قرارداد فوق‌العاده بالا و نامتعارف در مقایسه با سایر رقبا",
          "نارضایتی‌های زیاد کاربران از نحوه پیشبرد پرونده پس از امضای قرارداد به دلیل انبوه بودن مراجعین",
          "بومی نبودن وکلای مستقیم پرونده‌ها در آلمان و تکیه بر همکاران واسطه‌ای"
        ],
        differentiationSuggestion: "جهانبان باید با تأکید بر تعرفه‌های منصفانه و قانونی، شفافیت کامل قرارداد، و ارتباط مستقیم و بی‌واسطه با کارفرمایان حقیقی آلمانی (بدون شرکت‌های واسطه اتریشی یا سوئیسی)، جایگاه منصفانه و مطمئن خود را برجسته کند."
      }
    ];
  } else if (service === "study_europe") {
    return [
      {
        name: "موسسه مهاجرتی کوه نور (Kuh-e-Noor)",
        strategy: "برند قدیمی و با‌سابقه در حوزه اعزام دانشجو به کشورهای اروپایی (به ویژه اسپانیا، ایتالیا و اتریش) با اتکا بر مشاوره‌های تلفنی و روش‌های جذب سنتی.",
        strengths: [
          "سابقه طولانی مدت و قراردادهای همکاری با چندین دانشگاه معتبر اروپایی",
          "تسلط عالی بر فرآیندهای بورسیه استانی ایتالیا و ارائه راهنماهای کاربردی",
          "برگزاری وبینارهای رایگان اطلاع‌رسانی با مخاطبان بالا"
        ],
        weaknesses: [
          "طراحی سایت بسیار قدیمی، غیرریسپانسیو و رابط کاربری نامناسب",
          "فعالیت حداقلی در اینستاگرام و یوتیوب و عدم ارتباط نزدیک با نسل جوان (Gen Z)",
          "برخوردهای سرد و بسیار اداری مشاورین تلفنی در برخورد با مشتریان بالقوه"
        ],
        differentiationSuggestion: "جهانبان باید با ایجاد یک هویت بصری مدرن، وب‌سایت مینیمال و کاربرپسند، ابزارهای محاسبه هوشمند شانس قبولی دانشگاه آنلاین و تولید ریلزهای پرانرژی با حضور دانشجویان موفق در اروپا، جایگاه لیدر مدرن اعزام دانشجو به اروپا را تصاحب کند."
      },
      {
        name: "گو تو تی‌آر (Go2TR)",
        strategy: "امپراطوری دیجیتال مارکتینگ مهاجرت در ایران، تولید محتوای پرحجم و سئوی قوی روی تمام مقالات تحصیلی به همراه اینستاگرام تعاملی با بیش از ۱ میلیون دنبال‌کننده.",
        strengths: [
          "بانک اطلاعاتی بی‌نظیر و به‌روز بر روی وب‌سایت در مورد تمام دانشگاه‌های جهان",
          "تیم تولید محتوای ویدیویی بسیار فعال، استفاده از سناریوهای جذاب ترند و جنجالی در اینستاگرام",
          "سیستم بازاریابی اتوماتیک، چت‌بات‌های پیشرفته و پیگیری‌های مکرر فروش"
        ],
        weaknesses: [
          "حجم فوق‌العاده زیاد پرونده‌ها که منجر به افت شدید کیفیت، تاخیر و خطاهای فاحش در پرونده متقاضیان می‌شود",
          "قیمت‌های قرارداد بسیار بالاتر از عرف بازار ایران به دلیل هزینه‌های سنگین تبلیغاتی",
          "برخوردهای ربات‌گونه و عدم ارائه مشاوره اختصاصی و دلسوزانه"
        ],
        differentiationSuggestion: "جهانبان باید در شعارها و کمپین‌های خود بر روی 'ظرفیت محدود، پرونده سفارشی (Boutique Consulting)' تمرکز کند. با انتقال این پیام که 'ما پرونده شما را به صورت انبوه و بی‌کیفیت پردازش نمی‌کنیم؛ بلکه مشاور ارشد ما مستقیماً روی انگیزه‌نامه و رزومه شما کار می‌کند'، متمایز شوید."
      },
      {
        name: "مجموعه اعزام دانشجو آتیه آفرینان ایرانیان (Atiyeh Afarinan)",
        strategy: "استفاده از مجلات چاپی قدیمی، همایش‌های بزرگ سالانه و کمپین‌های سنتی پیامکی و ایمیلی برای جذب خانواده‌ها و متقاضیان متمول.",
        strengths: [
          "شبکه شعب فیزیکی متعدد در شهرهای بزرگ ایران (شیراز، اصفهان، مشهد و...)",
          "دارای مجوزهای قانونی متعدد از وزارت علوم و تحقیقات ایران",
          "دیتابیس بسیار عظیمی از شماره تماس‌های والدین دانش‌آموزان مدارس برتر"
        ],
        weaknesses: [
          "محتوای سوشال مدیا بسیار خسته‌کننده، فاقد خلاقیت و تکراری",
          "عدم تسلط به بورسیه‌های تحصیلی فول‌فاند و تمرکز فقط روی دانشگاه‌های شهریه‌پرداز",
          "فرآیند انعقاد قرارداد بسیار پیچیده و عدم ارائه تخفیف‌های منعطف"
        ],
        differentiationSuggestion: "جهانبان می‌تواند کمپین‌های اختصاصی برای 'بورسیه‌های طلایی اروپا' و 'تحصیل کاملاً رایگان' طراحی کرده و با تولید پادکست‌ها یا استوری‌های زنده از زندگی دانشجویی ارزان‌قیمت در اروپا، توجه جوانان شایسته‌ای را که بودجه‌های بسیار کلان ندارند جلب کند."
      }
    ];
  } else {
    return [
      {
        name: "موسسه مهاجرتی یوکن (UCan Group)",
        strategy: "تمرکز شدید روی مهاجرت و تحصیل در کانادا با مدیریت چهره‌های شناخته شده در شبکه‌های اجتماعی و انتشار مستندهای زنده از زندگی در کانادا.",
        strengths: [
          "حضور مستقیم و فعال مدیر مجموعه در ویدیوها که حس اعتماد بالایی ایجاد می‌کند",
          "ارائه کیس‌استادی‌های واقعی متعدد از ویزاهای دریافتی در کانادا",
          "تسلط کامل بر فرآیندهای ویزای همراه و الحاق خانواده کانادا"
        ],
        weaknesses: [
          "محدود بودن به کشور کانادا و عدم توانایی هدایت متقاضی به گزینه‌های موازی اروپایی در صورت ریجکتی",
          "هزینه‌های قرارداد دلاری بسیار بالا و غیرمنصفانه برای خدمات اعزام دانشجویی",
          "پاسخگویی بسیار کند شعب داخل ایران به دلیل اختلاف ساعت با دفتر کانادا"
        ],
        differentiationSuggestion: "جهانبان با ارائه 'پکیج طلایی پذیرش همزمان کانادا و آمریکا'، تضمین مکاتبه با حداقل ۱۵ استاد دانشگاه (برای اپلای در مقاطع ارشد و دکتری و اخذ فاند) و تضمین پیگیری ریجکتی (شامل فرآیند کورت یا نوت آفیس کانادا) با قیمت ریالی، برتری کاملی پیدا خواهد کرد."
      },
      {
        name: "موسسه اعزام دانشجوی کانادا ام‌آی‌پی (MIP Group)",
        strategy: "تمرکز بر روی سئوی کلمات کلیدی گران‌قیمت گوگل ادز و ایجاد صفحات تخصصی مقایسه فاندها و دانشگاه‌های کانادایی برای جذب دانشجوهای تحصیلات تکمیلی.",
        strengths: [
          "تیم تخصصی نگارش پروپوزال و مکاتبه با اساتید (Academic Writing)",
          "ارائه آمار دقیق از دانشگاه‌ها و ددلاین‌ها در قالب کاتالوگ‌های شیک دیجیتال",
          "همکاری با وکلای رسمی مهاجرت کانادا (RCIC)"
        ],
        weaknesses: [
          "برخوردهای بسیار سخت‌گیرانه در پذیرش اولیه مشتری (اگر رزومه طلایی نداشته باشید، شما را رد می‌کنند)",
          "فرآیندهای کاملاً اداری، بی‌روح و بدون پشتیبانی عاطفی در زمان پرفشار ریجکتی",
          "عدم استفاده از کانال‌های محتوایی خلاق مانند تیک‌تاک و یوتیوب"
        ],
        differentiationSuggestion: "جهانبان باید نقش 'مربی و همراه دلسوز' را بازی کند. با ایجاد پکیج‌های 'توسعه رزومه و پیش‌نیاز اپلای' برای کسانی که معدل یا نمره زبان ضعیفی دارند و برگزاری کارگاه‌های آنلاین انگیزه‌بخشی، بازار متقاضیان متوسط اما مستعد را که رقیب آن‌ها را رد کرده است، جذب کند."
      },
      {
        name: "آکادمی اپلای (Apply Academy)",
        strategy: "بازاریابی مبتنی بر جامعه کاربری (Community-led Marketing) از طریق ایجاد تالارهای گفتگو، فروم‌های پرسش و پاسخ و ارائه خدمات ارزان‌قیمت خود-اپلایی (Self-Apply).",
        strengths: [
          "برندینگ بسیار محبوب در میان قشر دانشجو به دلیل آموزش‌های ارزان و سلف‌اپلای",
          "رابط کاربری فوق‌العاده مدرن پلتفرم آموزشی و وبلاگ بسیار فعال",
          "ارائه ابزارهای خودکار تصحیح انگیزه‌نامه و نگارش سی‌وی با هوش مصنوعی"
        ],
        weaknesses: [
          "نبود وکلای حقوقی قدرتمند برای حل پرونده‌های پیچیده و ویزاهای ریجکتی",
          "عدم مسئولیت‌پذیری در قبال شکست پرونده به دلیل فرمت قراردادهای مشاوره‌ای غیررسمی",
          "فقدان دفتر فیزیکی معتبر برای مراجعه حضوری خانواده‌ها و عقد قراردادهای رسمی بزرگ"
        ],
        differentiationSuggestion: "جهانبان با ترکیب 'پلتفرم دیجیتال مدرن اپلای' و 'پشتیبانی حقوقی رسمی و حضوری'، اعتماد خانواده‌ها (که تصمیم‌گیرنده مالی نهایی هستند) را به همراه پویایی مورد پسند دانشجویان جلب می‌کند."
      }
    ];
  }
}

// Mock data generator for quick fallback or template plans
function getFallbackPlan(service: string, jobOfferField: string, studyLevel: string | undefined, budget: string, duration: string, selectedChannels: string[], startDate: any) {
  let serviceLabel = service === "job_offer" 
    ? `جاب آفر آلمان (${jobOfferField === "it" ? "فناوری اطلاعات" : jobOfferField === "electrical" ? "برق" : jobOfferField === "mechanical" ? "مکانیک" : jobOfferField === "civil" ? "عمران" : "پیراپزشکی/پرستاری"})`
    : service === "study_europe" ? "تحصیل در اروپا"
    : service === "study_usa_canada" ? "تحصیل در آمریکا و کانادا"
    : "آوسبیلدونگ آلمان";

  if (service.startsWith("study") && studyLevel) {
    const levelLabel = studyLevel === "bachelor" ? "کارشناسی"
      : studyLevel === "master" ? "کارشناسی ارشد"
      : "دکتری و پسادکتری";
    serviceLabel += ` (مقطع ${levelLabel})`;
  }

  let goal = `جذب و پرونده‌سازی متقاضیان واجد شرایط برای خدمت ${serviceLabel} با تمرکز بر مخاطبان هدف تخصصی و افزایش تماس‌های خروجی بخش فروش.`;
  let targetAudience = `متخصصین و دانشجویان ۲۲ تا ۴۵ سال ایرانی، علاقه‌مند به کار یا تحصیل در خارج از کشور، دارای مدرک تحصیلی مرتبط یا مهارت فنی و سطح زبان مناسب.`;
  
  if (service.startsWith("study") && studyLevel) {
    if (studyLevel === "bachelor") {
      goal = `جذب دانش‌آموزان و دانشجویان جوان مستعد برای پذیرش کارشناسی ${service === "study_europe" ? "اروپا" : "آمریکا و کانادا"} به همراه متقاعدسازی والدین به عنوان تامین‌کننده مالی و تصمیم‌گیر نهایی.`;
      targetAudience = `نوجوانان و جوانان ۱۸ تا ۲۵ ساله ایرانی (دیپلمه‌ها و نوورودهای دانشگاه) به همراه والدین آن‌ها که نگران آینده تحصیلی فرزندان و امنیت حقوقی و مالی مسیر هستند.`;
    } else if (studyLevel === "master") {
      goal = `جذب فارغ‌التحصیلان مستعد کارشناسی برای پذیرش ارشد در دانشگاه‌های ممتاز ${service === "study_europe" ? "اروپا" : "آمریکا و کانادا"} با تمرکز بر افزایش پرونده‌های خودپرداخت یا با فاند جزئی.`;
      targetAudience = `جوانان ۲۵ تا ۳۵ ساله فارغ‌التحصیل مقطع کارشناسی با سطح زبان متوسط رو به بالا، علاقه‌مند به تحصیلات تکمیلی، دارای استقلال رای نسبی در تصمیم‌گیری و تمایل به کار همزمان با تحصیل.`;
    } else if (studyLevel === "phd_postdoc") {
      goal = `جذب فارغ‌التحصیلان ارشد ممتاز، پژوهشگران و دارندگان مقالات علمی جهت اپلای برای پوزیشن‌های دکتری و پست‌داک با فاند کامل (Scholarship/Assistantship) در ${service === "study_europe" ? "اروپا" : "آمریکا و کانادا"}.`;
      targetAudience = `پژوهشگران و نخبگان علمی ۲۸ تا ۴۰+ ساله ایرانی با رزومه تحصیلی قوی، مقالات ISI، نمره زبان بالا که به دنبال فاند تحصیلی و مکاتبه موثر با اساتید غربی هستند.`;
    }
  }

  const budgetNum = Number(budget.replace(/\D/g, "")) || 30;
  
  // Real-world CPL (Cost Per Lead) values based on user's exact input (in Millions of Tomans)
  let totalCPL = 0;
  let totalWeight = 0;
  selectedChannels.forEach(ch => {
    let cplVal = 0.08; // default fallback CPL (80,000 Tomans)
    if (ch.includes("گوگل ادز")) cplVal = 0.095;        // average of 80k-110k
    else if (ch.includes("پیامک")) cplVal = 0.030;       // average of 25k-35k
    else if (ch.includes("اینستاگرام")) cplVal = 0.0225; // average of story (20-30k) & post (15-25k) -> 22.5k
    else if (ch.includes("سئو")) cplVal = 0.266;         // 4M reportage / 15 leads = 266k
    else if (ch.includes("یوتیوب") || ch.includes("آپارات")) cplVal = 0.200; // 1M / 5 leads = 200k
    else if (ch.includes("ایمیل")) cplVal = 0.200;       // 1M / 5 leads = 200k
    else if (ch.includes("تلگرام")) cplVal = 0.075;      // 3M / 40 leads = 75k
    
    totalCPL += cplVal;
    totalWeight++;
  });

  const avgCPL = totalWeight > 0 ? (totalCPL / totalWeight) : 0.08;
  const estimatedLeads = Math.max(5, Math.round(budgetNum / avgCPL));
  const minLeads = Math.round(estimatedLeads * 0.85);
  const maxLeads = Math.round(estimatedLeads * 1.15);
  const expectedLeadsStr = `${minLeads.toLocaleString("fa-IR")} تا ${maxLeads.toLocaleString("fa-IR")} لید هدفمند جدید`;

  const minConsult = Math.round(minLeads * 0.25);
  const maxConsult = Math.round(maxLeads * 0.35);
  const expectedConsultationsStr = `${minConsult.toLocaleString("fa-IR")} تا ${maxConsult.toLocaleString("fa-IR")} جلسه مشاوره فیلتر شده`;

  const sYear = startDate?.year || 1405;
  const sMonth = startDate?.month || "تیر";
  const sDay = startDate?.day || 16;

  const rawActionPlan = generateDailyActionPlan(service, jobOfferField);
  const preciseActionPlan = applyPreciseJalaliCalendar(rawActionPlan, sYear, sMonth, sDay, duration);

  return {
    campaignName: `کمپین جامع مارکتینگ ${serviceLabel} - گروه جهانبان`,
    overview: {
      goal,
      primaryMessage: `مهاجرت مطمئن و قانونی را با گروه شرکت‌های جهانبان تجربه کنید. ما از ارزیابی رزومه تا دریافت ویزا و پذیرش در کنار شما هستیم.`,
      targetAudience,
      kpis: [
        "تعداد لیدهای (متقاضیان ثبت‌نامی) باکیفیت جدید شبیه‌سازی شده",
        "تعداد جلسات مشاوره رزرو شده توسط بخش فروش جهانبان",
        "نرخ تبدیل کلیک به لید بر مبنای CPL کانال‌ها",
        "کنترل روزانه هزینه‌های لیدگیری و نرخ بهینه‌سازی تبلیغات"
      ]
    },
    budgetAllocation: selectedChannels.map((ch, i) => {
      let p = 15; // default
      let reason = `توزیع بودجه بر اساس اثربخشی تاریخی کانال ${ch} در خدمات مهاجرتی جهانبان.`;

      if (service.startsWith("study") && studyLevel) {
        if (studyLevel === "bachelor") {
          if (ch === "اینستاگرام") { p = 40; reason = "مهم‌ترین کانال ارتباط با متقاضیان ۱۸-۲۵ سال (نسل Z) جهت الهام‌بخشی تصویری و برندینگ محیط زندگی دانشجویی."; }
          else if (ch === "پنل پیامک هدفمند") { p = 25; reason = "بسیار موثر جهت تارگت کردن مستقیم والدین (به عنوان تصمیم‌گیران و پرداخت‌کنندگان مالی اصلی) با پیام‌های اطمینان‌بخش و مجوزهای قانونی."; }
          else if (ch === "گوگل ادز") { p = 20; reason = "جذب سرچ‌های والدین و دانش‌آموزان در زمان ددلاین‌های کنکور یا پذیرش تحصیلی."; }
          else if (ch === "سئو و تولید محتوای سایت") { p = 15; reason = "ایجاد صفحات راهنمای اعتمادبخش برای پاسخ به سوالات خانواده‌ها."; }
        } else if (studyLevel === "master") {
          if (ch === "گوگل ادز") { p = 35; reason = "مستقیم‌ترین ابزار صید متقاضیانی که به صورت فعال در وب درباره شرایط ارشد اروپا سرچ می‌کنند."; }
          else if (ch === "اینستاگرام") { p = 20; reason = "ایجاد فضای تعاملی صمیمی، پرسش و پاسخ زنده و معرفی لایف‌استایل و کار دانشجویی."; }
          else if (ch === "یوتیوب") { p = 15; reason = "انتشار ویدیوهای عمیق مقایسه‌ای بین کشورها و دانشگاه‌ها برای این رده سنی تحلیل‌گر."; }
          else if (ch === "سئو و تولید محتوای سایت") { p = 15; reason = "سئوی مقالات مرجع مقایسه‌ای، شرایط کار ارشد و اقامت پس از تحصیل."; }
          else if (ch === "تلگرام") { p = 15; reason = "عضویت در کانال‌های دانشگاهی و اپلای جهت اطلاع‌رسانی ددلاین‌ها و نکات انگیزه‌نامه."; }
        } else if (studyLevel === "phd_postdoc") {
          if (ch === "گوگل ادز") { p = 45; reason = "تارگت کردن کلمات کلیدی بسیار گران‌بها و خاص (مانند فاند دکتری مهندسی، پسادکتری آلمان) با نرخ تبدیل عالی."; }
          else if (ch === "ایمیل مارکتینگ") { p = 20; reason = "ارسال راهنماهای گام‌به‌گام و ابزارهای مکاتبه با اساتید (Cold Email Template) به دیتابیس فارغ‌التحصیلان ارشد."; }
          else if (ch === "سئو و تولید محتوای سایت") { p = 20; reason = "ایجاد مراجع جامع در مورد نحوه مکاتبه با اساتید، نوشتن پروپوزال علمی و رزومه آکادمیک."; }
          else if (ch === "کمپین اینفلوئنسری") { p = 15; reason = "همکاری با پیج‌ها و کانال‌های دانشگاهی نخبه‌پرور یا دانشجویان مقطع دکتری فعلی خارج از کشور."; }
        }
      } else {
        const percentages = [35, 25, 15, 10, 10, 5];
        p = percentages[i % percentages.length];
      }

      const amt = (budgetNum * 1000000 * p / 100).toLocaleString("fa-IR");
      return {
        channel: ch,
        percentage: p,
        amountToman: `${amt} تومان`,
        reason
      };
    }),
    actionPlan: preciseActionPlan,
    contentHub: {
      seoArticles: [
        {
          title: `راهنمای جامع و گام‌به‌گام دریافت پذیرش در ${serviceLabel} در سال ۲۰۲۶`,
          keywords: ["مهاجرت با جهانبان", serviceLabel, "شرایط تحصیل خارج"],
          metaDescription: `یک مقاله جامع درباره آخرین قوانین، مدارک مورد نیاز، هزینه‌ها و نحوه اخذ پذیرش و ویزا برای ${serviceLabel} که با همکاری کارشناسان جهانبان نگارش شده است.`,
          outline: [
            "مقدمه و بررسی جذابیت‌های این مسیر",
            "شرایط اساسی و پیش‌نیازهای اولیه بر اساس مقطع هدف",
            "مدارک مورد نیاز و مراحل گام‌به‌گام کاری",
            "بررسی هزینه‌ها و بودجه لازم برای شروع",
            "نقش و خدمات متمایز گروه جهانبان در این فرآیند",
            "نتیجه‌گیری و دعوت به مشاوره تخصصی رایگان"
          ]
        }
      ],
      socialMedia: [
        {
          platform: "اینستاگرام",
          type: "پست کاروسلی",
          topic: `۳ اشتباه بزرگ که پرونده ${serviceLabel} شما را ریجکت می‌کند!`,
          hook: "آیا می‌دانستید بیش از ۴۰ درصد پرونده‌های مهاجرتی صرفاً به خاطر این ۳ اشتباه ساده ریجکت می‌شوند؟",
          caption: `مهاجرت یک تصمیم سرنوشت‌ساز است و کوچکترین بی‌دقتی در چیدمان مدارک یا رزومه می‌تواند زحمات شما را هدر دهد. در این پست، ۳ اشتباه کلیدی را که متقاضیان مرتکب می‌شوند بررسی کرده‌ایم...\n\nبرای ارزیابی رایگان رزومه خود، عدد '۱' را کامنت کنید یا به دایرکت ما پیام دهید.\n\n#گروه_جهانبان #مهاجرت_آسان #تحصیل_خارج`,
          hashtags: ["جهانبان", "مهاجرت", "تحصیل_خارج", "ویزای_تحصیلی"]
        }
      ],
      smsTemplates: [
        {
          targetGroup: service.startsWith("study") && studyLevel === "bachelor" ? "والدین دانش‌آموزان ممتاز" : "متقاضیان تحصیلات تکمیلی",
          text: `فرصت بی‌نظیر ${serviceLabel} با گروه جهانبان!\nارزیابی رایگان رزومه، خدمات حرفه‌ای نگارش انگیزه نامه و همراهی تا اخذ ویزا.\nهمین حالا ثبت‌نام کنید:\njahanban.group/landing`
        }
      ],
      emails: [
        {
          subject: `نقشه راه موفقیت در ${serviceLabel} - گروه جهانبان`,
          body: `سلام دوست گرامی،\n\nاگر به دنبال یک تحول بزرگ در زندگی شخصی و حرفه‌ای خود هستید، مسیر ${serviceLabel} یکی از بهترین، پایدارترین و سریع‌ترین راه‌های پیش روی شماست.\n\nما در گروه شرکت‌های جهانبان با تیمی متشکل از مشاوران زبده بین‌المللی آماده‌ایم تا پرونده شما را از ابتدا تا انتها به مطمئن‌ترین شکل ممکن جلو ببریم.\n\nهمین حالا با کلیک روی لینک زیر، وقت مشاوره رایگان خود را رزرو کنید.\n\nبا احترام،\nمدیریت مارکتینگ گروه جهانبان`
        }
      ]
    },
    projections: {
      expectedLeads: expectedLeadsStr,
      expectedConsultations: expectedConsultationsStr,
      conversionRateEstimate: `${(100 * avgCPL).toFixed(1)}٪ تا ${(150 * avgCPL).toFixed(1)}٪ نرخ تبدیل کلیک به لید`
    },
    competitors: getFallbackCompetitors(service)
  };
}

// AI Smart Budget Suggestion Endpoint
app.post("/api/suggest-budget", async (req, res) => {
  const { service, jobOfferField, budgetAmount, channels } = req.body;

  if (!service || !channels || channels.length === 0) {
    return res.status(400).json({ error: "لطفاً نوع خدمت و کانال‌های فعال خود را ارسال کنید." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  const hasApiKey = apiKey && apiKey !== "MY_GEMINI_API_KEY";

  const serviceLabel = service === "job_offer" 
    ? `جاب آفر آلمان (${jobOfferField === "it" ? "فناوری اطلاعات" : jobOfferField === "electrical" ? "برق" : jobOfferField === "mechanical" ? "مکانیک" : jobOfferField === "civil" ? "عمران" : "پیراپزشکی/پرستاری"})`
    : service === "study_europe" ? "تحصیل در اروپا"
    : service === "study_usa_canada" ? "تحصیل در آمریکا و کانادا"
    : "آوسبیلدونگ آلمان";

  if (!hasApiKey) {
    // Return smart fallback distribution
    const suggestions = channels.map((ch: string) => {
      let percentage = Math.round(100 / channels.length);
      if (ch === "گوگل ادز") {
        percentage = service === "job_offer" ? 35 : 25;
      } else if (ch === "اینستاگرام") {
        percentage = service.startsWith("study") ? 30 : 25;
      } else if (ch === "سئو و تولید محتوای سایت") {
        percentage = 15;
      }
      return {
        channel: ch,
        percentage,
        reason: `توزیع بهینه تاریخی بر اساس اثربخشی این کانال در خدمت ${serviceLabel}`
      };
    });

    // Normalize sum to 100
    let sum = suggestions.reduce((acc: number, curr: any) => acc + curr.percentage, 0);
    if (sum !== 100 && suggestions.length > 0) {
      const diff = 100 - sum;
      suggestions[0].percentage += diff;
    }

    return res.json({ suggestions });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `
تو مشاور مالی و مدیر ارشد دیجیتال مارکتینگ گروه شرکت‌های مهاجرتی جهانبان هستی.
کاربر یک کمپین با مشخصات زیر دارد:
- خدمت اصلی جهانبان: ${serviceLabel}
- بودجه کل تبلیغاتی ماهانه: ${budgetAmount} میلیون تومان
- کانال‌های تبلیغاتی فعال انتخابی کاربر: ${channels.join("، ")}

با توجه به این مشخصات، بهترین درصد توزیع بودجه را بین این کانال‌ها محاسبه کن. مجموع درصدها باید دقیقاً ۱۰۰ باشد.
برای هر کانال، دلیل انتخاب آن درصد را با توجه به پرسونای مخاطب خدمت ذکر کن. لحن پاسخ فارسی، مودبانه و حرفه‌ای باشد.

پاسخ را دقیقاً به صورت جی‌سان معتبر بدون هیچ توضیح اضافی یا تگ مارک‌داون برگردان با ساختار زیر:
{
  "suggestions": [
    {
      "channel": "نام کانال (دقیقاً یکی از کانال‌های ارسالی کاربر باشد)",
      "percentage": 30, // عدد صحیح درصد
      "reason": "توضیح کوتاه علت تخصیص این درصد بر اساس بازدهی بازار ایران"
    }
  ]
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  channel: { type: Type.STRING },
                  percentage: { type: Type.INTEGER },
                  reason: { type: Type.STRING }
                },
                required: ["channel", "percentage", "reason"]
              }
            }
          },
          required: ["suggestions"]
        }
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text.trim());
      let sum = data.suggestions.reduce((acc: number, curr: any) => acc + curr.percentage, 0);
      if (sum !== 100 && data.suggestions.length > 0) {
        const diff = 100 - sum;
        data.suggestions[0].percentage += diff;
      }
      return res.json(data);
    } else {
      throw new Error("No response text");
    }
  } catch (err: any) {
    console.error("Error in suggest-budget:", err);
    return res.status(500).json({ error: err.message || "خطا در ارتباط با هوش مصنوعی" });
  }
});

// API endpoint to generate marketing plan using Gemini
app.post("/api/generate-plan", async (req, res) => {
  const { service, jobOfferField, studyLevel, budget, duration, selectedChannels, startDate } = req.body;

  if (!service || !budget) {
    return res.status(400).json({ error: "لطفاً تمامی فیلدهای الزامی شامل نوع خدمت و بودجه را ارسال کنید." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    console.log("No custom Gemini API key configured. Utilizing local smart template generator.");
    const fallback = getFallbackPlan(service, jobOfferField, studyLevel, budget, duration, selectedChannels, startDate);
    return res.json({
      plan: fallback,
      warning: "توجه: کلید API تنظیم نشده است. تقویم روزانه هدفمند و کپی‌رایتینگ‌ها بر اساس الگوهای بهینه‌شده تاریخی جهانبان بارگذاری شدند."
    });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    let serviceLabel = service === "job_offer" 
      ? `جاب آفر آلمان (در حوزه تخصصی: ${jobOfferField === "it" ? "مهندسی فناوری اطلاعات" : jobOfferField === "electrical" ? "مهندسی برق" : jobOfferField === "mechanical" ? "مهندسی مکانیک" : jobOfferField === "civil" ? "مهندسی عمران" : "پیراپزشکی و پرستاری"})`
      : service === "study_europe" ? "تحصیل در اروپا"
      : service === "study_usa_canada" ? "تحصیل در آمریکا و کانادا"
      : "آوسبیلدونگ آلمان";

    if (service.startsWith("study") && studyLevel) {
      const levelLabel = studyLevel === "bachelor" ? "کارشناسی (Bachelor)"
        : studyLevel === "master" ? "کارشناسی ارشد (Master)"
        : "دکتری و پسادکتری (PhD / Postdoc)";
      serviceLabel += ` - مقطع ${levelLabel}`;
    }

    let studyLevelContext = "";
    if (service.startsWith("study") && studyLevel) {
      const levelLabel = studyLevel === "bachelor" ? "کارشناسی (Bachelor)"
        : studyLevel === "master" ? "کارشناسی ارشد (Master)"
        : "دکتری و پسادکتری (PhD & Postdoc)";
      
      let personaDetails = "";
      if (studyLevel === "bachelor") {
        personaDetails = `
- پرسونای مخاطب هدف: متقاضیان ۱۸ تا ۲۵ سال (عمدتاً دیپلمه‌ها و دانشجویان نوورود) به همراه والدین آن‌ها.
- نقش والدین: تصمیم‌گیرنده مالی و نهایی والدین هستند که نگران آینده، هزینه پرداختی و اعتبار قانونی فرآیند هستند.
- بهترین کانال‌ها و استراتژی: حضور بسیار قوی در اینستاگرام و یوتیوب برای تحت تاثیر قرار دادن و ترغیب دانش‌آموز، و ارسال پیامک‌های انبوه با اطلاعات اطمینان‌بخش و مجوزهای قانونی برای والدین. کپی‌رایتینگ‌ها باید در دو لایه باشند: الهام‌بخش و جذاب برای دانش‌آموز (اینستاگرام)، و رسمی، امن و مستدل برای والدین (پیامک و ایمیل).
`;
      } else if (studyLevel === "master") {
        personaDetails = `
- پرسونای مخاطب هدف: جوانان ۲۵ تا ۳۵ سال، فارغ‌التحصیل کارشناسی با مدرک لیسانس، سطح زبان متوسط به بالا، سابقه کار محدود و آشنا به فرآیند کلی مهاجرت.
- تصمیم‌گیرنده نهایی: خود دانشجو است و غالباً تامین‌کننده مالی خودش یا با حمایت جزئی خانواده است.
- بهترین کانال‌ها و استراتژی: حضور فعال در لینکدین و یوتیوب، جستجوی دقیق در وب‌سایت (سئوی وبلاگ) و ابزارهای هوش مصنوعی. محتوا باید کاملاً فنی، موشکافانه، دارای جزئیات ددلاین‌ها، کار دانشجویی و اقامت پس از تحصیل باشد.
`;
      } else { // phd_postdoc
        personaDetails = `
- پرسونای مخاطب هدف: پژوهشگران و نخبگان علمی ۲۸ تا ۴۰+ سال با مقالات ISI، معدل و رزومه قوی، به دنبال بورسیه کامل (Full-Fund/Scholarship) و مکاتبه با اساتید غربی.
- تصمیم‌گیرنده نهایی: خود متقاضی است.
- بهترین کانال‌ها و استراتژی: تمرکز مطلق بر لینکدین تخصصی، گوگل ادز با کلمات کلیدی بسیار باریک و فیلترشده (مانند فاند دکتری)، ایمیل مارکتینگ حرفه‌ای با ارائه قالب‌های مکاتبه (Cold Email Templates). اینستاگرام در اینجا اثر کمی دارد و باید نادیده گرفته شود.
`;
      }
      studyLevelContext = `
مقطع تحصیلی هدف: ${levelLabel}
${personaDetails}
لطفاً اهداف (goal)، شعار کمپین (primaryMessage)، توصیف جامعه هدف (targetAudience) در خروجی JSON، درصد توزیع بودجه‌ها و همچنین موضوع مقالات سئو، پست‌های اینستاگرام، پیامک‌ها و ایمیل‌ها را دقیقاً منطبق بر این پرسونای خاص و دغدغه‌هایش طراحی کنی.
`;
    }

    const channelsText = selectedChannels && selectedChannels.length > 0 
      ? selectedChannels.join("، ")
      : "وب‌سایت، اینستاگرام، تلگرام، پیامک تبلیغاتی، گوگل ادز، یوتیوب، ایمیل مارکتینگ، اینفلوئنسرها";

    const prompt = `
تو مدیر ارشد مارکتینگ گروه شرکت‌های مهاجرتی جهانبان هستی.
بر اساس اطلاعات زیر، یک برنامه بازاریابی و کمپین ماهانه فوق‌العاده دقیق، کاربردی و آماده برای اجرا تولید کن.

مشخصات کمپین مورد نیاز:
- خدمت اصلی جهانبان: ${serviceLabel}
${studyLevelContext}
- بودجه بازاریابی در دسترس: ${budget} (تومان)
- مدت زمان برنامه‌ریزی: ${duration || "۱ ماه"}
- کانال‌های تبلیغاتی فعال انتخابی: ${channelsText}

اصول کلیدی برای تقویم اکشن پلن روزانه (actionPlan):
1. حتماً تقویم را به صورت روزانه از روز ۱ تا ۳۱ با فیلدهای مشخص شده در مدل خروجی پر کن.
2. فیلدهای jalaliDay (از 1 تا 31)، jalaliDate (مثلاً 1 شهریور 1404)، week (از 1 تا 5)، weekday (شنبه تا جمعه)، theme، subtheme، channel، subChannel، weight و notes را با مقادیر واقعی پر کن.
3. تم‌ها و موضوعات را کاملاً واقعی و کاربردی بنویس (مثلاً "لانچ ماه"، "وبینار آوسبیلدونگ"، "بدون مدرک زبان هم میشه رفت آلمان؟"، "درآمد مشاغل فنی").
4. کپی‌رایتینگ‌ها باید بسیار جذاب، ترغیب‌کننده و کاملاً به زبان فارسی صریح، روان و بدون کلمات غریب باشند.

فرمت پاسخ حتماً باید یک آبجکت معتبر JSON دقیق با ساختار زیر باشد. از نوشتن هرگونه توضیح اضافی خودداری کن:
{
  "campaignName": "نام جذاب و تجاری کمپین مارکتینگ جهانبان",
  "overview": {
    "goal": "هدف اصلی کمپین به صورت دقیق و عددی/کیفی",
    "primaryMessage": "پیام کلیدی و شعار کمپین",
    "targetAudience": "توصیف دقیق جامعه مخاطب هدف (پرسونا)",
    "kpis": ["لیست حداقل ۴ KPI اصلی برای سنجش موفقیت کمپین"]
  },
  "budgetAllocation": [
    {
      "channel": "نام کانال",
      "percentage": 30, // عدد صحیح درصد
      "amountToman": "مبلغ تخصیص یافته به تومان",
      "reason": "دلیل تخصیص این میزان بودجه"
    }
  ],
  "actionPlan": [
    {
      "jalaliDay": 1,
      "jalaliDate": "1 شهریور 1404",
      "week": 1,
      "weekday": "چهارشنبه",
      "theme": "لانچ ماه",
      "subtheme": "درآمد مهندسی آلمان",
      "channel": "Google Ads",
      "subChannel": "GA_C",
      "weight": 2,
      "notes": "لانچ کمپین و شروع هدف‌گیری کلمات کلیدی داغ",
      "day": "چهارشنبه - 1", // Legacy
      "taskTitle": "لانچ کلمات کلیدی داغ گوگل", // Legacy
      "taskDescription": "شرح تسک اجرایی کانال در این روز خاص", // Legacy
      "estimatedCost": "متوسط" // Legacy
    }
    // حداقل ۱۵ الی ۳۰ ردیف برای روزهای مختلف ماه بنویس تا یک تقویم اجرایی کامل ساخته شود.
  ],
  "contentHub": {
    "seoArticles": [
      {
        "title": "عنوان جذاب مقاله وب‌سایت منطبق بر اصول سئو",
        "keywords": ["کلمه کلیدی ۱", "کلمه کلیدی ۲"],
        "metaDescription": "توضیحات متای بهینه‌سازی شده برای گوگل",
        "outline": ["بخش اول سرفصل مقاله", "بخش دوم سرفصل مقاله", "بخش سوم سرفصل مقاله"]
      }
    ],
    "socialMedia": [
      {
        "platform": "اینستاگرام",
        "type": "پست کاروسلی",
        "topic": "اشتباهات متداول در پذیرش",
        "hook": "چرا ۴۰ درصد ریجکت میشن؟",
        "caption": "متن آماده کامل و جذاب همراه با دعوت به اقدام (CTA)",
        "hashtags": ["جهانبان", "مهاجرت"]
      }
    ],
    "smsTemplates": [
      {
        "targetGroup": "کادر درمان و مهندسان",
        "text": "متن کوتاه تبلیغاتی و تاثیرگذار همراه با لینک لندینگ"
      }
    ],
    "emails": [
      {
        "subject": "موضوع جذاب ایمیل",
        "body": "متن کامل و ایمیل جذاب با چیدمان اصولی"
      }
    ]
  },
  "projections": {
    "expectedLeads": "تخمین تعداد لیدها",
    "expectedConsultations": "تخمین جلسات مشاوره",
    "conversionRateEstimate": "نرخ تبدیل تقریبی"
  },
  "competitors": [
    {
      "name": "نام رقیب واقعی (یکی از رقبای واقعی و همنام در ایران بر اساس تناسب با این خدمت، مانند کوه نور، گو تو تی آر، آلمان پلاس، حامی مهاجر، کاربین، یوکن، ام آی پی، اپلای آکادمی)",
      "strategy": "استراتژی بازاریابی رقیب در جذب مخاطب",
      "strengths": ["نقطه قوت بازاریابی ۱", "نقطه قوت بازاریابی ۲", "نقطه قوت بازاریابی ۳"],
      "weaknesses": ["نقطه ضعف بازاریابی ۱", "نقطه ضعف بازاریابی ۲", "نقطه ضعف بازاریابی ۳"],
      "differentiationSuggestion": "پیشنهاد خلاقانه برای جهانبان جهت برتری بر این رقیب"
    }
  ]
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            campaignName: { type: Type.STRING },
            overview: {
              type: Type.OBJECT,
              properties: {
                goal: { type: Type.STRING },
                primaryMessage: { type: Type.STRING },
                targetAudience: { type: Type.STRING },
                kpis: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["goal", "primaryMessage", "targetAudience", "kpis"]
            },
            budgetAllocation: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  channel: { type: Type.STRING },
                  percentage: { type: Type.INTEGER },
                  amountToman: { type: Type.STRING },
                  reason: { type: Type.STRING }
                },
                required: ["channel", "percentage", "amountToman", "reason"]
              }
            },
            actionPlan: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING },
                  week: { type: Type.INTEGER },
                  channel: { type: Type.STRING },
                  taskTitle: { type: Type.STRING },
                  taskDescription: { type: Type.STRING },
                  estimatedCost: { type: Type.STRING }
                },
                required: ["day", "week", "channel", "taskTitle", "taskDescription", "estimatedCost"]
              }
            },
            contentHub: {
              type: Type.OBJECT,
              properties: {
                seoArticles: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                      metaDescription: { type: Type.STRING },
                      outline: { type: Type.ARRAY, items: { type: Type.STRING } }
                    },
                    required: ["title", "keywords", "metaDescription", "outline"]
                  }
                },
                socialMedia: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      platform: { type: Type.STRING },
                      type: { type: Type.STRING },
                      topic: { type: Type.STRING },
                      hook: { type: Type.STRING },
                      caption: { type: Type.STRING },
                      hashtags: { type: Type.ARRAY, items: { type: Type.STRING } }
                    },
                    required: ["platform", "type", "topic", "hook", "caption", "hashtags"]
                  }
                },
                smsTemplates: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      targetGroup: { type: Type.STRING },
                      text: { type: Type.STRING }
                    },
                    required: ["targetGroup", "text"]
                  }
                },
                emails: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      subject: { type: Type.STRING },
                      body: { type: Type.STRING }
                    },
                    required: ["subject", "body"]
                  }
                }
              },
              required: ["seoArticles", "socialMedia", "smsTemplates", "emails"]
            },
            projections: {
              type: Type.OBJECT,
              properties: {
                expectedLeads: { type: Type.STRING },
                expectedConsultations: { type: Type.STRING },
                conversionRateEstimate: { type: Type.STRING }
              },
              required: ["expectedLeads", "expectedConsultations", "conversionRateEstimate"]
            },
            competitors: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  strategy: { type: Type.STRING },
                  strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                  weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                  differentiationSuggestion: { type: Type.STRING }
                },
                required: ["name", "strategy", "strengths", "weaknesses", "differentiationSuggestion"]
              }
            }
          },
          required: ["campaignName", "overview", "budgetAllocation", "actionPlan", "contentHub", "projections", "competitors"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("خروجی از هوش مصنوعی دریافت نشد.");
    }

    const parsedPlan = JSON.parse(text.trim());
    const sYear = startDate?.year || 1405;
    const sMonth = startDate?.month || "تیر";
    const sDay = startDate?.day || 16;
    parsedPlan.actionPlan = applyPreciseJalaliCalendar(parsedPlan.actionPlan, sYear, sMonth, sDay, duration);
    return res.json({ plan: parsedPlan });

  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    // Return a rich, dynamically generated fallback plan with a clear message
    const fallback = getFallbackPlan(service, jobOfferField, studyLevel, budget, duration, selectedChannels, startDate);
    return res.json({
      plan: fallback,
      warning: `خطا در برقراری ارتباط با هوش مصنوعی (${error.message || "مشکل نامشخص"}). برنامه بر اساس الگوهای هوشمند تاریخی جهانبان بارگذاری شد.`
    });
  }
});

// Dedicated Competitor Analysis Endpoint
app.post("/api/analyze-competitors", async (req, res) => {
  const { service, jobOfferField } = req.body;
  if (!service) {
    return res.status(400).json({ error: "نوع خدمت را ارسال کنید." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return res.json({ competitors: getFallbackCompetitors(service) });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const serviceLabel = service === "job_offer" 
      ? `جاب آفر آلمان (در حوزه تخصصی: ${jobOfferField === "it" ? "مهندسی فناوری اطلاعات" : jobOfferField === "electrical" ? "مهندسی برق" : jobOfferField === "mechanical" ? "مهندسی مکانیک" : jobOfferField === "civil" ? "مهندسی عمران" : "پیراپزشکی و پرستاری"})`
      : service === "study_europe" ? "تحصیل در اروپا"
      : service === "study_usa_canada" ? "تحصیل در آمریکا و کانادا"
      : "آوسبیلدونگ آلمان";

    const prompt = `
تو مشاور بازاریابی ارشد و استراتژیست رقابتی گروه شرکت‌های جهانبان هستی.
بر اساس خدمت انتخابی: "${serviceLabel}"، سه رقیب واقعی و اصلی در بازار مهاجرت ایران را تحلیل کن.
برای هر رقیب فیلدهای زیر را ارائه بده:
1. نام رقیب (Name)
2. استراتژی اصلی بازاریابی رقیب (Strategy)
3. حداقل ۳ نقطه قوت بازاریابی رقیب (Strengths)
4. حداقل ۳ نقطه ضعف بازاریابی رقیب (Weaknesses)
5. پیشنهاد تمایز و برتری جهانبان در مقایسه با این رقیب (Differentiation Suggestion)

پاسخ را دقیقاً به صورت JSON معتبر و منطبق بر ساختار زیر بدون هیچ توضیح اضافی برگردان:
{
  "competitors": [
    {
      "name": "نام رقیب واقعی (مثلا کوه نور، گو تو تی آر، آلمان پلاس، حامی مهاجر، کاربین، یوکن، ام آی پی، اپلای آکادمی متناسب با این خدمت)",
      "strategy": "استراتژی اصلی بازاریابی رقیب به زبان فارسی روان",
      "strengths": [
        "نقطه قوت ۱",
        "نقطه قوت ۲",
        "نقطه قوت ۳"
      ],
      "weaknesses": [
        "نقطه ضعف ۱",
        "نقطه ضعف ۲",
        "نقطه ضعف ۳"
      ],
      "differentiationSuggestion": "پیشنهاد مشخص جهانبان برای برتری بر این رقیب"
    }
  ]
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            competitors: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  strategy: { type: Type.STRING },
                  strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                  weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                  differentiationSuggestion: { type: Type.STRING }
                },
                required: ["name", "strategy", "strengths", "weaknesses", "differentiationSuggestion"]
              }
            }
          },
          required: ["competitors"]
        }
      }
    });

    if (response.text) {
      return res.json(JSON.parse(response.text.trim()));
    } else {
      throw new Error("No response text");
    }
  } catch (err: any) {
    console.error("Error in analyze-competitors:", err);
    return res.json({ competitors: getFallbackCompetitors(service) });
  }
});

// Serve static assets in production, Vite dev server in development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
