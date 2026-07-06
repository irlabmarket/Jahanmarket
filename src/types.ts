export interface Overview {
  goal: string;
  primaryMessage: string;
  targetAudience: string;
  kpis: string[];
}

export interface BudgetChannel {
  channel: string;
  percentage: number;
  amountToman: string;
  reason: string;
}

export interface ActionTask {
  jalaliDay: number;
  jalaliDate: string;
  week: number;
  weekday: string;
  theme: string;
  subtheme: string;
  channel: string;
  subChannel: string;
  weight: number;
  notes?: string;

  // Legacy compatibility
  day?: string;
  taskTitle?: string;
  taskDescription?: string;
  estimatedCost?: string;
}

export interface SEOArticle {
  title: string;
  keywords: string[];
  metaDescription: string;
  outline: string[];
}

export interface SocialMediaContent {
  platform: string;
  type: string;
  topic: string;
  hook: string;
  caption: string;
  hashtags: string[];
}

export interface SMSTemplate {
  targetGroup: string;
  text: string;
}

export interface EmailTemplate {
  subject: string;
  body: string;
}

export interface ContentHub {
  seoArticles: SEOArticle[];
  socialMedia: SocialMediaContent[];
  smsTemplates: SMSTemplate[];
  emails: EmailTemplate[];
}

export interface Projections {
  expectedLeads: string;
  expectedConsultations: string;
  conversionRateEstimate: string;
}

export interface Competitor {
  name: string;
  strategy: string;
  strengths: string[];
  weaknesses: string[];
  differentiationSuggestion: string;
}

export interface MarketingPlan {
  campaignName: string;
  overview: Overview;
  budgetAllocation: BudgetChannel[];
  actionPlan: ActionTask[];
  contentHub: ContentHub;
  projections: Projections;
  competitors?: Competitor[];
}

export interface PlanHistory {
  id: string;
  timestamp: string;
  service: string;
  jobOfferField?: string;
  studyLevel?: string;
  budget: string;
  duration: string;
  plan: MarketingPlan;
}
