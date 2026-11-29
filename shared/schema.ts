import { z } from "zod";

// ── Project ─────────────────────────────────────────────────────────
export interface Project {
  id: string;
  name: string;
  slug: string;
  website: string | null;
  industry: string | null;
  projectType: string | null;
  focus: string | null;
  results: string | null;
  iconName: string | null;
  imageUrl: string | null;
  logoUrl: string | null;
  displayOrder: number;
  isVisible: boolean;
  year: number | null;
  serviceTags: string[] | null;
  problem: string | null;
  approach: string | null;
  metricValue: string | null;
  metricLabel: string | null;
  status: string | null;
  role: string | null;
  timeline: string | null;
  metaStatus: string | null;
  processSteps: unknown | null;
  beforeStates: string[] | null;
  afterStates: string[] | null;
  metrics: unknown | null;
  gallery: unknown | null;
  problemStory: string | null;
  createdAt: string;
  updatedAt: string;
}

// ── Service ─────────────────────────────────────────────────────────
export interface Service {
  id: string;
  title: string;
  slug: string;
  shortDescription: string | null;
  iconName: string | null;
  heroTitle: string | null;
  heroSubtitle: string | null;
  heroDescription: string | null;
  ctaBookText: string | null;
  ctaServiceText: string | null;
  diagnosticTitle: string | null;
  diagnosticItems: string[] | null;
  promiseText: string | null;
  whatYouGetTitle: string | null;
  whatYouGetDescription: string | null;
  whatYouGetItems: unknown | null;
  whatToExpectItems: string[] | null;
  proofStat: string | null;
  proofText: string | null;
  proofProjectLink: string | null;
  proofProjectTitle: string | null;
  whatYouGetImages: unknown | null;
  proofBeforeImage: string | null;
  proofAfterImage: string | null;
  nextSteps: unknown | null;
  finalCtaTitle: string | null;
  finalCtaSubtitle: string | null;
  finalCtaButtonText: string | null;
  finalCtaMicroProof: string | null;
  heroBackgroundImage: string | null;
  displayOrder: number;
  isVisible: boolean;
  createdAt: string;
  updatedAt: string;
}

// ── Stat ────────────────────────────────────────────────────────────
export interface Stat {
  id: string;
  value: string;
  label: string;
  displayOrder: number;
  isVisible: boolean;
}

// ── ProcessStep ─────────────────────────────────────────────────────
export interface ProcessStep {
  id: string;
  stepNumber: string;
  title: string;
  description: string | null;
  displayOrder: number;
  isVisible: boolean;
}

// ── PageContent ─────────────────────────────────────────────────────
export interface PageContent {
  id: string;
  pageSlug: string;
  sectionKey: string;
  content: unknown;
  updatedAt: string;
}

// ── Testimonial ─────────────────────────────────────────────────────
export interface Testimonial {
  id: string;
  clientName: string;
  clientRole: string | null;
  clientCompany: string | null;
  clientImageUrl: string | null;
  quote: string;
  displayOrder: number;
  isVisible: boolean;
  createdAt: string;
}

// ── Form validation schemas (kept for POST endpoints) ───────────────
export const insertContactInquirySchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  companyWebsite: z.string().nullable().optional(),
  jobRole: z.string().min(1),
  companySize: z.string().min(1),
  projectType: z.string().min(1),
  budget: z.string().min(1),
  message: z.string().min(1),
});

export const insertCustomPlanInquirySchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  businessDescription: z.string().min(1),
  mainChallenge: z.string().min(1),
  selectedModules: z.array(z.string()).nullable().optional(),
  budgetRange: z.string().min(1),
});

export const insertSubscriberSchema = z.object({
  email: z.string().email("please enter a valid email"),
  source: z.string().nullable().optional(),
  assetRequested: z.string().nullable().optional(),
});

export type InsertContactInquiry = z.infer<typeof insertContactInquirySchema>;
export type InsertCustomPlanInquiry = z.infer<typeof insertCustomPlanInquirySchema>;
export type InsertSubscriber = z.infer<typeof insertSubscriberSchema>;
