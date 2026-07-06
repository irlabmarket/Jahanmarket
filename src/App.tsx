import React, { useState, useEffect } from "react";
import { 
  motion, 
  AnimatePresence 
} from "motion/react";
import { 
  Briefcase, 
  GraduationCap, 
  Search, 
  DollarSign, 
  Calendar, 
  Clock, 
  FileText, 
  MessageSquare, 
  Mail, 
  Video, 
  Share2, 
  TrendingUp, 
  Download, 
  Printer, 
  CheckCircle2, 
  AlertCircle, 
  Settings, 
  History, 
  Plus, 
  Trash2, 
  FileSpreadsheet, 
  Sparkles, 
  ChevronRight, 
  Send, 
  Globe, 
  Layers, 
  Users, 
  Copy, 
  BookOpen, 
  Award, 
  Check,
  Building,
  Menu,
  X,
  Eye,
  Sliders,
  RotateCcw,
  Sun,
  Moon,
  ClipboardCheck,
  CheckSquare,
  Square
} from "lucide-react";
import { exportToExcel } from "./utils/export";
import { MarketingPlan, PlanHistory } from "./types";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell
} from "recharts";

// Constant default services for Mahanban/Jahanban Group
const SERVICES = [
  {
    id: "job_offer",
    title: "جاب آفر آلمان",
    description: "ویژه مهندسین و کادر درمان جهت ورود مستقیم به بازار کار آلمان",
    icon: Briefcase,
    color: "from-blue-600 to-indigo-700",
    fields: [
      { id: "it", title: "مهندسی فناوری اطلاعات (IT & Software)" },
      { id: "electrical", title: "مهندسی برق و الکترونیک" },
      { id: "mechanical", title: "مهندسی مکانیک" },
      { id: "civil", title: "مهندسی عمران" },
      { id: "paramedical", title: "پیراپزشکی و پرستاری" }
    ]
  },
  {
    id: "ausbildung",
    title: "آوسبیلدونگ آلمان",
    description: "دوره‌های کارآموزی دوگانه فنی و حرفه‌ای همراه با حقوق ماهیانه",
    icon: Award,
    color: "from-amber-500 to-orange-600"
  },
  {
    id: "study_europe",
    title: "تحصیل در اروپا",
    description: "پذیرش تحصیلی از دانشگاه‌های معتبر اروپایی با امکان تحصیل رایگان",
    icon: GraduationCap,
    color: "from-emerald-500 to-teal-600"
  },
  {
    id: "study_usa_canada",
    title: "تحصیل در آمریکا و کانادا",
    description: "اخذ پذیرش و ویزای تحصیلی برای مقاطع عالی همراه با فاند و بورسیه",
    icon: Globe,
    color: "from-rose-500 to-pink-600"
  }
];

// Constant standard marketing channels
const AD_CHANNELS = [
  { id: "گوگل ادز", label: "گوگل ادز (تبلیغات کلیکی)", icon: Search, defaultPercent: 30, color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
  { id: "اینستاگرام", label: "اینستاگرام (ریلز، پست، استوری)", icon: MessageSquare, defaultPercent: 25, color: "text-pink-400 bg-pink-500/10 border-pink-500/20" },
  { id: "تلگرام", label: "تلگرام (کانال و گروه)", icon: Send, defaultPercent: 10, color: "text-sky-400 bg-sky-500/10 border-sky-500/20" },
  { id: "پنل پیامک هدفمند", label: "پنل پیامک انبوه", icon: FileText, defaultPercent: 10, color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
  { id: "سئو و تولید محتوای سایت", label: "سئو و وبلاگ وب‌سایت", icon: Globe, defaultPercent: 10, color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20" },
  { id: "یوتیوب", label: "یوتیوب (ویدیوهای معرفی)", icon: Video, defaultPercent: 5, color: "text-red-400 bg-red-500/10 border-red-500/20" },
  { id: "ایمیل مارکتینگ", label: "ایمیل مارکتینگ", icon: Mail, defaultPercent: 5, color: "text-purple-400 bg-purple-500/10 border-purple-500/20" },
  { id: "کمپین اینفلوئنسری", label: "تبلیغات اینفلوئنسری", icon: Users, defaultPercent: 5, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" }
];

interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  category: string;
  completed: boolean;
}

const DEFAULT_CHECKLIST: ChecklistItem[] = [
  {
    id: "utm",
    title: "بررسی صحت لینک‌های UTM",
    description: "بررسی دقیق ساختار لینک‌ها و پارامترهای utm_source، utm_medium و utm_campaign روی تمامی لینک‌های هدف در تبلیغات گوگل ادز، پیامک‌ها و بنرها جهت مانیتورینگ بیست‌وچهار ساعته رفتار کاربران در گوگل آنالیتیکس ۴ (GA4) جهانبان.",
    category: "فنی و آنالیتیکس",
    completed: false,
  },
  {
    id: "banners",
    title: "چک کردن بنرها و ویدیوهای گرافیکی کمپین",
    description: "بررسی نهایی تطابق رنگ‌های سازمانی برند جهانبان، عدم پیکسل‌شدگی طرح‌ها، صحت ابعاد استوری‌ها و هدرها، خوانا بودن شعارهای تبلیغاتی و عدم وجود غلط‌های املایی یا نگارشی در متن‌ها.",
    category: "محتوا و دیزاین",
    completed: false,
  },
  {
    id: "budget",
    title: "تأییدیه نهایی تخصیص بودجه پلتفرم‌ها",
    description: "تطبیق کامل مبالغ خروجی شبیه‌ساز با بودجه کل مصوب مدیر مارکتینگ جهانبان و کنترل سقف پرداختی روزانه در گوگل ادز یا هزینه‌های شارژ پنل‌های پیامکی برای پیشگیری از اتمام پیش از موعد بودجه.",
    category: "بودجه و مالی",
    completed: false,
  },
  {
    id: "lead_forms",
    title: "تست صحت و فعال بودن فرم‌ها و درگاه‌های لیدگیری",
    description: "ثبت لید آزمایشی در لندینگ پیج‌های JahanEdu و JahanJob، اطمینان از صحت انتقال اطلاعات به وب‌هوک CRM جهانبان، دریافت ایمیل/پیامک هشدار ثبت موفقیت‌آمیز فرم و هدایت به صفحه تشکر.",
    category: "فنی و سیستم‌ها",
    completed: false,
  },
  {
    id: "sales_ready",
    title: "آماده‌سازی تیم فروش و مشاوران (کال سنتر)",
    description: "توجیه کامل مشاوران بخش‌های مهاجرت تحصیلی (اروپا و کانادا)، کارشناسان جاب‌آفر آلمان و آوسبیلدونگ درباره آفرهای جدید، جزئیات کمپین فعلی و ضرورت تماس سریع (کمتر از ۱۵ دقیقه) با لیدهای گرم ورودی.",
    category: "فروش و هماهنگی",
    completed: false,
  },
  {
    id: "sms_test",
    title: "تست ارسال پیامک انبوه هوشمند",
    description: "تست ارسال خطوط خدماتی به شماره‌های نمونه جهت تضمین عبور از بلک‌لیست مخابرات و لود درست فیلدهای شخصی‌سازی‌شده و لینک‌های متناظر.",
    category: "محتوا و ارسال",
    completed: false,
  },
];

const MARKETING_OCCASIONS = [
  {
    id: "norouz",
    title: "جشنواره بهاره نوروز",
    date: "۱ فروردین",
    month: "فروردین",
    day: 1,
    serviceId: "job_offer",
    serviceTitle: "جاب آفر آلمان (فناوری اطلاعات و مهندسی)",
    angle: "کمپین «سال نو، کار جدید در آلمان»؛ شروع پروسه تاییدیه ZAB و جذب سریع با آفرهای تازه کارفرمایان آلمانی در ابتدای سال کاری.",
    badgeColor: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
  },
  {
    id: "ausbildung_diploma",
    title: "پایان امتحانات نهایی و نتایج کنکور",
    date: "۱۵ تیر",
    month: "تیر",
    day: 15,
    serviceId: "ausbildung",
    serviceTitle: "آوسبیلدونگ آلمان",
    angle: "کمپین «بدون کنکور؛ وارد بازار کار جهانی شو»؛ جذب فارغ‌التحصیلان جدید دیپلم و پیش‌دانشگاهی برای ورود مستقیم به کارآموزی با حقوق.",
    badgeColor: "bg-amber-500/10 text-amber-400 border-amber-500/20"
  },
  {
    id: "physician_day",
    title: "روز پزشک و داروساز",
    date: "۱ شهریور",
    month: "شهریور",
    day: 1,
    serviceId: "job_offer",
    fieldId: "paramedical",
    serviceTitle: "کادر درمان و پرستاری آلمان",
    angle: "کمپین «معادل‌سازی طلایی کادر درمان»؛ آغاز ویژه فرآیند ارزشیابی مدرک (Defizitbescheid) و هماهنگی سریع مصاحبه بیمارستان‌ها.",
    badgeColor: "bg-blue-500/10 text-blue-400 border-blue-500/20"
  },
  {
    id: "uni_start",
    title: "بازگشایی مدارس و دانشگاه‌ها",
    date: "۱ مهر",
    month: "مهر",
    day: 1,
    serviceId: "study_europe",
    serviceTitle: "تحصیل در اروپا",
    angle: "کمپین «پاییز طلایی اپلای»؛ آغاز فصل نگارش انگیزه‌نامه و مدارک پذیرش تحصیلی رایگان کشورهای ممتاز اروپایی برای ترم آتی.",
    badgeColor: "bg-teal-500/10 text-teal-400 border-teal-500/20"
  },
  {
    id: "student_day",
    title: "روز دانشجو",
    date: "۱۶ آذر",
    month: "آذر",
    day: 16,
    serviceId: "study_usa_canada",
    serviceTitle: "تحصیل در آمریکا و کانادا",
    angle: "جشنواره روز دانشجو؛ تخفیف ویژه پکیج نگارش انگیزه‌نامه (SOP) و رزومه آکادمیک جهت اخذ فاند و بورسیه‌های طلایی دکتری و ارشد.",
    badgeColor: "bg-rose-500/10 text-rose-400 border-rose-500/20"
  },
  {
    id: "black_friday",
    title: "بلک فرایدی و ددلاین دسامبر",
    date: "۷ آذر",
    month: "آذر",
    day: 7,
    serviceId: "study_usa_canada",
    serviceTitle: "تحصیل در آمریکا و کانادا",
    angle: "کمپین «شمارش معکوس ددلاین‌ها»؛ سرعت‌بخشی به ارسال نهایی مدارک و مکاتبه ضربتی با اساتید دانشگاه‌های کانادا و آمریکا.",
    badgeColor: "bg-purple-500/10 text-purple-400 border-purple-500/20"
  },
  {
    id: "nurse_day",
    title: "روز پرستار",
    date: "۲۸ آذر",
    month: "آذر",
    day: 28,
    serviceId: "job_offer",
    fieldId: "paramedical",
    serviceTitle: "پرستاری آلمان",
    angle: "کمپین «فرشتگان سلامت جهانبان»؛ پذیرش و اعزام تضمینی پرستاران با پشتیبانی کامل مالی زبان آلمانی در ایالت باواریا.",
    badgeColor: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20"
  },
  {
    id: "engineer_day",
    title: "روز مهندس",
    date: "۵ اسفند",
    month: "اسفند",
    day: 5,
    serviceId: "job_offer",
    fieldId: "it",
    serviceTitle: "جاب آفر مهندسان (برق، عمران، IT، مکانیک)",
    angle: "کمپین «مهندسان در صنعت پیشرو آلمان»؛ ارزیابی رایگان فنی شانس قبولی پرونده‌های رشته‌های چهارگانه مهندسی در آلمان.",
    badgeColor: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20"
  }
];

export default function App() {
  const [selectedService, setSelectedService] = useState("job_offer");
  const [selectedJobField, setSelectedJobField] = useState("it");
  const [studyLevel, setStudyLevel] = useState<"bachelor" | "master" | "phd_postdoc">("master");
  const [budgetAmount, setBudgetAmount] = useState(70); // Default 70 Million Tomans
  const [durationMonths, setDurationMonths] = useState("1"); // 1 month default
  const [startYear, setStartYear] = useState("1405");
  const [startMonth, setStartMonth] = useState("تیر");
  const [startDay, setStartDay] = useState(16);

  const getDurationLabel = (dur: string) => {
    if (dur === "daily") return "روزانه";
    if (dur === "weekly") return "هفتگی";
    if (dur === "two_weeks") return "دو هفته";
    if (dur === "1") return "۱ ماهه";
    if (dur === "3") return "۳ ماهه";
    if (dur === "6") return "۶ ماهه";
    return `${dur} ماه`;
  };

  const [channels, setChannels] = useState<string[]>(AD_CHANNELS.map(c => c.id));
  
  // App state
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<MarketingPlan | null>(null);
  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [history, setHistory] = useState<PlanHistory[]>([]);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "calendar" | "content" | "kpis" | "competitors" | "checklist">("overview");
  const [activeContentSubTab, setActiveContentSubTab] = useState<"articles" | "social" | "sms" | "emails">("articles");
  const [selectedCalendarWeek, setSelectedCalendarWeek] = useState<number>(0); // 0 means show all
  const [calendarSearchTerm, setCalendarSearchTerm] = useState("");
  const [historySidebarOpen, setHistorySidebarOpen] = useState(false);
  const [simulatedBudgets, setSimulatedBudgets] = useState<Record<string, number>>({});

  const [checklist, setChecklist] = useState<ChecklistItem[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("jahanban_checklist");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error("Error parsing checklist:", e);
        }
      }
    }
    return DEFAULT_CHECKLIST;
  });

  useEffect(() => {
    localStorage.setItem("jahanban_checklist", JSON.stringify(checklist));
  }, [checklist]);

  const [theme, setTheme] = useState<"dark" | "light">(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("jahanban_theme");
      return (saved as "dark" | "light") || "dark";
    }
    return "dark";
  });

  useEffect(() => {
    localStorage.setItem("jahanban_theme", theme);
    if (theme === "light") {
      document.documentElement.classList.add("light");
    } else {
      document.documentElement.classList.remove("light");
    }
  }, [theme]);

  const [competitorLine, setCompetitorLine] = useState<"europe" | "usa_canada" | "phd" | "ausbildung" | "job_offer">("europe");

  // Initialize simulated budgets whenever plan or global budget changes
  useEffect(() => {
    if (plan && plan.budgetAllocation) {
      const initialBudgets: Record<string, number> = {};
      plan.budgetAllocation.forEach(b => {
        initialBudgets[b.channel] = Math.round((b.percentage / 100) * budgetAmount * 10) / 10;
      });
      setSimulatedBudgets(initialBudgets);
    } else {
      setSimulatedBudgets({});
    }
  }, [plan, budgetAmount]);

  // Load history from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem("jahanban_marketing_history");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Error loading history:", e);
      }
    }
  }, []);

  // Save history helper
  const saveToHistoryList = (newPlan: MarketingPlan) => {
    const item: PlanHistory = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleDateString("fa-IR", { hour: "2-digit", minute: "2-digit" }),
      service: selectedService,
      jobOfferField: selectedService === "job_offer" ? selectedJobField : undefined,
      studyLevel: selectedService.startsWith("study") ? studyLevel : undefined,
      budget: `${budgetAmount} میلیون تومان`,
      duration: getDurationLabel(durationMonths),
      plan: newPlan
    };
    const updated = [item, ...history];
    setHistory(updated);
    localStorage.setItem("jahanban_marketing_history", JSON.stringify(updated));
  };

  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = history.filter(item => item.id !== id);
    setHistory(updated);
    localStorage.setItem("jahanban_marketing_history", JSON.stringify(updated));
  };

  // Trigger API Generation
  const handleGenerate = async () => {
    setLoading(true);
    setWarningMsg(null);
    try {
      const res = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service: selectedService,
          jobOfferField: selectedService === "job_offer" ? selectedJobField : undefined,
          studyLevel: selectedService.startsWith("study") ? studyLevel : undefined,
          budget: `${budgetAmount} میلیون تومان`,
          duration: durationMonths,
          selectedChannels: channels,
          startDate: { year: parseInt(startYear), month: startMonth, day: startDay }
        })
      });

      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }

      setPlan(data.plan);
      if (data.warning) {
        setWarningMsg(data.warning);
      }
      saveToHistoryList(data.plan);
      setActiveTab("overview");
    } catch (err: any) {
      console.error("Error generating plan:", err);
      setWarningMsg("خطا در ارتباط با سرور یا هوش مصنوعی. لطفاً دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  };

  // Clipboard copier
  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Update note/comment on individual task items
  const handleUpdateNote = (taskIdx: number, newNote: string) => {
    if (!plan) return;
    const updatedActionPlan = [...plan.actionPlan];
    updatedActionPlan[taskIdx] = {
      ...updatedActionPlan[taskIdx],
      notes: newNote
    };
    setPlan({
      ...plan,
      actionPlan: updatedActionPlan
    });
  };

  // Smart pre-calculated budget distribution for preview
  const getBudgetBreakdownPreview = () => {
    if (channels.length === 0) return [];
    let remainingPercent = 100;
    const items = AD_CHANNELS.filter(c => channels.includes(c.id));
    
    return items.map((item, idx) => {
      let pct = 0;
      if (idx === items.length - 1) {
        pct = remainingPercent;
      } else {
        pct = Math.round((item.defaultPercent / AD_CHANNELS.reduce((acc, c) => acc + (channels.includes(c.id) ? c.defaultPercent : 0), 0)) * 100);
        remainingPercent -= pct;
      }
      const amt = (budgetAmount * 1000000 * pct / 100).toLocaleString("fa-IR");
      return {
        name: item.id,
        percent: pct,
        amount: amt,
        color: item.color
      };
    });
  };

  const budgetBreakdown = getBudgetBreakdownPreview();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased">
      {/* HEADER SECTION */}
      <header className="no-print border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-40 px-4 py-3 lg:px-8 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/20">
            <Building className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg lg:text-xl font-bold tracking-tight bg-gradient-to-r from-blue-400 via-indigo-200 to-white bg-clip-text text-transparent">
                سامانه مدیریت مارکتینگ جهانبان
              </h1>
              <span className="hidden md:inline text-xs px-2 py-0.5 bg-slate-800 text-blue-400 rounded-full border border-blue-500/20">
                هوشمند AI
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block mt-0.5 font-light">
              برنامه‌ریزی خودکار، اکشن‌پلن‌های ماهانه و تولید محتوای مهاجرت - گروه شرکت‌های جهانبان
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Active Campaign indicator */}
          <div className="hidden lg:flex items-center gap-2 text-xs bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700/50">
            <Clock className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span className="text-slate-300">برنامه‌ریزی برای سال:</span>
            <span className="font-bold text-emerald-400">۱۴۰۵ - ۱۴۰۴</span>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(prev => prev === "dark" ? "light" : "dark")}
            className="flex items-center justify-center p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/60 shadow transition-colors cursor-pointer"
            title={theme === "dark" ? "تغییر به تم روشن" : "تغییر به تم تاریک"}
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400 animate-spin-slow" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-400" />
            )}
          </button>

          {/* History Toggle */}
          <button
            onClick={() => setHistorySidebarOpen(!historySidebarOpen)}
            className="flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-lg transition-colors border border-slate-700/60 shadow"
            id="history-btn"
          >
            <History className="w-4 h-4" />
            <span>تاریخچه طرح‌ها ({history.length})</span>
          </button>
        </div>
      </header>

      {/* PERSISTENT HISTORY SIDEBAR (Drawer) */}
      <AnimatePresence>
        {historySidebarOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setHistorySidebarOpen(false)}
              className="fixed inset-0 bg-black z-45 no-print"
            />
            {/* Sidebar content */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 w-full sm:w-96 bg-slate-900 border-l border-slate-800 p-6 z-50 overflow-y-auto no-print"
            >
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                  <History className="w-5 h-5 text-blue-400" />
                  <h3 className="text-md font-bold text-slate-100">طرح‌های ذخیره‌شده گذشته</h3>
                </div>
                <button 
                  onClick={() => setHistorySidebarOpen(false)}
                  className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {history.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <AlertCircle className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">هیچ برنامه‌ای ذخیره نشده است.</p>
                  <p className="text-xs mt-1">با تولید اولین برنامه، سوابق در اینجا ثبت می‌شود.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {history.map((item) => {
                    const svc = SERVICES.find(s => s.id === item.service);
                    return (
                      <div
                        key={item.id}
                        onClick={() => {
                          setPlan(item.plan);
                          setSelectedService(item.service);
                          if (item.jobOfferField) setSelectedJobField(item.jobOfferField);
                          if (item.studyLevel) setStudyLevel(item.studyLevel as any);
                          setBudgetAmount(Number(item.budget.replace(/\D/g, "")));
                          setDurationMonths(item.duration.replace(/\D/g, ""));
                          setHistorySidebarOpen(false);
                          setActiveTab("overview");
                        }}
                        className="p-3.5 bg-slate-800/50 hover:bg-slate-800 rounded-xl border border-slate-700/40 cursor-pointer transition-all hover:scale-[1.02] relative group"
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <span className="text-[10px] text-slate-400 block mb-1">{item.timestamp}</span>
                            <h4 className="text-sm font-semibold text-blue-400 group-hover:text-blue-300">
                              {item.plan.campaignName.replace("کمپین جامع مارکتینگ ", "")}
                            </h4>
                          </div>
                          <button
                            onClick={(e) => deleteHistoryItem(item.id, e)}
                            className="p-1 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors opacity-0 group-hover:opacity-100"
                            title="حذف از تاریخچه"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center gap-4 mt-3 pt-2.5 border-t border-slate-700/30 text-xs text-slate-400 font-light">
                          <span className="flex items-center gap-1">
                            <DollarSign className="w-3.5 h-3.5 text-amber-500" />
                            بودجه: {item.budget}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-indigo-400" />
                            مدت: {item.duration}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* CORE WORKSPACE */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 lg:p-8 grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: SETUP & DYNAMIC CONFIG (Width: 4/12) */}
        <section className="no-print xl:col-span-4 space-y-6">
          <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-5 lg:p-6 shadow-xl shadow-black/40">
            <div className="flex items-center gap-2 mb-5">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <h2 className="text-md font-bold text-slate-100">تنظیمات کمپین مارکتینگ</h2>
            </div>

            {/* SERVICE SELECTION */}
            <div className="space-y-2 mb-5">
              <label className="text-xs text-slate-400 block font-semibold">نوع خدمت اصلی:</label>
              <div className="grid grid-cols-1 gap-2">
                {SERVICES.map((svc) => {
                  const SvcIcon = svc.icon;
                  const isSelected = selectedService === svc.id;
                  return (
                    <button
                      key={svc.id}
                      onClick={() => setSelectedService(svc.id)}
                      className={`flex items-start gap-3 p-3 rounded-xl border text-right transition-all cursor-pointer ${
                        isSelected 
                          ? "bg-slate-800/90 border-blue-500/50 shadow-md shadow-blue-500/5" 
                          : "bg-slate-900/50 border-slate-800 hover:border-slate-700 hover:bg-slate-800/30"
                      }`}
                    >
                      <div className={`p-2 rounded-lg bg-gradient-to-tr ${svc.color} text-white`}>
                        <SvcIcon className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <span className={`text-sm font-semibold block ${isSelected ? "text-blue-400" : "text-slate-200"}`}>
                          {svc.title}
                        </span>
                        <span className="text-[11px] text-slate-400 font-light mt-0.5 block leading-normal">
                          {svc.description}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* DYNAMIC FIELD SELECTION (Only for Germany Job Offer) */}
            <AnimatePresence mode="wait">
              {selectedService === "job_offer" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-2 mb-5 border-t border-slate-800/60 pt-4"
                >
                  <label className="text-xs text-slate-400 block font-semibold">رشته تخصصی جاب آفر:</label>
                  <div className="grid grid-cols-2 gap-2">
                    {SERVICES[0].fields?.map((field) => (
                      <button
                        key={field.id}
                        onClick={() => setSelectedJobField(field.id)}
                        className={`p-2.5 rounded-lg border text-xs text-center transition-all cursor-pointer font-medium ${
                          selectedJobField === field.id
                            ? "bg-blue-600/10 border-blue-500/60 text-blue-400 shadow-sm"
                            : "bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-400"
                        }`}
                      >
                        {field.title}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* DYNAMIC STUDY LEVEL SELECTION */}
            <AnimatePresence mode="wait">
              {(selectedService === "study_europe" || selectedService === "study_usa_canada") && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-2.5 mb-5 border-t border-slate-800/60 pt-4"
                >
                  <div className="flex justify-between items-center">
                    <label className="text-xs text-slate-400 block font-semibold">مقطع تحصیلی و پرسونای هدف:</label>
                    <span className="text-[10px] text-blue-400 font-light bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/20">تغییر خودکار کانال‌ها</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { 
                        id: "bachelor", 
                        title: "کارشناسی (Bachelor)", 
                        persona: "سن ۱۸-۲۵ سال • تصمیم‌گیرنده اصلی و پرداخت‌کننده: والدین • رفتار: حضور بالا در اینستاگرام، اثربخشی عالی پیامک برای والدین",
                        recommendedChannels: ["گوگل ادز", "اینستاگرام", "پنل پیامک هدفمند", "سئو و تولید محتوای سایت", "کمپین اینفلوئنسری"]
                      },
                      { 
                        id: "master", 
                        title: "کارشناسی ارشد (Master)", 
                        persona: "سن ۲۵-۳۵ سال • دارای مدرک لیسانس، سطح زبان بالا و سابقه کار • خود متقاضی تصمیم‌گیر است • رفتار: لینکدین، یوتیوب، سرچ دقیق و هوش مصنوعی",
                        recommendedChannels: ["گوگل ادز", "اینستاگرام", "تلگرام", "سئو و تولید محتوای سایت", "یوتیوب", "ایمیل مارکتینگ"]
                      },
                      { 
                        id: "phd_postdoc", 
                        title: "دکتری و پسادکتری (PhD / Postdoc)", 
                        persona: "سن ۲۸-۴۰+ سال • رزومه علمی قوی، نیازمند فاند/بورسیه، مکاتبه با اساتید • رفتار: لینکدین فعال، گوگل ادز بسیار هدفمند، ایمیل و واتس‌اپ مستقیم",
                        recommendedChannels: ["گوگل ادز", "سئو و تولید محتوای سایت", "ایمیل مارکتینگ", "کمپین اینفلوئنسری", "تلگرام"]
                      }
                    ].map((level) => {
                      const isSelected = studyLevel === level.id;
                      return (
                        <button
                          key={level.id}
                          onClick={() => {
                            setStudyLevel(level.id as any);
                            setChannels(level.recommendedChannels);
                          }}
                          className={`flex flex-col items-start p-3 rounded-xl border text-right transition-all cursor-pointer ${
                            isSelected
                              ? "bg-emerald-600/10 border-emerald-500/50 shadow-md shadow-emerald-500/5 text-emerald-300"
                              : "bg-slate-900 border-slate-800 hover:border-slate-700 hover:bg-slate-800/30 text-slate-300"
                          }`}
                        >
                          <span className={`text-xs font-semibold ${isSelected ? "text-emerald-400" : "text-slate-200"}`}>
                            {level.title}
                          </span>
                          <span className="text-[10px] text-slate-400 font-light mt-1 leading-normal">
                            {level.persona}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* BUDGET SELECTION (Steps of 10M) */}
            <div className="space-y-3 mb-5 border-t border-slate-800/60 pt-4">
              <div className="flex justify-between items-center">
                <label className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                  <DollarSign className="w-4 h-4 text-amber-500" />
                  بودجه تبلیغاتی ماهانه:
                </label>
                <div className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
                  {(budgetAmount * 1000000).toLocaleString("fa-IR")} تومان
                </div>
              </div>

              {/* Quick budget choices */}
              <div className="grid grid-cols-4 gap-1.5">
                {[20, 50, 100, 150].map((num) => (
                  <button
                    key={num}
                    onClick={() => setBudgetAmount(num)}
                    className={`p-1.5 rounded-lg border text-[11px] text-center transition-all cursor-pointer ${
                      budgetAmount === num
                        ? "bg-amber-500/20 border-amber-500/50 text-amber-300 font-bold"
                        : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    {num} میلیون
                  </button>
                ))}
              </div>

              {/* Custom step adjustments */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => setBudgetAmount(prev => Math.max(10, prev - 10))}
                  className="flex-1 p-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs text-slate-300 transition-all font-semibold"
                >
                  ۱۰ میلیون -
                </button>
                <button
                  onClick={() => setBudgetAmount(prev => Math.min(500, prev + 10))}
                  className="flex-1 p-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs text-slate-300 transition-all font-semibold"
                >
                  ۱۰ میلیون +
                </button>
              </div>
            </div>

            {/* DURATION SELECTION */}
            <div className="space-y-2 mb-5 border-t border-slate-800/60 pt-4">
              <label className="text-xs text-slate-400 block font-semibold flex items-center gap-1">
                <Clock className="w-4 h-4 text-indigo-400" />
                مدت زمان کمپین:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { val: "daily", label: "روزانه" },
                  { val: "weekly", label: "هفتگی" },
                  { val: "two_weeks", label: "دو هفته" },
                  { val: "1", label: "۱ ماهه" },
                  { val: "3", label: "۳ ماهه" },
                  { val: "6", label: "۶ ماهه" }
                ].map((item) => (
                  <button
                    key={item.val}
                    onClick={() => setDurationMonths(item.val)}
                    className={`p-2 rounded-lg border text-xs text-center transition-all cursor-pointer ${
                      durationMonths === item.val
                        ? "bg-indigo-600/20 border-indigo-500/60 text-indigo-400 font-bold shadow-sm"
                        : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* START DATE SELECTION */}
            <div className="space-y-2 mb-5 border-t border-slate-800/60 pt-4">
              <label id="campaign-start-label" className="text-xs text-slate-400 block font-semibold flex items-center gap-1 transition-all duration-300">
                <Calendar className="w-4 h-4 text-emerald-400" />
                تاریخ شروع کمپین (شمسی):
              </label>
              <div className="grid grid-cols-12 gap-1.5">
                {/* Year */}
                <div className="col-span-4">
                  <select
                    value={startYear}
                    onChange={(e) => setStartYear(e.target.value)}
                    className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-2 py-2 text-slate-100 outline-none focus:border-emerald-500/50 cursor-pointer"
                  >
                    <option value="1405">۱۴۰۵</option>
                    <option value="1406">۱۴۰۶</option>
                    <option value="1407">۱۴۰۷</option>
                  </select>
                </div>
                {/* Month */}
                <div className="col-span-5">
                  <select
                    value={startMonth}
                    onChange={(e) => setStartMonth(e.target.value)}
                    className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-2 py-2 text-slate-100 outline-none focus:border-emerald-500/50 cursor-pointer"
                  >
                    {[
                      "فروردین", "اردیبهشت", "خرداد",
                      "تیر", "مرداد", "شهریور",
                      "مهر", "آبان", "آذر",
                      "دی", "بهمن", "اسفند"
                    ].map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                {/* Day */}
                <div className="col-span-3">
                  <select
                    value={startDay}
                    onChange={(e) => setStartDay(parseInt(e.target.value))}
                    className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-2 py-2 text-slate-100 outline-none focus:border-emerald-500/50 cursor-pointer"
                  >
                    {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* CHANNELS SELECTION */}
            <div className="space-y-2 mb-6 border-t border-slate-800/60 pt-4">
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs text-slate-400 font-semibold block">کانال‌های بازاریابی فعال:</label>
                <button
                  onClick={() => {
                    if (channels.length === AD_CHANNELS.length) setChannels([]);
                    else setChannels(AD_CHANNELS.map(c => c.id));
                  }}
                  className="text-[10px] text-blue-400 hover:underline"
                >
                  {channels.length === AD_CHANNELS.length ? "غیرفعال‌سازی همه" : "انتخاب همه"}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[180px] overflow-y-auto pr-1">
                {AD_CHANNELS.map((ch) => {
                  const ChIcon = ch.icon;
                  const isChecked = channels.includes(ch.id);
                  return (
                    <button
                      key={ch.id}
                      onClick={() => {
                        if (isChecked) {
                          setChannels(channels.filter(c => c !== ch.id));
                        } else {
                          setChannels([...channels, ch.id]);
                        }
                      }}
                      className={`flex items-center gap-2 p-2 rounded-lg border text-right transition-all text-xs cursor-pointer ${
                        isChecked 
                          ? `${ch.color} font-medium` 
                          : "bg-slate-900 border-slate-800/70 text-slate-400 hover:border-slate-700"
                      }`}
                    >
                      <ChIcon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{ch.label.split(" ")[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* GENERATE BUTTON */}
            <button
              onClick={handleGenerate}
              disabled={loading || channels.length === 0}
              className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm tracking-wide flex items-center justify-center gap-2.5 transition-all shadow-lg ${
                loading || channels.length === 0
                  ? "bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed"
                  : "bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 text-white shadow-blue-500/15 hover:shadow-blue-500/25 active:scale-[0.98] cursor-pointer"
              }`}
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-slate-300 border-t-transparent rounded-full animate-spin" />
                  <span>در حال طراحی کمپین مارکتینگ با هوش مصنوعی...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                  <span>طراحی هوشمند اکشن‌پلن و کپی‌رایتینگ</span>
                </>
              )}
            </button>

            {/* RESET BUTTON */}
            <button
              onClick={() => {
                setSelectedService("job_offer");
                setSelectedJobField("it");
                setStudyLevel("master");
                setBudgetAmount(70);
                setDurationMonths("1");
                setChannels(AD_CHANNELS.map(c => c.id));
                setPlan(null);
                setWarningMsg(null);
                setSimulatedBudgets({});
              }}
              className="w-full mt-3 py-2.5 px-4 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/50 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-all text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>پاکسازی اطلاعات و شروع از نو</span>
            </button>
          </div>

          {/* DYNAMIC BUDGET ESTIMATOR PANEL */}
          <div className="bg-slate-900 border border-slate-800/70 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4.5 h-4.5 text-blue-400" />
              <h3 className="text-xs font-bold text-slate-200">پیش‌نمایش توزیع بودجه پیشنهادی</h3>
            </div>

            {budgetBreakdown.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">لطفاً حداقل یک کانال تبلیغاتی را انتخاب کنید.</p>
            ) : (
              <div className="space-y-3">
                {budgetBreakdown.map((item, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-300 font-medium">{item.name}</span>
                      <span className="text-slate-400 font-mono">({item.percent}%) <span className="text-blue-400 font-bold">{item.amount} تومان</span></span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-blue-500 to-indigo-500"
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* RIGHT COLUMN: WORKSPACE DASHBOARD (Width: 8/12) */}
        <section className="xl:col-span-8 flex flex-col min-h-[600px] bg-slate-900 border border-slate-800/80 rounded-2xl shadow-xl overflow-hidden">
          
          {/* TAB HEADERS */}
          {plan && (
            <div className="no-print border-b border-slate-800 bg-slate-900/40 p-4 flex flex-wrap justify-between items-center gap-4">
              <div className="flex bg-slate-950 p-1.5 rounded-xl border border-slate-800">
                {[
                  { id: "overview", label: "نمای کلی و استراتژی", icon: Layers },
                  { id: "calendar", label: "تقویم اکشن پلن", icon: Calendar },
                  { id: "content", label: "هاب تولید محتوا", icon: FileText },
                  { id: "kpis", label: "پیش‌بینی نتایج و گزارش", icon: TrendingUp },
                  { id: "competitors", label: "تحلیل هوشمند رقبا", icon: Eye },
                  { id: "checklist", label: "چک‌لیست نهایی‌سازی کمپین", icon: ClipboardCheck }
                ].map((tab) => {
                  const TabIcon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        isActive
                          ? "bg-slate-800 text-blue-400 shadow-sm"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <TabIcon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* ACTION UTILITIES (Excel, Print) */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => exportToExcel(plan)}
                  className="flex items-center gap-1 text-xs bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 px-3 py-2 rounded-lg border border-emerald-500/20 transition-colors shadow cursor-pointer font-bold"
                  title="دانلود فایل اکسل کامل"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>دانلود اکسل</span>
                </button>
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-lg border border-slate-700/60 transition-colors shadow cursor-pointer"
                  title="چاپ یا دریافت پی‌دی‌اف"
                >
                  <Printer className="w-4 h-4" />
                  <span>چاپ / PDF</span>
                </button>
              </div>
            </div>
          )}

          {/* WARNING OR INSTRUCTION BANNER */}
          {warningMsg && (
            <div className="no-print bg-amber-500/10 border-b border-amber-500/20 px-6 py-3.5 text-xs text-amber-400 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="leading-relaxed">{warningMsg}</p>
            </div>
          )}

          {/* DYNAMIC CONTENT CONTAINER */}
          <div className="flex-1 p-6 lg:p-8">
            <AnimatePresence mode="wait">
              {!plan ? (
                /* EMPTY STATE / INITIAL VIEW */
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="flex flex-col items-center justify-center text-center py-16 px-4 flex-1 h-full"
                >
                  <div className="w-20 h-20 bg-gradient-to-tr from-indigo-500/10 to-blue-500/10 rounded-2xl flex items-center justify-center mb-6 border border-slate-800 shadow-inner">
                    <Sparkles className="w-10 h-10 text-indigo-400 animate-pulse" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-100 mb-2">سامانه هوشمند مارکتینگ گروه جهانبان</h3>
                  <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed font-light mb-6">
                    به عنوان مدیر مارکتینگ گروه شرکت‌های جهانبان، خدمت مهاجرتی، بودجه و کانال‌های فعال خود را انتخاب کنید تا هوش مصنوعی بلافاصله برنامه اکشن‌پلن روزانه، مقالات سئو، نمونه محتواهای اینستاگرام، تلگرام، سناریوها و پیامک‌ها را برای شما به صورت کامل چیدمان کند.
                  </p>

                  {/* Highlight feature cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl w-full text-right mt-4">
                    <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800/60">
                      <Calendar className="w-5 h-5 text-blue-400 mb-2" />
                      <h4 className="text-xs font-bold text-slate-200 mb-1">تقویم اکشن پلن ماهانه</h4>
                      <p className="text-[11px] text-slate-400 leading-normal font-light">تولید تسک‌های روزانه با الگوبرداری مستقیم از شیت و استراتژی‌های جهانبان.</p>
                    </div>
                    <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800/60">
                      <FileText className="w-5 h-5 text-pink-400 mb-2" />
                      <h4 className="text-xs font-bold text-slate-200 mb-1">کپی‌رایتینگ و محتوای غنی</h4>
                      <p className="text-[11px] text-slate-400 leading-normal font-light">نگارش فوری مقالات سئو، کپشن‌ها، هشتگ‌ها، ایمیل‌ها و پیامک‌های هدفمند.</p>
                    </div>
                    <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800/60">
                      <FileSpreadsheet className="w-5 h-5 text-emerald-400 mb-2" />
                      <h4 className="text-xs font-bold text-slate-200 mb-1">خروجی اکسل و چاپ PDF</h4>
                      <p className="text-[11px] text-slate-400 leading-normal font-light">امکان دریافت آسان کل پکیج برنامه‌ریزی به صورت فایل شیت اکسل تفکیک شده یا چاپی.</p>
                    </div>
                  </div>

                  {/* Upcoming occasions guide for campaign selection */}
                  <div className="w-full max-w-2xl text-right mt-8 border-t border-slate-800/60 pt-6 space-y-4">
                    <div className="flex items-center gap-2 mb-1">
                      <Calendar className="w-4.5 h-4.5 text-blue-400" />
                      <h4 className="text-sm font-bold text-slate-100">مناسبت‌های طلایی پیش‌رو جهت لانچ کمپین‌های ویژه</h4>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed font-light">
                      این جدول به شما کمک می‌کند تا زمان ایده‌آل را برای آغاز کمپین هر یک از خدمات مهاجرتی گروه جهانبان بر اساس مناسبت‌های تاریخی، تحصیلی و فصلی انتخاب کنید. با کلیک بر روی دکمه <span className="text-blue-400 font-bold">«انتخاب این زمان»</span> در هر ردیف، تاریخ شروع و خدمت پیشنهادی بلافاصله در پنل تنظیمات سمت راست ست می‌شود:
                    </p>

                    <div className="overflow-x-auto border border-slate-800/80 rounded-xl bg-slate-950/40">
                      <table className="w-full text-right text-[11px] border-collapse">
                        <thead>
                          <tr className="bg-slate-950 border-b border-slate-800 text-slate-400">
                            <th className="py-2.5 px-3 font-bold">مناسبت کلیدی</th>
                            <th className="py-2.5 px-3 font-bold">تاریخ شمسی</th>
                            <th className="py-2.5 px-3 font-bold">خدمت پیشنهادی جهانبان</th>
                            <th className="py-2.5 px-3 font-bold">زاویه بازاریابی و شعار کمپین</th>
                            <th className="py-2.5 px-3 font-bold text-center">عملیات</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                          {MARKETING_OCCASIONS.map((occ) => (
                            <tr key={occ.id} className="hover:bg-slate-900/50 transition-colors">
                              <td className="py-3 px-3 font-semibold text-slate-200">{occ.title}</td>
                              <td className="py-3 px-3">
                                <span className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded-full font-mono text-[10px]">{occ.date}</span>
                              </td>
                              <td className="py-3 px-3 text-indigo-300 font-medium">{occ.serviceTitle}</td>
                              <td className="py-3 px-3 text-slate-400 leading-normal font-light max-w-[240px]">{occ.angle}</td>
                              <td className="py-3 px-3 text-center">
                                <button
                                  onClick={() => {
                                    setStartMonth(occ.month);
                                    setStartDay(occ.day);
                                    setSelectedService(occ.serviceId);
                                    if (occ.fieldId) {
                                      setSelectedJobField(occ.fieldId);
                                    }
                                    // Custom visual pulse/notification
                                    const banner = document.getElementById("campaign-start-label");
                                    if (banner) {
                                      banner.scrollIntoView({ behavior: "smooth" });
                                      banner.classList.add("animate-bounce");
                                      setTimeout(() => banner.classList.remove("animate-bounce"), 1500);
                                    }
                                  }}
                                  className="px-2 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded text-[10px] font-bold transition-all whitespace-nowrap cursor-pointer shadow-md"
                                >
                                  انتخاب این زمان
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              ) : (
                /* COMPLETED MARKETING PLAN PANEL */
                <motion.div
                  key={plan.campaignName}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-6 print:space-y-12"
                >
                  {/* PRINT-ONLY HEADER */}
                  <div className="hidden print:block text-center border-b pb-4 mb-6">
                    <h1 className="text-2xl font-bold">{plan.campaignName}</h1>
                    <p className="text-sm text-gray-500 mt-2">برنامه بازاریابی و اکشن‌پلن کمپین ماهانه گروه جهانبان</p>
                  </div>

                  {/* ACTIVE TAB 1: OVERVIEW & BUDGET ALLOCATION */}
                  {activeTab === "overview" && (
                    <div className="space-y-6">
                      {/* Campaign Name Card */}
                      <div className="p-6 bg-gradient-to-l from-slate-900 to-indigo-950 border border-indigo-500/10 rounded-2xl shadow-md">
                        <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-2">
                          <Layers className="w-4 h-4" />
                          <span>عنوان کمپین مارکتینگ فعال</span>
                        </div>
                        <h2 className="text-lg lg:text-xl font-bold text-slate-100">{plan.campaignName}</h2>
                      </div>

                      {/* Goal, Message, Persona Bento Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-5 bg-slate-950 rounded-xl border border-slate-800 print-card">
                          <h4 className="text-xs font-bold text-blue-400 flex items-center gap-1.5 mb-2.5">
                            <TrendingUp className="w-4 h-4" />
                            هدف نهایی کمپین:
                          </h4>
                          <p className="text-xs text-slate-300 leading-relaxed font-light">{plan.overview.goal}</p>
                        </div>
                        <div className="p-5 bg-slate-950 rounded-xl border border-slate-800 print-card">
                          <h4 className="text-xs font-bold text-pink-400 flex items-center gap-1.5 mb-2.5">
                            <MessageSquare className="w-4 h-4" />
                            پیام کلیدی و شعار:
                          </h4>
                          <p className="text-xs text-slate-300 leading-relaxed font-light">{plan.overview.primaryMessage}</p>
                        </div>
                        <div className="p-5 bg-slate-950 rounded-xl border border-slate-800 print-card md:col-span-2">
                          <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 mb-2.5">
                            <Users className="w-4 h-4" />
                            جامعه مخاطب هدف و پرسونا:
                          </h4>
                          <p className="text-xs text-slate-300 leading-relaxed font-light">{plan.overview.targetAudience}</p>
                        </div>
                      </div>

                      {/* KPIs and Budget Allocations */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-slate-800/80">
                        {/* KPIs List */}
                        <div className="lg:col-span-5 space-y-3">
                          <h4 className="text-xs font-bold text-slate-200">شاخص‌های ارزیابی کلیدی (KPIs)</h4>
                          <div className="space-y-2">
                            {plan.overview.kpis.map((kpi, idx) => (
                              <div key={idx} className="flex items-start gap-2 p-2.5 bg-slate-950 rounded-lg border border-slate-800/60 print-card text-xs text-slate-300 font-light">
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                <span>{kpi}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Budget allocation chart & list */}
                        <div className="lg:col-span-7 space-y-3">
                          <h4 className="text-xs font-bold text-slate-200">جزئیات و دلایل تخصیص بودجه کانال‌ها</h4>
                          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                            {plan.budgetAllocation.map((b, idx) => (
                              <div key={idx} className="p-3 bg-slate-950 rounded-xl border border-slate-800 print-card space-y-2">
                                <div className="flex justify-between items-center text-xs">
                                  <span className="font-bold text-slate-200">{b.channel}</span>
                                  <div className="flex items-center gap-2">
                                    <span className="px-2 py-0.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 rounded-full font-mono font-bold">{b.percentage}%</span>
                                    <span className="text-amber-400 font-bold font-mono">{b.amountToman}</span>
                                  </div>
                                </div>
                                <p className="text-[11px] text-slate-400 font-light leading-relaxed">{b.reason}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Upcoming occasions reference within the active campaign overview */}
                      <div className="p-5 bg-slate-950 rounded-xl border border-slate-800/80 print:hidden space-y-3">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-emerald-400" />
                          <h4 className="text-xs font-bold text-slate-200">بررسی مناسبت‌های پیش‌رو جهت همراستایی با کمپین‌های آتی</h4>
                        </div>
                        <p className="text-[11px] text-slate-400 font-light leading-relaxed">
                          با استفاده از مناسبت‌های طلایی تقویم زیر، می‌توانید کمپین فعال فعلی را با رویداد بعدی همراستا کرده یا طرح جدیدی بر اساس زمان مناسبت بعدی لانچ کنید:
                        </p>
                        <div className="overflow-x-auto border border-slate-800/60 rounded-xl bg-slate-900/20">
                          <table className="w-full text-right text-[10px] border-collapse">
                            <thead>
                              <tr className="bg-slate-950 border-b border-slate-800 text-slate-400">
                                <th className="py-2 px-3 font-bold">مناسبت کلیدی</th>
                                <th className="py-2 px-3 font-bold">تاریخ شمسی</th>
                                <th className="py-2 px-3 font-bold">خدمت پیشنهادی جهانبان</th>
                                <th className="py-2 px-3 font-bold">زاویه بازاریابی کمپین</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/40">
                              {MARKETING_OCCASIONS.map((occ) => (
                                <tr key={occ.id} className="hover:bg-slate-950/20 transition-colors">
                                  <td className="py-2.5 px-3 font-semibold text-slate-300">{occ.title}</td>
                                  <td className="py-2.5 px-3">
                                    <span className="px-1.5 py-0.5 bg-slate-800 text-slate-400 rounded font-mono text-[9px]">{occ.date}</span>
                                  </td>
                                  <td className="py-2.5 px-3 text-indigo-400 font-medium">{occ.serviceTitle}</td>
                                  <td className="py-2.5 px-3 text-slate-400 leading-normal font-light">{occ.angle}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ACTIVE TAB 2: ACTION PLAN CALENDAR */}
                  {activeTab === "calendar" && (
                    <div className="space-y-6">
                      <div className="no-print flex flex-col md:flex-row md:justify-between md:items-center gap-4 border-b border-slate-800/80 pb-4">
                        <div className="space-y-1">
                          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-blue-400" />
                            تقویم اجرایی بازاریابی و اکشن‌پلن روزانه
                          </h3>
                          <p className="text-xs text-slate-400 font-light">طرح‌ریزی دقیق ۳۱ روزه بر اساس کانال‌ها و موضوعات انتخابی (با قابلیت ویرایش و شخصی‌سازی یادداشت‌ها)</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          {/* Search bar */}
                          <div className="relative">
                            <Search className="w-3.5 h-3.5 text-slate-500 absolute right-3 top-2.5" />
                            <input
                              type="text"
                              value={calendarSearchTerm}
                              onChange={(e) => setCalendarSearchTerm(e.target.value)}
                              placeholder="جستجو در موضوع، کانال یا روز..."
                              className="w-48 sm:w-64 pl-3 pr-9 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all font-light"
                            />
                          </div>

                          {/* Week filter buttons */}
                          <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800">
                            {[0, 1, 2, 3, 4].map((wk) => (
                              <button
                                key={wk}
                                onClick={() => setSelectedCalendarWeek(wk)}
                                className={`px-2.5 py-1 rounded-md text-xs transition-all cursor-pointer ${
                                  selectedCalendarWeek === wk
                                    ? "bg-blue-600 text-white font-bold"
                                    : "text-slate-400 hover:text-slate-200"
                                }`}
                              >
                                {wk === 0 ? "همه روزها" : `هفته ${wk}`}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Spreadsheet-like Table view */}
                      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/40 shadow-inner">
                        <table className="w-full text-right border-collapse text-xs">
                          <thead>
                            <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-300 font-bold">
                              <th className="p-3 text-center border-l border-slate-800 w-12 font-mono">روز</th>
                              <th className="p-3 border-l border-slate-800 w-28">تاریخ جلالی</th>
                              <th className="p-3 border-l border-slate-800 w-16 text-center">هفته</th>
                              <th className="p-3 border-l border-slate-800 w-20 text-center">روز هفته</th>
                              <th className="p-3 border-l border-slate-800">موضوع اصلی (Theme)</th>
                              <th className="p-3 border-l border-slate-800">موضوع فرعی (Subtheme)</th>
                              <th className="p-3 border-l border-slate-800 w-24 text-center">کانال</th>
                              <th className="p-3 border-l border-slate-800 w-24 text-center">ساب‌کانال</th>
                              <th className="p-3 border-l border-slate-800 w-14 text-center font-mono">وزن</th>
                              <th className="p-3 min-w-[180px]">یادداشت‌های مدیر مارکتینگ (قابل ویرایش ✍️)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/60">
                            {plan.actionPlan
                              .map((task, originalIndex) => {
                                // Normalize fields for legacy compatibility
                                const jalaliDay = task.jalaliDay || (task.day ? parseInt(task.day.replace(/\D/g, "")) : 0) || (originalIndex + 1);
                                const jalaliDate = task.jalaliDate || task.day || `روز ${jalaliDay}`;
                                const week = task.week || Math.ceil(jalaliDay / 7) || 1;
                                const weekday = task.weekday || (task.day ? task.day.split(" ")[0] : "شنبه");
                                const theme = task.theme || task.taskTitle || "بدون عنوان";
                                const subtheme = task.subtheme || task.taskDescription || "توضیحی ثبت نشده است";
                                const channel = task.channel || "سایر";
                                const subChannel = task.subChannel || task.estimatedCost || "عادی";
                                const weight = task.weight || 1;
                                const notes = task.notes || "";

                                return {
                                  originalIndex,
                                  jalaliDay,
                                  jalaliDate,
                                  week,
                                  weekday,
                                  theme,
                                  subtheme,
                                  channel,
                                  subChannel,
                                  weight,
                                  notes
                                };
                              })
                              .filter((normalizedTask) => {
                                // Week filter
                                if (selectedCalendarWeek !== 0 && normalizedTask.week !== selectedCalendarWeek) {
                                  return false;
                                }
                                // Search term filter
                                if (calendarSearchTerm.trim()) {
                                  const search = calendarSearchTerm.toLowerCase();
                                  const matchStr = `${normalizedTask.jalaliDay} ${normalizedTask.jalaliDate} ${normalizedTask.weekday} ${normalizedTask.theme} ${normalizedTask.subtheme} ${normalizedTask.channel} ${normalizedTask.subChannel} ${normalizedTask.notes}`.toLowerCase();
                                  return matchStr.includes(search);
                                }
                                return true;
                              })
                              .map((normalizedTask) => {
                                const isSpecialDay = normalizedTask.weekday.includes("سه‌شنبه") || normalizedTask.weekday.includes("شنبه");
                                return (
                                  <tr
                                    key={normalizedTask.originalIndex}
                                    className={`transition-colors duration-150 hover:bg-slate-900/40 ${
                                      isSpecialDay ? "bg-slate-900/10" : ""
                                    }`}
                                  >
                                    <td className="p-2.5 text-center border-l border-slate-800 font-mono font-bold text-blue-400 bg-slate-900/20">{normalizedTask.jalaliDay}</td>
                                    <td className="p-2.5 border-l border-slate-800 text-slate-300 font-medium">{normalizedTask.jalaliDate}</td>
                                    <td className="p-2.5 border-l border-slate-800 text-center text-slate-400">هفته {normalizedTask.week}</td>
                                    <td className="p-2.5 border-l border-slate-800 text-center text-slate-300 font-light">{normalizedTask.weekday}</td>
                                    <td className="p-2.5 border-l border-slate-800 text-slate-100 font-bold">{normalizedTask.theme}</td>
                                    <td className="p-2.5 border-l border-slate-800 text-slate-400 font-light leading-relaxed max-w-xs truncate" title={normalizedTask.subtheme}>{normalizedTask.subtheme}</td>
                                    <td className="p-2.5 border-l border-slate-800 text-center">
                                      <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 text-[10px] font-semibold">{normalizedTask.channel}</span>
                                    </td>
                                    <td className="p-2.5 border-l border-slate-800 text-center">
                                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 text-[10px] font-mono">{normalizedTask.subChannel}</span>
                                    </td>
                                    <td className="p-2.5 border-l border-slate-800 text-center font-mono text-amber-400 font-bold">{normalizedTask.weight}</td>
                                    <td className="p-1.5">
                                      <input
                                        type="text"
                                        value={normalizedTask.notes}
                                        onChange={(e) => handleUpdateNote(normalizedTask.originalIndex, e.target.value)}
                                        placeholder="افزودن یادداشت یا یادآوری اقدام..."
                                        className="w-full px-2 py-1 bg-slate-900/60 border border-transparent hover:border-slate-800 focus:border-blue-500/50 rounded text-[11px] text-slate-200 placeholder-slate-700 focus:outline-none transition-all font-light"
                                      />
                                    </td>
                                  </tr>
                                );
                              })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* ACTIVE TAB 3: CONTENT HUB & COPYWRITING */}
                  {activeTab === "content" && (
                    <div className="space-y-6">
                      {/* Copywriting category selectors */}
                      <div className="no-print flex border-b border-slate-800">
                        {[
                          { id: "articles", label: "مقالات وب‌سایت (SEO)", icon: Globe },
                          { id: "social", label: "شبکه‌های اجتماعی", icon: MessageSquare },
                          { id: "sms", label: "پیامک‌های تبلیغاتی", icon: FileText },
                          { id: "emails", label: "ایمیل مارکتینگ", icon: Mail }
                        ].map((subTab) => {
                          const isActive = activeContentSubTab === subTab.id;
                          return (
                            <button
                              key={subTab.id}
                              onClick={() => setActiveContentSubTab(subTab.id as any)}
                              className={`flex items-center gap-1.5 px-4 py-3 border-b-2 text-xs font-bold transition-all cursor-pointer ${
                                isActive
                                  ? "border-blue-500 text-blue-400 bg-blue-500/5"
                                  : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/10"
                              }`}
                            >
                              <subTab.icon className="w-3.5 h-3.5" />
                              <span>{subTab.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* SUB TAB: ARTICLES (SEO) */}
                      {activeContentSubTab === "articles" && (
                        <div className="space-y-4">
                          {plan.contentHub.seoArticles.map((art, idx) => (
                            <div key={idx} className="p-5 bg-slate-950 border border-slate-800 rounded-xl space-y-4 print-card">
                              <div className="flex justify-between items-start gap-4">
                                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                                  <BookOpen className="w-4 h-4 text-blue-400" />
                                  عنوان مقاله: {art.title}
                                </h3>
                                <button
                                  onClick={() => copyToClipboard(art.title, `art-title-${idx}`)}
                                  className="no-print text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 hover:bg-slate-800 px-2 py-1 rounded"
                                >
                                  {copiedText === `art-title-${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                  <span>کپی عنوان</span>
                                </button>
                              </div>

                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[10px] text-slate-400 font-semibold block">کلمات کلیدی هدف:</span>
                                {art.keywords.map((kw, i) => (
                                  <span key={i} className="text-[10px] bg-slate-900 border border-slate-800 text-blue-400 px-2 py-0.5 rounded-full font-mono">{kw}</span>
                                ))}
                              </div>

                              <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800/80">
                                <h4 className="text-xs font-bold text-slate-300 mb-1">توضیحات متا (Meta Description):</h4>
                                <p className="text-xs text-slate-400 leading-normal font-light">{art.metaDescription}</p>
                              </div>

                              <div className="space-y-2">
                                <h4 className="text-xs font-bold text-slate-200">سرفصل‌ها و رئوس مطالب مقاله (Outline):</h4>
                                <div className="space-y-1.5 pr-2">
                                  {art.outline.map((out, i) => (
                                    <div key={i} className="flex items-center gap-2 text-xs text-slate-300 font-light">
                                      <span className="w-5 h-5 bg-slate-900 border border-slate-800 rounded-full flex items-center justify-center text-[10px] font-bold text-indigo-400 font-mono">{i + 1}</span>
                                      <span>{out}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* SUB TAB: SOCIAL MEDIA (Instagram, Telegram, YouTube) */}
                      {activeContentSubTab === "social" && (
                        <div className="space-y-4">
                          {plan.contentHub.socialMedia.map((post, idx) => (
                            <div key={idx} className="p-5 bg-slate-950 border border-slate-800 rounded-xl space-y-4 print-card">
                              <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                  <span className="px-2 py-0.5 bg-pink-500/10 border border-pink-500/20 text-pink-400 text-[10px] font-bold rounded-full">{post.platform}</span>
                                  <span className="px-2 py-0.5 bg-slate-900 border border-slate-800 text-slate-400 text-[10px] rounded-full">{post.type}</span>
                                </div>
                                <button
                                  onClick={() => copyToClipboard(post.caption, `post-${idx}`)}
                                  className="no-print text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 hover:bg-slate-800 px-2 py-1 rounded"
                                >
                                  {copiedText === `post-${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                  <span>کپی متن کپشن</span>
                                </button>
                              </div>

                              <div className="space-y-1">
                                <h3 className="text-xs font-bold text-slate-300">موضوع:</h3>
                                <p className="text-sm font-bold text-slate-100">{post.topic}</p>
                              </div>

                              <div className="p-3 bg-indigo-500/5 rounded-lg border border-indigo-500/10">
                                <span className="text-[10px] font-bold text-indigo-400 block mb-1">قلاب جلب توجه (Hook):</span>
                                <p className="text-xs text-indigo-300 font-medium leading-relaxed">« {post.hook} »</p>
                              </div>

                              <div className="space-y-2">
                                <span className="text-xs font-bold text-slate-300 block">متن آماده انتشار (کپشن):</span>
                                <p className="text-xs text-slate-300 leading-relaxed font-light whitespace-pre-line bg-slate-900 p-3.5 rounded-xl border border-slate-800/80 font-mono">
                                  {post.caption}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5">
                                {post.hashtags.map((tag, i) => (
                                  <span key={i} className="text-[10px] text-blue-400 bg-blue-500/5 px-2 py-0.5 rounded font-mono">#{tag}</span>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* SUB TAB: SMS TEMPLATES */}
                      {activeContentSubTab === "sms" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {plan.contentHub.smsTemplates.map((sms, idx) => (
                            <div key={idx} className="p-5 bg-slate-950 border border-slate-800 rounded-xl space-y-3 flex flex-col justify-between print-card">
                              <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                  <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">جامعه هدف: {sms.targetGroup}</span>
                                  <button
                                    onClick={() => copyToClipboard(sms.text, `sms-${idx}`)}
                                    className="no-print text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 hover:bg-slate-800 px-2 py-1 rounded"
                                  >
                                    {copiedText === `sms-${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                    <span>کپی پیامک</span>
                                  </button>
                                </div>
                                <p className="text-xs text-slate-300 leading-relaxed font-mono bg-slate-900 p-4 rounded-xl border border-slate-800/80 whitespace-pre-line">
                                  {sms.text}
                                </p>
                              </div>
                              <span className="text-[9px] text-slate-500 font-mono self-end">تعداد کاراکتر: {sms.text.length} (حدود {Math.ceil(sms.text.length / 70)} صفحه پیامک)</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* SUB TAB: EMAIL TEMPLATES */}
                      {activeContentSubTab === "emails" && (
                        <div className="space-y-4">
                          {plan.contentHub.emails.map((email, idx) => (
                            <div key={idx} className="p-5 bg-slate-950 border border-slate-800 rounded-xl space-y-4 print-card">
                              <div className="flex justify-between items-start gap-4">
                                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                                  <Mail className="w-4 h-4 text-purple-400" />
                                  موضوع ایمیل: {email.subject}
                                </h3>
                                <button
                                  onClick={() => copyToClipboard(email.body, `email-${idx}`)}
                                  className="no-print text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 hover:bg-slate-800 px-2 py-1 rounded"
                                >
                                  {copiedText === `email-${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                  <span>کپی متن ایمیل</span>
                                </button>
                              </div>

                              <div className="p-4 bg-slate-900 rounded-xl border border-slate-800/80 whitespace-pre-line text-xs text-slate-300 leading-relaxed font-mono">
                                {email.body}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* ACTIVE TAB 4: PERFORMANCE REPORTS & PROJECTIONS */}
                  {activeTab === "kpis" && (() => {
                    const totalBudgetNum = Number(budgetAmount);
                    const CPL_FACTORS: Record<string, number> = {
                      "گوگل ادز": 0.095, // 95,000 Tomans
                      "اینستاگرام": 0.0225, // 22,500 Tomans
                      "تلگرام": 0.075, // 75,000 Tomans
                      "پیامک": 0.030, // 30,000 Tomans
                      "سئو": 0.2666, // 266,666 Tomans
                      "وب‌سایت": 0.2666,
                      "یوتیوب": 0.200, // 200,000 Tomans
                      "آپارات": 0.200,
                      "ایمیل": 0.200, // 200,000 Tomans
                      "اینفلوئنسر": 0.025, // 25,000 Tomans
                    };

                    const getCPLValue = (channelName: string) => {
                      const matchedKey = Object.keys(CPL_FACTORS).find(k => channelName.includes(k)) || "";
                      return CPL_FACTORS[matchedKey] || 0.08; // default fallback CPL (80,000 Tomans)
                    };

                    const parseExpectedLeadsAvg = () => {
                      if (!plan || !plan.projections || !plan.projections.expectedLeads) return 100;
                      const persianToEnglish = (str: string) => {
                        const p = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
                        return str.replace(/[۰-۹]/g, (w) => String(p.indexOf(w)));
                      };
                      const englishStr = persianToEnglish(plan.projections.expectedLeads);
                      const numbers = englishStr.replace(/[^\d-]/g, "").split("-");
                      const parsed = numbers.map(n => parseInt(n)).filter(n => !isNaN(n));
                      if (parsed.length === 2) {
                        return (parsed[0] + parsed[1]) / 2;
                      } else if (parsed.length === 1) {
                        return parsed[0];
                      }
                      return 100; 
                    };

                    const baselineLeads = parseExpectedLeadsAvg();

                    let totalRawLeads = 0;
                    if (plan && plan.budgetAllocation) {
                      plan.budgetAllocation.forEach(b => {
                        const initB = (b.percentage / 100) * totalBudgetNum;
                        const factor = getCPLValue(b.channel);
                        totalRawLeads += initB / factor;
                      });
                    }
                    const scaleFactor = totalRawLeads > 0 ? baselineLeads / totalRawLeads : 1.0;

                    const simulatedData = (plan?.budgetAllocation || []).map(b => {
                      const currentSimBudget = simulatedBudgets[b.channel] !== undefined 
                        ? simulatedBudgets[b.channel] 
                        : Math.round((b.percentage / 100) * totalBudgetNum * 10) / 10;
                      const factor = getCPLValue(b.channel);
                      const rawLeads = currentSimBudget / factor;
                      const simLeads = Math.round(rawLeads * scaleFactor);
                      return {
                        name: b.channel.split(" (")[0] || b.channel, 
                        fullName: b.channel,
                        budget: Math.round(currentSimBudget * 10) / 10,
                        leads: simLeads,
                      };
                    });

                    const totalSimulatedBudget: number = (Object.values(simulatedBudgets) as number[]).reduce((sum, v) => sum + v, 0);
                    const totalSimulatedLeads: number = simulatedData.reduce((sum, item) => sum + item.leads, 0);
                    const totalSimulatedConsultations = Math.round(totalSimulatedLeads * 0.3);

                    return (
                      <div className="space-y-6">
                        <div className="p-6 bg-slate-950 border border-slate-800 rounded-2xl print-card space-y-4">
                          <h3 className="text-sm font-bold text-slate-200">شاخص‌های پیش‌بینی شده بازدهی کمپین (Projections)</h3>
                          <p className="text-xs text-slate-400 font-light leading-normal">این ارقام بر اساس هزینه‌های استاندارد CPC گوگل ادز، بانک‌های مشاغل ایرانی، نرخ تبدیل‌های شیت‌های کمپین جهانبان و قدرت نفوذ برند جهانبان برآورد شده‌اند:</p>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                            <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-center shadow-inner">
                              <span className="text-[10px] text-slate-400 block mb-1 font-semibold">تعداد لیدهای دریافتی کل ماه:</span>
                              <span className="text-md font-bold text-blue-400 font-mono">{plan.projections.expectedLeads}</span>
                            </div>
                            <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-center shadow-inner">
                              <span className="text-[10px] text-slate-400 block mb-1 font-semibold">جلسات مشاوره نهایی شده:</span>
                              <span className="text-md font-bold text-emerald-400 font-mono">{plan.projections.expectedConsultations}</span>
                            </div>
                            <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-center shadow-inner">
                              <span className="text-[10px] text-slate-400 block mb-1 font-semibold">نرخ تبدیل تقریب کمپین:</span>
                              <span className="text-md font-bold text-amber-400 font-mono">{plan.projections.conversionRateEstimate}</span>
                            </div>
                          </div>
                        </div>

                        {/* Interactive Simulator Section */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                          {/* Sliders pane */}
                          <div className="lg:col-span-5 p-5 bg-slate-950 border border-slate-800 rounded-2xl print-card space-y-4">
                            <div className="flex justify-between items-center">
                              <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                                <Sliders className="w-4 h-4 text-indigo-400" />
                                شبیه‌ساز تخصیص بودجه و تغییرات لید
                              </h3>
                              <button
                                onClick={() => {
                                  const initialBudgets: Record<string, number> = {};
                                  plan.budgetAllocation.forEach(b => {
                                    initialBudgets[b.channel] = Math.round((b.percentage / 100) * totalBudgetNum * 10) / 10;
                                  });
                                  setSimulatedBudgets(initialBudgets);
                                }}
                                className="text-[10px] text-slate-400 hover:text-slate-200 flex items-center gap-1 bg-slate-900 border border-slate-800 px-2 py-1 rounded cursor-pointer font-bold"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>بازنشانی بودجه</span>
                              </button>
                            </div>
                            
                            <p className="text-[11px] text-slate-400 font-light leading-relaxed">
                              با تغییر بودجه هر کانال، سهم جذب لید و هزینه‌های میانگین کل کمپین را در شبیه‌ساز تعاملی زیر تغییر داده و بررسی کنید:
                            </p>

                            <div className="space-y-3 pt-2">
                              {plan.budgetAllocation.map((b, idx) => {
                                const currentVal = simulatedBudgets[b.channel] !== undefined 
                                  ? simulatedBudgets[b.channel] 
                                  : Math.round((b.percentage / 100) * totalBudgetNum * 10) / 10;
                                return (
                                  <div key={idx} className="space-y-1 p-2.5 bg-slate-900/40 border border-slate-800/60 rounded-xl">
                                    <div className="flex justify-between items-center text-xs">
                                      <span className="font-semibold text-slate-300 text-[11px]">{b.channel}</span>
                                      <div className="flex items-center gap-1 font-mono">
                                        <span className="text-indigo-400 font-bold">{currentVal}</span>
                                        <span className="text-slate-500 text-[10px]">م.ت</span>
                                      </div>
                                    </div>
                                    <input
                                      type="range"
                                      min="0"
                                      max={totalBudgetNum}
                                      step="0.5"
                                      value={currentVal}
                                      onChange={(e) => {
                                        const newVal = parseFloat(e.target.value);
                                        setSimulatedBudgets(prev => ({
                                          ...prev,
                                          [b.channel]: newVal
                                        }));
                                      }}
                                      className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                                    />
                                  </div>
                                );
                              })}
                            </div>

                            <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1.5">
                              <div className="flex justify-between items-center text-xs">
                                <span className="text-slate-400 font-light text-[11px]">مجموع بودجه تنظیم شده:</span>
                                <div className="flex items-center gap-1 font-mono font-bold">
                                  <span className={totalSimulatedBudget > totalBudgetNum ? "text-rose-400 animate-pulse" : totalSimulatedBudget < totalBudgetNum ? "text-amber-400" : "text-emerald-400"}>
                                    {Math.round(totalSimulatedBudget * 10) / 10}
                                  </span>
                                  <span className="text-slate-500 text-[10px] font-normal">/ {totalBudgetNum} میلیون</span>
                                </div>
                              </div>

                              {totalSimulatedBudget > totalBudgetNum && (
                                <p className="text-[10px] text-rose-400 font-light leading-relaxed">
                                  ⚠️ مجموع بودجه تخصیص داده شده از بودجه اولیه طرح بیشتر است.
                                </p>
                              )}
                              {totalSimulatedBudget < totalBudgetNum && (
                                <p className="text-[10px] text-amber-400 font-light leading-relaxed">
                                  💡 هنوز بخشی از بودجه اولیه طرح را تخصیص نداده‌اید ({Math.round((totalBudgetNum - totalSimulatedBudget) * 10) / 10} میلیون تومان باقی‌مانده).
                                </p>
                              )}
                              {Math.abs(totalSimulatedBudget - totalBudgetNum) < 0.1 && (
                                <p className="text-[10px] text-emerald-400 font-light leading-relaxed">
                                   بودجه تخصیص داده شده با بودجه اولیه کمپین کاملاً منطبق است.
                                </p>
                              )}
                            </div>

                            {/* CPL Reference Guide Table */}
                            <div className="p-3.5 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2">
                              <h4 className="text-[10px] font-bold text-slate-300 flex items-center gap-1.5">
                                <span className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                                راهنمای میانگین هزینه تولید لید (CPL) واقعی جهانبان
                              </h4>
                              <div className="overflow-x-auto">
                                <table className="w-full text-[9px] text-slate-400 text-right">
                                  <thead>
                                    <tr className="border-b border-slate-800 text-slate-500 font-bold">
                                      <th className="pb-1 text-slate-300">کانال مارکتینگ</th>
                                      <th className="pb-1 text-center text-slate-300">هزینه هر لید (Toman)</th>
                                      <th className="pb-1 text-left text-slate-300">توضیحات بازدهی</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-800/40">
                                    <tr>
                                      <td className="py-1 text-slate-300 font-medium">ارسال پیامک انبوه</td>
                                      <td className="py-1 text-center font-mono text-indigo-300 font-semibold">۲۵,۰۰۰ - ۳۵,۰۰۰</td>
                                      <td className="py-1 text-left text-slate-400">بسته به زمان ارسال و بانک موبایل</td>
                                    </tr>
                                    <tr>
                                      <td className="py-1 text-slate-300 font-medium">گوگل ادز (Google Ads)</td>
                                      <td className="py-1 text-center font-mono text-indigo-300 font-semibold">۸۰,۰۰۰ - ۱۱۰,۰۰۰</td>
                                      <td className="py-1 text-left text-slate-400">بر اساس سختی کلمات کلیدی</td>
                                    </tr>
                                    <tr>
                                      <td className="py-1 text-slate-300 font-medium">اینستاگرام (استوری)</td>
                                      <td className="py-1 text-center font-mono text-indigo-300 font-semibold">۲۰,۰۰۰ - ۳۰,۰۰۰</td>
                                      <td className="py-1 text-left text-slate-400">پیج‌های پربازدید عمومی</td>
                                    </tr>
                                    <tr>
                                      <td className="py-1 text-slate-300 font-medium">اینستاگرام (پست)</td>
                                      <td className="py-1 text-center font-mono text-indigo-300 font-semibold">۱۵,۰۰۰ - ۲۵,۰۰۰</td>
                                      <td className="py-1 text-left text-slate-400">پیج‌های عمومی پربازدید</td>
                                    </tr>
                                    <tr>
                                      <td className="py-1 text-slate-300 font-medium">سئو و رپورتاژ آگهی</td>
                                      <td className="py-1 text-center font-mono text-indigo-300 font-semibold">۳م تا ۵م تومانی</td>
                                      <td className="py-1 text-left text-slate-400">ایجاد ۱۰۰۰ بازدید و حدوداً ۱۵ لید</td>
                                    </tr>
                                    <tr>
                                      <td className="py-1 text-slate-300 font-medium">یوتیوب و آپارات</td>
                                      <td className="py-1 text-center font-mono text-indigo-300 font-semibold">۲۰۰,۰۰۰</td>
                                      <td className="py-1 text-left text-slate-400">هر ۱ میلیون تومان ۵ لید گرم</td>
                                    </tr>
                                    <tr>
                                      <td className="py-1 text-slate-300 font-medium">ایمیل مارکتینگ</td>
                                      <td className="py-1 text-center font-mono text-indigo-300 font-semibold">۲۰۰,۰۰۰</td>
                                      <td className="py-1 text-left text-slate-400">هر ۱ میلیون تومان ۵ لید</td>
                                    </tr>
                                    <tr>
                                      <td className="py-1 text-slate-300 font-medium">تبلیغات تلگرامی</td>
                                      <td className="py-1 text-center font-mono text-indigo-300 font-semibold">۷۵,۰۰۰</td>
                                      <td className="py-1 text-left text-slate-400">هر ۳ میلیون تومان حدود ۴۰ لید</td>
                                    </tr>
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </div>

                          {/* Chart & Live Metrics Pane */}
                          <div className="lg:col-span-7 p-5 bg-slate-950 border border-slate-800 rounded-2xl print-card flex flex-col justify-between space-y-4">
                            <div className="space-y-1">
                              <h3 className="text-xs font-bold text-slate-200">نمودار تعاملی تحلیل کانال‌ها و جذب لید</h3>
                              <p className="text-[11px] text-slate-400 font-light leading-normal">
                                تناسب بین حجم بودجه (ستون‌های آبی) و لیدهای حاصله (خط سبز متغیر با تغییر بودجه):
                              </p>
                            </div>

                            {/* Recharts container */}
                            <div className="w-full h-60" dir="ltr">
                              <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart
                                  data={simulatedData}
                                  margin={{ top: 10, right: 10, bottom: 5, left: 10 }}
                                >
                                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                                  <XAxis 
                                    dataKey="name" 
                                    stroke="#94a3b8" 
                                    fontSize={9}
                                    tickLine={false}
                                  />
                                  <YAxis 
                                    yAxisId="left"
                                    stroke="#3b82f6" 
                                    fontSize={9}
                                    tickLine={false}
                                    label={{ value: 'بودجه (میلیون)', angle: -90, position: 'insideLeft', style: { fill: '#3b82f6', fontSize: 9, fontWeight: 'light' } }}
                                  />
                                  <YAxis 
                                    yAxisId="right"
                                    orientation="right"
                                    stroke="#10b981" 
                                    fontSize={9}
                                    tickLine={false}
                                    label={{ value: 'تعداد لید', angle: 90, position: 'insideRight', style: { fill: '#10b981', fontSize: 9, fontWeight: 'light' } }}
                                  />
                                  <Tooltip
                                    content={({ active, payload }) => {
                                      if (active && payload && payload.length) {
                                        const d = payload[0].payload;
                                        return (
                                          <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg shadow-xl text-right text-[11px] space-y-1" dir="rtl">
                                            <p className="font-bold text-slate-100">{d.fullName}</p>
                                            <p className="text-blue-400 font-mono">
                                              بودجه: <span className="font-bold">{d.budget}</span> م.ت
                                            </p>
                                            <p className="text-emerald-400 font-mono">
                                              تعداد لید تخمینی: <span className="font-bold">{d.leads}</span> لید
                                            </p>
                                          </div>
                                        );
                                      }
                                      return null;
                                    }}
                                  />
                                  <Legend 
                                    verticalAlign="top" 
                                    height={28} 
                                    wrapperStyle={{ fontSize: 9 }}
                                  />
                                  <Bar 
                                    yAxisId="left" 
                                    dataKey="budget" 
                                    name="بودجه (میلیون تومان)" 
                                    fill="#3b82f6" 
                                    radius={[3, 3, 0, 0]}
                                  />
                                  <Line 
                                    yAxisId="right" 
                                    type="monotone" 
                                    dataKey="leads" 
                                    name="لیدهای ماهانه تخمینی" 
                                    stroke="#10b981" 
                                    strokeWidth={2.5}
                                    activeDot={{ r: 5 }}
                                  />
                                </ComposedChart>
                              </ResponsiveContainer>
                            </div>

                            {/* Dynamic total metrics display */}
                            <div className="grid grid-cols-3 gap-2.5 pt-1 text-right" dir="rtl">
                              <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-center">
                                <span className="text-[9px] text-slate-400 block mb-0.5">کل لیدهای ماهانه شبیه‌سازی:</span>
                                <span className="text-xs font-bold text-blue-400 font-mono">{totalSimulatedLeads} لید</span>
                              </div>
                              <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-center">
                                <span className="text-[9px] text-slate-400 block mb-0.5">جلسات مشاوره نهایی شده:</span>
                                <span className="text-xs font-bold text-emerald-400 font-mono">{totalSimulatedConsultations} جلسه</span>
                              </div>
                              <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-center">
                                <span className="text-[9px] text-slate-400 block mb-0.5">نرخ هزینه لید (CPL):</span>
                                <span className="text-xs font-bold text-amber-400 font-mono">
                                  {totalSimulatedLeads > 0 
                                    ? `${Math.round((totalSimulatedBudget * 1000000 / totalSimulatedLeads) / 1000) * 1000}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                                    : "۰"
                                  } ریال
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Guidelines for marketing manager */}
                        <div className="p-5 bg-slate-900/50 border border-slate-800 rounded-2xl space-y-3">
                          <h4 className="text-xs font-bold text-slate-200">راهنمای اجرای کمپین برای مدیر مارکتینگ جهانبان:</h4>
                          <ul className="text-xs text-slate-400 space-y-2 font-light list-disc pl-4 pr-1">
                            <li className="leading-relaxed">حتماً روزهای دوشنبه جلسات منظمی با تیم کپی‌رایترها جهت بازبینی کپشن‌ها و هماهنگی بنرها ترتیب دهید.</li>
                            <li className="leading-relaxed">عملکرد پنل‌های پیامک را سه‌شنبه عصر ارزیابی کنید و لیست شماره‌های ناموفق یا لیدهای وارد شده را مستقیماً به بخش فروش ارجاع دهید تا داغ پاسخ داده شوند.</li>
                            <li className="leading-relaxed">بودجه گوگل ادز را ترجیحاً به صورت روزانه پایش کرده و کلماتی که بانس ریت بالایی دارند را در لیست منفی (Negative keywords) قرار دهید.</li>
                          </ul>
                        </div>
                      </div>
                    );
                  })()}

                  {/* ACTIVE TAB 5: SMART COMPETITOR ANALYSIS */}
                  {activeTab === "competitors" && (
                    <div className="space-y-6 text-right animate-fade-in" dir="rtl">
                      {/* Intro Banner */}
                      <div className="p-6 bg-gradient-to-l from-slate-900 to-slate-950 border border-slate-800/80 rounded-2xl print-card space-y-3 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-indigo-500/5 to-transparent rounded-bl-full pointer-events-none" />
                        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                          <Eye className="w-5 h-5 text-indigo-400 animate-pulse" />
                          تحلیل استراتژیک رقبای گروه جهانبان بر اساس خطوط کسب‌وکار
                        </h3>
                        <p className="text-xs text-slate-300 font-light leading-relaxed max-w-4xl">
                          با توجه به خدمات فعلی <span className="text-indigo-400 font-semibold">گروه جهانبان</span> (JahanEdu و JahanJob)، رقبا را باید <span className="text-indigo-400 font-semibold">بر اساس هر خط کسب‌وکار (Business Line)</span> تحلیل کرد، نه به صورت کلی. بسیاری از موسسات در همه حوزه‌ها قوی نیستند و فقط در یک یا دو بخش مزیت رقابتی دارند.
                        </p>
                      </div>

                      {/* Matrix Table */}
                      <div className="p-5 bg-slate-900 border border-slate-800/80 rounded-2xl print-card space-y-4">
                        <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                          <Layers className="w-4 h-4 text-blue-400" />
                          ماتریس رقابتی خطوط کسب‌وکار جهانبان
                        </h4>
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs text-right border-collapse">
                            <thead>
                              <tr className="border-b border-slate-800 text-slate-400 font-semibold">
                                <th className="pb-2.5 pl-4 font-bold text-slate-200">خط کسب‌وکار / خدمت</th>
                                <th className="pb-2.5 px-4 font-bold text-slate-200">رقبای درجه ۱ (تهدید مستقیم)</th>
                                <th className="pb-2.5 px-4 font-bold text-slate-200">رقبای درجه ۲ (تهدید فرعی)</th>
                                <th className="pb-2.5 pr-4 font-bold text-slate-200">وضعیت کلی بازار</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/60 text-slate-300 font-light">
                              <tr className="hover:bg-slate-950/20 transition-colors">
                                <td className="py-3 pl-4 font-semibold text-slate-200">تحصیل در اروپا</td>
                                <td className="py-3 px-4">ویزاموندیال، ApplyMIE (ملکپور)، لتسگو یونی</td>
                                <td className="py-3 px-4">اصطهباناتی، GO2TR، مهاجرسرا</td>
                                <td className="py-3 pr-4 text-rose-400 font-medium">بسیار رقابتی و اشباع نسبی</td>
                              </tr>
                              <tr className="hover:bg-slate-950/20 transition-colors">
                                <td className="py-3 pl-4 font-semibold text-slate-200">تحصیل در آمریکا و کانادا</td>
                                <td className="py-3 px-4">ویزاموندیال، ApplyMIE، GO2TR</td>
                                <td className="py-3 px-4">لتسگو یونی، اصطهباناتی</td>
                                <td className="py-3 pr-4 text-amber-400 font-medium">تقاضای بالا، تمرکز بر پذیرش و ویزا</td>
                              </tr>
                              <tr className="hover:bg-slate-950/20 transition-colors">
                                <td className="py-3 pl-4 font-semibold text-slate-200">دکتری و پست‌دکتری</td>
                                <td className="py-3 px-4">ApplyAbroad، ApplyMIE، ویزاموندیال</td>
                                <td className="py-3 px-4">StudyGroup، ApplyCafe</td>
                                <td className="py-3 pr-4 text-indigo-400 font-medium">تخصصی‌تر، مخاطب نخبه و کوچکتر</td>
                              </tr>
                              <tr className="hover:bg-slate-950/20 transition-colors">
                                <td className="py-3 pl-4 font-semibold text-slate-200">آوسبیلدونگ آلمان</td>
                                <td className="py-3 px-4">ملک‌پور (MIE)، کارپیرا، ویزاموندیال</td>
                                <td className="py-3 px-4">GO2TR، اصطهباناتی</td>
                                <td className="py-3 pr-4 text-rose-400 font-medium">یکی از پررقابت‌ترین و داغ‌ترین‌ها</td>
                              </tr>
                              <tr className="hover:bg-slate-950/20 transition-colors">
                                <td className="py-3 pl-4 font-semibold text-slate-200">جاب‌آفر آلمان (مهندسان)</td>
                                <td className="py-3 px-4">ملک‌پور (MIE)، کارپیرا، ویزاموندیال</td>
                                <td className="py-3 px-4">اصطهباناتی، GO2TR</td>
                                <td className="py-3 pr-4 text-emerald-400 font-medium">فضای رشد عالی و امکان تمایز بالا</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Interactive Section Toggles */}
                      <div className="space-y-4">
                        <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-2">
                          {[
                            { id: "europe", label: "۱. تحصیل در اروپا", icon: GraduationCap },
                            { id: "usa_canada", label: "۲. تحصیل در آمریکا و کانادا", icon: Globe },
                            { id: "phd", label: "۳. دکتری و پست‌دکتری", icon: Award },
                            { id: "ausbildung", label: "۴. آوسبیلدونگ آلمان", icon: BookOpen },
                            { id: "job_offer", label: "۵. جاب‌آفر آلمان", icon: Briefcase }
                          ].map((tab) => {
                            const TabIcon = tab.icon;
                            const isSelected = competitorLine === tab.id;
                            return (
                              <button
                                key={tab.id}
                                onClick={() => setCompetitorLine(tab.id as any)}
                                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                  isSelected
                                    ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30"
                                    : "bg-slate-950/50 text-slate-400 hover:text-slate-200 border border-slate-900"
                                }`}
                              >
                                <TabIcon className="w-3.5 h-3.5" />
                                <span>{tab.label}</span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Interactive Content Cards */}
                        <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-6 print-card space-y-6">
                          {competitorLine === "europe" && (
                            <div className="space-y-5 animate-fade-in">
                              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                                <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                                  <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full" />
                                  تحلیل رقبا در لاین: تحصیل در اروپا
                                </h4>
                                <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full font-bold">شدت رقابت: شدید</span>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                  <h5 className="text-xs font-bold text-slate-200">رقبای اصلی و پیوندها:</h5>
                                  <ul className="space-y-2 text-xs">
                                    <li className="flex items-center gap-2 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/40">
                                      <span className="w-1.5 h-1.5 bg-blue-400 rounded-full" />
                                      <a href="https://visamondial.com" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline font-semibold">ویزاموندیال</a>
                                      <span className="text-slate-500 text-[10px]">(پیشتاز سئو و مقالات مرجع)</span>
                                    </li>
                                    <li className="flex items-center gap-2 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/40">
                                      <span className="w-1.5 h-1.5 bg-blue-400 rounded-full" />
                                      <a href="https://www.malikpourmohajerat.com" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline font-semibold">موسسه MIE (ملکپور)</a>
                                      <span className="text-slate-500 text-[10px]">(امپراتوری تولید محتوا و ویدیوهای جنجالی)</span>
                                    </li>
                                    <li className="flex items-center gap-2 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/40">
                                      <span className="w-1.5 h-1.5 bg-blue-400 rounded-full" />
                                      <a href="https://go2tr.co" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline font-semibold">GO2TR</a>
                                      <span className="text-slate-500 text-[10px]">(پایگاه داده قوی دانشگاه‌ها و سوشال مدیا)</span>
                                    </li>
                                    <li className="flex items-center gap-2 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/40">
                                      <span className="w-1.5 h-1.5 bg-blue-400 rounded-full" />
                                      <span className="text-slate-200 font-semibold">اصطهباناتی</span>
                                      <span className="text-slate-500 text-[10px]">(دفاتر فیزیکی متعدد در شهرستان‌ها)</span>
                                    </li>
                                    <li className="flex items-center gap-2 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/40">
                                      <span className="w-1.5 h-1.5 bg-blue-400 rounded-full" />
                                      <a href="https://letsgouni.com" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline font-semibold">لتسگو یونی</a>
                                      <span className="text-slate-500 text-[10px]">(سیستم پورتال خودکار انتخاب دانشگاه)</span>
                                    </li>
                                  </ul>
                                </div>

                                <div className="space-y-4">
                                  <h5 className="text-xs font-bold text-amber-400 flex items-center gap-1">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                    مزیت رقابتی و تمرکز آن‌ها:
                                  </h5>
                                  <p className="text-[11px] text-slate-300 leading-relaxed font-light">
                                    رقیبان این لاین تمرکز فوق‌العاده بالایی بر روی تولید محتوای گسترده متنی، سئوی کلمات کلیدی گران‌قیمت، برگزاری مستمر وبینارهای انگیزشی، انتشار ویدئوهای آموزشی صمیمی در کانال‌های یوتیوب و آپارات، و جلب مخاطبان نوجوان با شبکه‌های اجتماعی بسیار پویا و فعال دارند.
                                  </p>
                                </div>
                              </div>

                              <div className="p-4 bg-gradient-to-tr from-slate-900 to-indigo-950/40 border border-indigo-500/20 rounded-xl space-y-2">
                                <h5 className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                                  <Sparkles className="w-4 h-4 text-amber-400" />
                                  فرصت‌های طلایی جهانبان جهت تمایز و تصاحب بازار:
                                </h5>
                                <p className="text-xs text-slate-300 leading-relaxed font-light">
                                  جهانبان به جای رقابت سئویی محض، می‌تواند روی ارزش‌های مغفول مانده تمرکز کند: <span className="text-indigo-400 font-semibold">تحلیل فوق‌تخصصی رشته‌ها و دانشگاه‌ها</span>، <span className="text-indigo-400 font-semibold">انتخاب رشته مبتنی بر بازار کار آینده کشور مقصد</span>، <span className="text-indigo-400 font-semibold">طراحی مسیر اقامت پس از تحصیل</span>، و ارائه <span className="text-indigo-400 font-semibold">سیستم هوش مصنوعی اختصاصی برای یافتن شانس قبولی دانشگاه</span>.
                                </p>
                              </div>
                            </div>
                          )}

                          {competitorLine === "usa_canada" && (
                            <div className="space-y-5 animate-fade-in">
                              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                                <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                                  <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full" />
                                  تحلیل رقبا در لاین: تحصیل در آمریکا و کانادا
                                </h4>
                                <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full font-bold">شدت رقابت: متوسط متمایل به بالا</span>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                  <h5 className="text-xs font-bold text-slate-200">رقبای اصلی:</h5>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    <span className="p-2.5 bg-slate-900/60 border border-slate-800/40 rounded-xl text-xs text-slate-300 font-medium text-center">ویزاموندیال</span>
                                    <span className="p-2.5 bg-slate-900/60 border border-slate-800/40 rounded-xl text-xs text-slate-300 font-medium text-center">GO2TR</span>
                                    <span className="p-2.5 bg-slate-900/60 border border-slate-800/40 rounded-xl text-xs text-slate-300 font-medium text-center">موسسه MIE (ملکپور)</span>
                                    <span className="p-2.5 bg-slate-900/60 border border-slate-800/40 rounded-xl text-xs text-slate-300 font-medium text-center">لتسگو یونی</span>
                                  </div>
                                </div>

                                <div className="space-y-4">
                                  <h5 className="text-xs font-bold text-amber-400 flex items-center gap-1">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                    تمرکز اصلی رقیبان بر چیست؟
                                  </h5>
                                  <p className="text-[11px] text-slate-300 leading-relaxed font-light">
                                    تمرکز مطلق این رقبا بر روی فرآیندهای سنتی اپلای دانشگاه، کارهای اخذ ویزای تحصیلی، معرفی بورسیه‌های تحصیلی عمومی دانشگاهی و فرآیند ویزای همراه متقاضی است. آن‌ها فرآیند را تجاری و مبتنی بر حجم بالای پرونده‌ها پیش می‌برند.
                                  </p>
                                </div>
                              </div>

                              <div className="p-4 bg-gradient-to-tr from-slate-900 to-indigo-950/40 border border-indigo-500/20 rounded-xl space-y-2">
                                <h5 className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                                  <Sparkles className="w-4 h-4 text-amber-400" />
                                  خلأ بزرگ بازار و راهکار ویژه جهانبان:
                                </h5>
                                <p className="text-xs text-slate-300 leading-relaxed font-light">
                                  <span className="text-amber-400 font-semibold">بزرگ‌ترین خلأ بازار:</span> اکثر رقبا پس از اخذ پذیرش، خدمات بسیار محدودی برای <span className="text-indigo-400 font-semibold">آماده‌سازی شغلی و حرفه‌ای دانشجو</span> ارائه می‌کنند. جهانبان می‌تواند با ارائه پکیج‌های توسعه رزومه، زبان تخصصی شغلی و همراهی تا بازار کار آمریکای شمالی، جایگاه خود را به عنوان شریک راهبردی شغلی تثبیت کند.
                                </p>
                              </div>
                            </div>
                          )}

                          {competitorLine === "phd" && (
                            <div className="space-y-5 animate-fade-in">
                              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                                <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                                  <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full" />
                                  تحلیل رقبا در لاین: دکتری و پست‌دکتری (PhD & Postdoc)
                                </h4>
                                <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full font-bold">شدت رقابت: تخصصی و هدفمند</span>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                  <h5 className="text-xs font-bold text-slate-200">رقبای اصلی این بخش علمی:</h5>
                                  <ul className="space-y-2 text-xs">
                                    <li className="flex items-center gap-2 bg-slate-900/60 p-2 rounded-xl border border-slate-800/40">
                                      <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                                      <span className="text-slate-200 font-semibold">ApplyAbroad</span>
                                      <span className="text-slate-500 text-[10px]">(مرجع تالارهای گفتگو و خود-اپلای)</span>
                                    </li>
                                    <li className="flex items-center gap-2 bg-slate-900/60 p-2 rounded-xl border border-slate-800/40">
                                      <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                                      <span className="text-slate-200 font-semibold">ویزاموندیال و ملک‌پور</span>
                                      <span className="text-slate-500 text-[10px]">(ارائه آفرهای پکیج کامل با هزینه بالا)</span>
                                    </li>
                                    <li className="flex items-center gap-2 bg-slate-900/60 p-2 rounded-xl border border-slate-800/40">
                                      <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                                      <span className="text-slate-200 font-semibold">StudyGroup / ApplyCafe</span>
                                      <span className="text-slate-500 text-[10px]">(مشاوره‌های ساعتی مکاتبه با استاد)</span>
                                    </li>
                                  </ul>
                                </div>

                                <div className="space-y-4">
                                  <h5 className="text-xs font-bold text-amber-400 flex items-center gap-1">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                    نیازهای پنهان و واقعی این قشر متمایز:
                                  </h5>
                                  <p className="text-[11px] text-slate-300 leading-relaxed font-light">
                                    مخاطبان دکتری نگران کارهای روتین نیستند؛ آن‌ها نیاز به خدمات باکیفیت دارند: پیدا کردن استاد (Supervisor) مناسب، نگارش و ویرایش پروپوزال‌های پژوهشی سنگین، اصلاح رزومه آکادمیک (Academic CV)، نگارش مقالات معتبر، تکنیک‌های ایمیل مارکتینگ به اساتید غربی و فرمول‌های دریافت فاند کامل (Full-Fund).
                                  </p>
                                </div>
                              </div>

                              <div className="p-4 bg-gradient-to-tr from-slate-900 to-indigo-950/40 border border-indigo-500/20 rounded-xl space-y-2">
                                <h5 className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                                  <Sparkles className="w-4 h-4 text-amber-400" />
                                  پیشنهاد نوآورانه هوش مصنوعی برای جهانبان:
                                </h5>
                                <p className="text-xs text-slate-300 leading-relaxed font-light">
                                  اگر جهانبان ابزارهای هوش مصنوعی ارزش‌افزوده زیر را برای اولین بار در ایران عرضه کند، برنده مطلق خواهد شد:
                                  <br />
                                  ⚡ <span className="font-bold text-indigo-400">AI Proposal Builder</span> (سازنده پیش‌نویس پروپوزال متناسب با علایق استاد)
                                  <br />
                                  ⚡ <span className="font-bold text-indigo-400">AI SOP Writer</span> (نگارش اختصاصی انگیزه‌نامه علمی بدون کپی‌رایت‌های تکراری)
                                  <br />
                                  ⚡ <span className="font-bold text-indigo-400">AI Professor Finder</span> (موتور جستجوی هوشمند اساتید هدفمند بر اساس مقالات متقاضی)
                                </p>
                              </div>
                            </div>
                          )}

                          {competitorLine === "ausbildung" && (
                            <div className="space-y-5 animate-fade-in">
                              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                                <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                                  <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full" />
                                  تحلیل رقبا در لاین: آوسبیلدونگ آلمان (کارآموزی فنی همراه حقوق)
                                </h4>
                                <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full font-bold">شدت رقابت: فوق‌العاده شدید و پرمتقاضی</span>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                  <h5 className="text-xs font-bold text-slate-200">رقبای اصلی (غول‌های بازار آلمان):</h5>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-center text-xs">
                                    <span className="p-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-300">هلدینگ ملک‌پور (MIE)</span>
                                    <span className="p-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-300">کاریابی کارپیرا</span>
                                    <span className="p-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-300">ویزاموندیال</span>
                                    <span className="p-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-300">GO2TR</span>
                                    <span className="p-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-300">موسسه اصطهباناتی</span>
                                  </div>
                                </div>

                                <div className="space-y-4">
                                  <h5 className="text-xs font-bold text-amber-400 flex items-center gap-1">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                    خدمات روتین رقبا چیست؟
                                  </h5>
                                  <p className="text-[11px] text-slate-300 leading-relaxed font-light">
                                    اکثر رقبا کار را در لایه معرفی رشته‌های کارآموزی، هدایت متقاضی به آموزشگاه‌های همکار برای کلاس زبان آلمانی، امور اداری سفارت و ارائه قرارداد ساده کارآموزی نگه می‌دارند.
                                  </p>
                                </div>
                              </div>

                              <div className="p-4 bg-rose-500/5 border border-rose-500/20 rounded-xl space-y-1.5">
                                <h5 className="text-xs font-bold text-rose-400 flex items-center gap-1">
                                  <AlertCircle className="w-4 h-4" />
                                  نقاط ضعف رایج رقبا:
                                </h5>
                                <p className="text-xs text-slate-300 font-light leading-relaxed">
                                  عدم آماده‌سازی فنی متقاضی، عدم تمرین مصاحبه‌های شغلی جدی و نبود پکیج آموزش مهارت‌های فنی مورد نیاز کارفرمای آلمانی قبل از سفر.
                                </p>
                              </div>

                              <div className="p-4 bg-gradient-to-tr from-slate-900 to-indigo-950/40 border border-indigo-500/20 rounded-xl space-y-2">
                                <h5 className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                                  <Sparkles className="w-4 h-4 text-amber-400" />
                                  بسته متمایزساز گروه جهانبان:
                                </h5>
                                <p className="text-xs text-slate-300 leading-relaxed font-light">
                                  شما می‌توانید با اضافه کردن بخش‌های زیر به فرآیند برندینگ، بازار را تسخیر کنید:
                                  <br />
                                  🛠️ ارائه <span className="text-indigo-400 font-bold">نقشه راه (Roadmap) آموزشی</span> بسیار دقیق برای هر رشته آوسبیلدونگ.
                                  <br />
                                  🛠️ آموزش <span className="text-indigo-400 font-bold">نرم‌افزارهای تخصصی</span> و استانداردهای واقعی کشور آلمان قبل از اعزام.
                                  <br />
                                  🛠️ استفاده از <span className="text-indigo-400 font-bold">شبیه‌ساز مصاحبه شغلی فنی</span> و ارزیابی عینی سطح مهارت کارگاهی متقاضی.
                                </p>
                              </div>
                            </div>
                          )}

                          {competitorLine === "job_offer" && (
                            <div className="space-y-5 animate-fade-in">
                              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                                <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                                  <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full" />
                                  تحلیل رقبا در لاین: جاب‌آفر آلمان (برق، عمران، مکانیک، IT)
                                </h4>
                                <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full font-bold">شدت رقابت: متوسط اما نیازمند تخصص فنی بالا</span>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                  <h5 className="text-xs font-bold text-slate-200">رقبای اصلی جاب‌آفر:</h5>
                                  <div className="grid grid-cols-2 gap-2 text-center text-xs">
                                    <span className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-300">هلدینگ ملک‌پور (MIE)</span>
                                    <span className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-300">کاریابی کارپیرا</span>
                                    <span className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-300">مجموعه ویزاموندیال</span>
                                    <span className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-300">GO2TR</span>
                                  </div>
                                </div>

                                <div className="space-y-4">
                                  <h5 className="text-xs font-bold text-amber-400 flex items-center gap-1">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                    تمرکز و محدوده خدمات رقبا:
                                  </h5>
                                  <p className="text-[11px] text-slate-300 leading-relaxed font-light">
                                    خدمات آن‌ها صرفاً به ترجمه ساده رزومه، معرفی کارفرما بر اساس ظرفیت‌های عمومی، و پیگیری کارهای اداری ویزا محدود می‌شود.
                                  </p>
                                </div>
                              </div>

                              <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl space-y-2">
                                <h5 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                                  ⚡ چیزی که تقریباً هیچ‌کدام از رقبا انجام نمی‌دهند (فرصت طلایی آموزش‌های تخصصی):
                                </h5>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-right">
                                  <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                                    <span className="text-[11px] font-bold text-indigo-400 block mb-1">مهندسی برق</span>
                                    <p className="text-[10px] text-slate-400 leading-normal">استانداردهای VDE، نرم‌افزارهای EPLAN، PLC، استانداردهای IEC، KNX</p>
                                  </div>
                                  <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                                    <span className="text-[11px] font-bold text-indigo-400 block mb-1">مهندسی مکانیک</span>
                                    <p className="text-[10px] text-slate-400 leading-normal">استانداردهای DIN، کدهای API، نرم‌افزار SolidWorks، سیستم‌های SAP PM، ANSYS</p>
                                  </div>
                                  <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                                    <span className="text-[11px] font-bold text-indigo-400 block mb-1">مهندسی عمران</span>
                                    <p className="text-[10px] text-slate-400 leading-normal">آشنایی با Eurocode، نرم‌افزارهای Revit، متدولوژی BIM و Civil 3D</p>
                                  </div>
                                  <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                                    <span className="text-[11px] font-bold text-indigo-400 block mb-1">حوزه IT و نرم‌افزار</span>
                                    <p className="text-[10px] text-slate-400 leading-normal">رایانش ابری Azure و AWS، ابزارهای Kubernetes، Docker، مفاهیم CI/CD</p>
                                  </div>
                                </div>
                              </div>

                              <div className="p-5 bg-gradient-to-r from-slate-900 via-indigo-950/60 to-indigo-900/50 border border-indigo-500/30 rounded-xl text-center space-y-1.5">
                                <h5 className="text-xs font-bold text-indigo-300">تحول اساسی در جایگاه برند جهانبان:</h5>
                                <p className="text-xs text-slate-200 font-light leading-relaxed max-w-3xl mx-auto">
                                  به جای اینکه مثل بقیه بگویید <span className="text-amber-400 font-semibold">«ما برای شما ویزا می‌گیریم»</span>، جهانبان با پروموت این استراتژی می‌گوید: <br />
                                  <span className="text-indigo-400 font-bold text-sm bg-indigo-500/10 px-3 py-1 rounded-lg inline-block mt-2">«ما شما را دقیقا به سطح استخدام توسط کارفرمای آلمانی می‌رسانیم.»</span>
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Brand Positioning Panel */}
                      <div className="p-6 bg-gradient-to-tr from-slate-950 via-slate-900 to-indigo-950/40 border border-amber-500/20 rounded-2xl print-card space-y-5 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-40 h-40 bg-gradient-to-tr from-amber-500/5 to-transparent rounded-tr-full pointer-events-none" />
                        
                        <div className="text-center space-y-2">
                          <span className="text-[10px] text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full font-bold">پیشنهاد استراتژیک جایگاه برند (Brand Positioning)</span>
                          <h4 className="text-md lg:text-lg font-black bg-gradient-to-r from-amber-400 via-indigo-300 to-white bg-clip-text text-transparent">
                            اولین Career Migration Platform ایران
                          </h4>
                          <p className="text-xs text-slate-300 font-light max-w-2xl mx-auto leading-relaxed">
                            به جای رقابت با مؤسسات سنتی و اداری مهاجرت، گروه شرکت‌های جهانبان می‌تواند با تمرکز روی ارزش پیشنهادی بی‌رقیب «آماده‌سازی برای استخدام»، خود را در یک دسته‌بندی کاملاً جدید و بدون رقیب قرار دهد.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                          {[
                            { title: "۱. تحلیل رزومه با هوش مصنوعی", desc: "بررسی خودکار و سریع نقاط ضعف رزومه متقاضی بر اساس الگوهای برتر کارفرما." },
                            { title: "۲. ارزیابی مهارت‌های تخصصی", desc: "سنجش سطح دانش متقاضی در حوزه نرم‌افزارها و استانداردهای حرفه‌ای روز." },
                            { title: "۳. تعیین فاصله تا استانداردهای بازار هدف", desc: "ارائه خروجی عینی از تفاوت مهارت‌های فعلی فرد با استانداردهای کشور آلمان." },
                            { title: "۴. نقشه راه شخصی‌سازی‌شده برای هر شغل", desc: "چیدمان گام به گام مسیر ارتقای مهارت و طی کردن فرآیند پذیرش تحصیلی یا کاری." },
                            { title: "۵. آموزش نرم‌افزارها و استانداردهای مورد نیاز", desc: "تدریس مباحث کلیدی مثل EPLAN, BIM, Eurocode, Docker و VDE به صورت کاربردی." },
                            { title: "۶. شبیه‌سازی مصاحبه فنی و منابع انسانی", desc: "آماده‌سازی همه‌جانبه متقاضی جهت موفقیت قاطع در جلسات مصاحبه با مدیران آلمانی." },
                            { title: "۷. ساخت رزومه و پروفایل حرفه‌ای", desc: "تنظیم تخصصی انگیزه‌نامه، رزومه و حساب لینکدین متقاضی منطبق بر استانداردهای غربی." },
                            { title: "۸. اتصال به فرصت‌های شغلی", desc: "هماهنگی مستقیم با کارفرمایان معتبر بین‌المللی و تسریع معرفی متقاضیان توانمند." }
                          ].map((feat, fIdx) => (
                            <div key={fIdx} className="p-4 bg-slate-900/60 border border-slate-800/80 hover:border-amber-500/30 hover:bg-slate-900 rounded-xl transition-all space-y-1.5 group cursor-default">
                              <span className="text-[10px] text-amber-400 font-bold group-hover:text-amber-300 transition-colors">بخش {fIdx + 1}</span>
                              <h5 className="text-xs font-bold text-slate-200 group-hover:text-slate-100 transition-colors">{feat.title}</h5>
                              <p className="text-[10px] text-slate-400 font-light leading-relaxed">{feat.desc}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ACTIVE TAB 6: CAMPAIGN FINALIZATION CHECKLIST */}
                  {activeTab === "checklist" && (
                    <div className="space-y-6 text-right animate-fade-in" dir="rtl">
                      {/* Intro Banner & Progress */}
                      <div className="p-6 bg-gradient-to-l from-slate-900 to-slate-950 border border-slate-800/80 rounded-2xl print-card space-y-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-indigo-500/5 to-transparent rounded-bl-full pointer-events-none" />
                        
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                          <div className="space-y-2">
                            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                              <ClipboardCheck className="w-5 h-5 text-indigo-400 animate-pulse" />
                              چک‌لیست نهایی‌سازی و آمادگی انتشار کمپین گروه جهانبان
                            </h3>
                            <p className="text-xs text-slate-400 font-light leading-relaxed max-w-2xl">
                              قبل از آغاز رسمی هرگونه فعالیت تبلیغاتی یا تخصیص بودجه، راستی‌آزمایی گام‌های زیر جهت تضمین سلامت سیستم لیدگیری، دقت مانیتورینگ آنالیتیکس و توجیه کامل تیم فروش جهانبان الزامی است.
                            </p>
                          </div>

                          {/* Dynamic Progress Indicator */}
                          <div className="flex items-center gap-4 bg-slate-900/60 p-4 rounded-xl border border-slate-800 shrink-0">
                            <div className="relative w-16 h-16 flex items-center justify-center">
                              {/* Simple Circular Progress using SVG */}
                              <svg className="w-full h-full transform -rotate-90">
                                <circle
                                  cx="32"
                                  cy="32"
                                  r="26"
                                  stroke="#1e293b"
                                  strokeWidth="5"
                                  fill="transparent"
                                />
                                <circle
                                  cx="32"
                                  cy="32"
                                  r="26"
                                  stroke="#6366f1"
                                  strokeWidth="5"
                                  fill="transparent"
                                  strokeDasharray={`${2 * Math.PI * 26}`}
                                  strokeDashoffset={`${2 * Math.PI * 26 * (1 - (checklist.filter(i => i.completed).length / (checklist.length || 1)))}`}
                                  className="transition-all duration-500 ease-out"
                                />
                              </svg>
                              <span className="absolute text-xs font-bold font-mono text-slate-200">
                                {Math.round((checklist.filter(i => i.completed).length / (checklist.length || 1)) * 100)}٪
                              </span>
                            </div>
                            <div className="space-y-0.5">
                              <span className="text-[10px] text-slate-400 block font-light">میزان آمادگی انتشار:</span>
                              <span className="text-xs font-bold text-indigo-400">
                                {checklist.filter(i => i.completed).length} از {checklist.length} تسک تایید شده
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Visual Status Bar & Message */}
                        <div className="space-y-2 pt-2 border-t border-slate-800/80">
                          <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500 transition-all duration-500"
                              style={{ width: `${Math.round((checklist.filter(i => i.completed).length / (checklist.length || 1)) * 100)}%` }}
                            />
                          </div>
                          
                          <p className="text-xs font-semibold">
                            {(() => {
                              const percentage = Math.round((checklist.filter(i => i.completed).length / (checklist.length || 1)) * 100);
                              if (percentage === 0) {
                                return <span className="text-amber-400">⚠️ شروع نشده - لطفا قبل از لانچ کمپین گام‌های زیر را پایش و تایید کنید.</span>;
                              } else if (percentage < 50) {
                                return <span className="text-amber-400">⏳ در حال انجام - بخشی از نیازمندی‌های پایه کمپین هنوز بررسی و تایید نشده‌اند.</span>;
                              } else if (percentage < 100) {
                                return <span className="text-indigo-400">🚀 نزدیک به انتشار - چند گام نهایی فنی و هماهنگی تا لانچ موفق کمپین جهانبان باقی مانده است.</span>;
                              } else {
                                return <span className="text-emerald-400">🎉 فوق‌العاده است! تمام کانال‌ها، درگاه‌های لیدگیری، بودجه و طرح‌های گرافیکی با موفقیت راستی‌آزمایی و تایید شدند. کمپین آماده انتشار است.</span>;
                              }
                            })()}
                          </p>
                        </div>
                      </div>

                      {/* Reset and Preset Quick Control */}
                      <div className="flex justify-between items-center no-print bg-slate-900/40 p-4 rounded-xl border border-slate-800/80">
                        <span className="text-xs text-slate-400">برای تغییر وضعیت بررسی تسک‌ها، روی هر گزینه کلیک کنید:</span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setChecklist(prev => prev.map(item => ({ ...item, completed: false })));
                            }}
                            className="text-[11px] text-rose-400 hover:text-rose-300 flex items-center gap-1.5 bg-rose-500/5 hover:bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>بازنشانی کل چک‌لیست</span>
                          </button>
                          <button
                            onClick={() => {
                              setChecklist(prev => prev.map(item => ({ ...item, completed: true })));
                            }}
                            className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5 bg-emerald-500/5 hover:bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>تایید همزمان همه موارد</span>
                          </button>
                        </div>
                      </div>

                      {/* Main Interactive Checklist List */}
                      <div className="grid grid-cols-1 gap-4">
                        {checklist.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => {
                              setChecklist(prev => prev.map(i => i.id === item.id ? { ...i, completed: !i.completed } : i));
                            }}
                            className={`p-5 rounded-2xl border transition-all cursor-pointer flex items-start gap-4 text-right select-none ${
                              item.completed
                                ? "bg-emerald-500/5 border-emerald-500/30 shadow-inner"
                                : "bg-slate-950 border-slate-800/80 hover:border-slate-700 hover:bg-slate-950/80 shadow-md"
                            }`}
                          >
                            {/* Checkbox Icon */}
                            <div className="shrink-0 mt-0.5">
                              {item.completed ? (
                                <CheckSquare className="w-5 h-5 text-emerald-400" />
                              ) : (
                                <Square className="w-5 h-5 text-slate-600 hover:text-slate-500" />
                              )}
                            </div>

                            <div className="space-y-1.5 flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h4 className={`text-xs lg:text-sm font-bold transition-all ${
                                  item.completed ? "text-slate-400 line-through decoration-slate-600" : "text-slate-100"
                                }`}>
                                  {item.title}
                                </h4>
                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                                  item.completed 
                                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                                    : "bg-slate-900 text-slate-400 border-slate-800"
                                }`}>
                                  {item.category}
                                </span>
                              </div>
                              <p className={`text-[11px] lg:text-xs leading-relaxed font-light ${
                                item.completed ? "text-slate-500" : "text-slate-300"
                              }`}>
                                {item.description}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Interactive Custom Task Addition */}
                      <div className="p-5 bg-slate-950 border border-slate-800/80 rounded-2xl space-y-4 no-print">
                        <div className="space-y-1">
                          <h4 className="text-xs font-bold text-slate-200">افزودن تسک اختصاصی و فرعی به چک‌لیست:</h4>
                          <p className="text-[11px] text-slate-400 font-light">در صورتی که کمپین جاری نیاز به بررسی‌های فرعی خاصی دارد، در کادر زیر تسک‌های جدید ثبت کنید:</p>
                        </div>

                        <form 
                          onSubmit={(e) => {
                            e.preventDefault();
                            const form = e.currentTarget;
                            const titleInput = form.elements.namedItem("taskTitle") as HTMLInputElement;
                            const descInput = form.elements.namedItem("taskDesc") as HTMLInputElement;
                            const catInput = form.elements.namedItem("taskCat") as HTMLSelectElement;
                            if (titleInput && titleInput.value.trim()) {
                              const newItem: ChecklistItem = {
                                id: `custom-${Date.now()}`,
                                title: titleInput.value.trim(),
                                description: descInput.value.trim() || "توضیحی برای این مورد وارد نشده است.",
                                category: catInput.value || "تسک مدیر کمپین",
                                completed: false
                              };
                              setChecklist(prev => [...prev, newItem]);
                              titleInput.value = "";
                              descInput.value = "";
                            }
                          }}
                          className="space-y-3"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                            <div className="md:col-span-5">
                              <input
                                name="taskTitle"
                                required
                                placeholder="عنوان تسک نهایی‌سازی (مثلا: هماهنگی نهایی با اینفلوئنسر آلمانی)..."
                                className="w-full text-xs bg-slate-900 border border-slate-800 focus:border-indigo-500/50 rounded-xl px-3.5 py-2.5 text-slate-100 placeholder:text-slate-500 outline-none transition-all"
                              />
                            </div>
                            <div className="md:col-span-4">
                              <input
                                name="taskDesc"
                                placeholder="توضیحات تکمیلی یا جزییات اجرای گام..."
                                className="w-full text-xs bg-slate-900 border border-slate-800 focus:border-indigo-500/50 rounded-xl px-3.5 py-2.5 text-slate-100 placeholder:text-slate-500 outline-none transition-all"
                              />
                            </div>
                            <div className="md:col-span-3">
                              <select
                                name="taskCat"
                                className="w-full text-xs bg-slate-900 border border-slate-800 focus:border-indigo-500/50 rounded-xl px-3.5 py-2.5 text-slate-300 outline-none transition-all"
                              >
                                <option value="فنی و سیستم‌ها">فنی و سیستم‌ها</option>
                                <option value="محتوا و دیزاین">محتوا و دیزاین</option>
                                <option value="بودجه و مالی">بودجه و مالی</option>
                                <option value="فروش و هماهنگی">فروش و هماهنگی</option>
                                <option value="تسک مدیر کمپین">تسک مدیر کمپین</option>
                              </select>
                            </div>
                          </div>
                          
                          <div className="flex justify-end pt-1">
                            <button
                              type="submit"
                              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow cursor-pointer flex items-center gap-1.5"
                            >
                              <Plus className="w-4 h-4" />
                              <span>افزودن به چک‌لیست انتشار</span>
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  )}

                  {/* BOTTOM RE-SAVE UTILITY */}
                  <div className="no-print pt-6 border-t border-slate-800/80 flex justify-between items-center">
                    <span className="text-xs text-slate-500 font-light">طرح شما در تاریخچه مرورگرتان ذخیره شده است.</span>
                    <button
                      onClick={() => {
                        saveToHistoryList(plan);
                        alert("طرح با موفقیت مجدداً ذخیره شد.");
                      }}
                      className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 bg-slate-950 hover:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-800 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>ذخیره دستی مجدد</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="no-print mt-auto border-t border-slate-800/80 py-4 px-8 bg-slate-950 text-center text-[11px] text-slate-500">
        <p>© ۱۴۰۷ - ۱۴۰۵ گروه شرکت‌های جهانبان. طراحی و توسعه اختصاصی بر اساس استراتژی‌های کمپین‌های تاریخی.</p>
      </footer>
    </div>
  );
}
