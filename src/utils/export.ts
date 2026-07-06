import * as XLSX from "xlsx";
import { MarketingPlan } from "../types";

export function exportToExcel(plan: MarketingPlan) {
  const wb = XLSX.utils.book_new();

  // Sheet 1: خلاصه کمپین و بودجه
  const summaryData = [
    ["عنوان کمپین", plan.campaignName],
    [],
    ["بخش اول: نمای کلی کمپین"],
    ["هدف کمپین", plan.overview.goal],
    ["پیام اصلی و شعار", plan.overview.primaryMessage],
    ["جامعه مخاطب هدف", plan.overview.targetAudience],
    [],
    ["شاخص‌های کلیدی عملکرد (KPIs)"],
    ...plan.overview.kpis.map((kpi, i) => [`KPI ${i + 1}`, kpi]),
    [],
    ["توزیع بودجه پیشنهادی"],
    ["کانال تبلیغاتی", "درصد تخصیص", "مبلغ تخصیص یافته (تومان)", "دلیل تخصیص"]
  ];

  plan.budgetAllocation.forEach(b => {
    summaryData.push([b.channel, `${b.percentage}%`, b.amountToman, b.reason]);
  });

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, wsSummary, "خلاصه و بودجه");

  // Sheet 2: تقویم اکشن پلن
  const actionPlanHeaders = [
    ["Jalali_Day (روز جلالی)", "Jalali_Date (تاریخ جلالی)", "Week (هفته)", "Weekday (روز هفته)", "Theme (موضوع اصلی)", "Subtheme (موضوع فرعی)", "Channel (کانال)", "SubChannel (ساب‌کانال)", "Weight (وزن)", "Notes (توضیحات و یادداشت‌ها)"]
  ];
  const actionPlanRows = plan.actionPlan.map((task, originalIndex) => {
    const jalaliDay = task.jalaliDay || (task.day ? parseInt(task.day.replace(/\D/g, "")) : 0) || (originalIndex + 1);
    const jalaliDate = task.jalaliDate || task.day || `روز ${jalaliDay}`;
    const week = task.week || Math.ceil(jalaliDay / 7) || 1;
    const weekday = task.weekday || (task.day ? task.day.split(" ")[0] : "شنبه");
    const theme = task.theme || task.taskTitle || "بدون عنوان";
    const subtheme = task.subtheme || task.taskDescription || "";
    const channel = task.channel || "سایر";
    const subChannel = task.subChannel || task.estimatedCost || "";
    const weight = task.weight || 1;
    const notes = task.notes || "";

    return [
      jalaliDay,
      jalaliDate,
      `هفته ${week}`,
      weekday,
      theme,
      subtheme,
      channel,
      subChannel,
      weight,
      notes
    ];
  });
  const wsActionPlan = XLSX.utils.aoa_to_sheet([...actionPlanHeaders, ...actionPlanRows]);
  XLSX.utils.book_append_sheet(wb, wsActionPlan, "تقویم اکشن پلن");

  // Sheet 3: محتوای متنی و کپی‌رایتینگ
  const contentData: any[][] = [
    ["--- بخش اول: مقالات سئو سایت ---"],
    ["عنوان مقاله", "کلمات کلیدی", "توضیحات متا", "سرفصل‌ها و رئوس مطالب"]
  ];

  plan.contentHub.seoArticles.forEach(art => {
    contentData.push([
      art.title,
      art.keywords.join("، "),
      art.metaDescription,
      art.outline.join(" -> ")
    ]);
  });

  contentData.push([], ["--- بخش دوم: محتوای شبکه‌های اجتماعی ---"]);
  contentData.push(["پلتفرم", "نوع محتوا", "موضوع", "قلاب (Hook)", "متن کپشن / سناریو", "هشتگ‌ها"]);
  
  plan.contentHub.socialMedia.forEach(post => {
    contentData.push([
      post.platform,
      post.type,
      post.topic,
      post.hook,
      post.caption,
      post.hashtags.join("، ")
    ]);
  });

  contentData.push([], ["--- بخش سوم: پیامک‌های انبوه هدفمند ---"]);
  contentData.push(["جامعه هدف", "متن پیامک پیشنهادی"]);
  
  plan.contentHub.smsTemplates.forEach(sms => {
    contentData.push([sms.targetGroup, sms.text]);
  });

  contentData.push([], ["--- بخش چهارم: ایمیل مارکتینگ ---"]);
  contentData.push(["موضوع ایمیل", "متن ایمیل پیشنهادی"]);
  
  plan.contentHub.emails.forEach(email => {
    contentData.push([email.subject, email.body]);
  });

  const wsContent = XLSX.utils.aoa_to_sheet(contentData);
  XLSX.utils.book_append_sheet(wb, wsContent, "محتوا و کپی‌رایتینگ");

  // Sheet 4: پیش‌بینی نتایج
  const projectionData = [
    ["شاخص‌های پیش‌بینی شده عملکرد کمپین"],
    [],
    ["تعداد لیدهای دریافتی تخمینی در ماه", plan.projections.expectedLeads],
    ["تعداد جلسات مشاوره رزرو شده نهایی", plan.projections.expectedConsultations],
    ["نرخ تبدیل تقریبی", plan.projections.conversionRateEstimate]
  ];
  const wsProjections = XLSX.utils.aoa_to_sheet(projectionData);
  XLSX.utils.book_append_sheet(wb, wsProjections, "پیش‌بینی نتایج");

  // Sheet 5: تحلیل هوشمند رقبا
  if (plan.competitors && plan.competitors.length > 0) {
    const competitorData = [
      ["تحلیل هوشمند رقبا و استراتژی تمایز جهانبان"],
      [],
      ["نام رقیب", "استراتژی اصلی رقیب", "نقاط قوت بازاریابی", "نقاط ضعف بازاریابی", "پیشنهاد جهانبان برای تمایز و برتری"]
    ];
    plan.competitors.forEach(comp => {
      competitorData.push([
        comp.name,
        comp.strategy,
        comp.strengths.join("\n"),
        comp.weaknesses.join("\n"),
        comp.differentiationSuggestion
      ]);
    });
    const wsCompetitors = XLSX.utils.aoa_to_sheet(competitorData);
    XLSX.utils.book_append_sheet(wb, wsCompetitors, "تحلیل رقبا");
  }

  // Write workbook and download
  XLSX.writeFile(wb, `${plan.campaignName}.xlsx`);
}
