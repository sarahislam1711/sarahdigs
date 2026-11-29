import fs from "fs";
import path from "path";
import matter from "gray-matter";
import type {
  Project,
  Service,
  Stat,
  ProcessStep,
  PageContent,
  Testimonial,
} from "@shared/schema";

const CONTENT_DIR = path.join(process.cwd(), "content");

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, file), "utf8"));
}

function readProjectMdx(filePath: string): Project {
  const raw = fs.readFileSync(filePath, "utf8");
  const { data } = matter(raw);
  const now = new Date().toISOString();
  return {
    id: data.slug || path.basename(filePath, ".mdx"),
    name: data.name || "",
    slug: data.slug || path.basename(filePath, ".mdx"),
    website: data.website || null,
    industry: data.industry || null,
    projectType: data.projectType || null,
    focus: data.focus || null,
    results: data.results || null,
    iconName: data.iconName || null,
    imageUrl: data.imageUrl || null,
    logoUrl: data.logoUrl || null,
    displayOrder: Number(data.displayOrder) || 0,
    isVisible: data.isVisible === "true" || data.isVisible === true,
    year: data.year ? Number(data.year) : null,
    serviceTags: data.serviceTags || null,
    problem: data.problem || null,
    approach: data.approach || null,
    metricValue: data.metricValue || null,
    metricLabel: data.metricLabel || null,
    status: data.status || "live",
    role: data.role || null,
    timeline: data.timeline || null,
    metaStatus: data.metaStatus || null,
    processSteps: data.processSteps || null,
    beforeStates: data.beforeStates || null,
    afterStates: data.afterStates || null,
    metrics: data.metrics || null,
    gallery: data.gallery || null,
    problemStory: data.problemStory || null,
    createdAt: now,
    updatedAt: now,
  };
}

class FileStorage {
  getProjects(): Project[] {
    const dir = path.join(CONTENT_DIR, "projects");
    if (!fs.existsSync(dir)) return [];
    return fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".mdx"))
      .map((f) => readProjectMdx(path.join(dir, f)))
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  getVisibleProjects(): Project[] {
    return this.getProjects().filter((p) => p.isVisible);
  }

  getProjectBySlug(slug: string): Project | undefined {
    const file = path.join(CONTENT_DIR, "projects", `${slug}.mdx`);
    if (!fs.existsSync(file)) return undefined;
    return readProjectMdx(file);
  }

  getServices(): Service[] {
    try {
      return readJson<Service[]>("services.json").sort(
        (a, b) => a.displayOrder - b.displayOrder,
      );
    } catch {
      return [];
    }
  }

  getServiceBySlug(slug: string): Service | undefined {
    return this.getServices().find((s) => s.slug === slug);
  }

  getStats(): Stat[] {
    try {
      return readJson<Stat[]>("stats.json")
        .filter((s) => s.isVisible)
        .sort((a, b) => a.displayOrder - b.displayOrder);
    } catch {
      return [];
    }
  }

  getProcessSteps(): ProcessStep[] {
    try {
      return readJson<ProcessStep[]>("process-steps.json")
        .filter((s) => s.isVisible)
        .sort((a, b) => a.displayOrder - b.displayOrder);
    } catch {
      return [];
    }
  }

  getPageContent(pageSlug: string): PageContent[] {
    try {
      const pages = readJson<Record<string, Record<string, unknown>>>("pages.json");
      const sections = pages[pageSlug];
      if (!sections || typeof sections !== "object") return [];
      const now = new Date().toISOString();
      return Object.entries(sections).map(([sectionKey, content]) => ({
        id: `${pageSlug}-${sectionKey}`,
        pageSlug,
        sectionKey,
        content,
        updatedAt: now,
      }));
    } catch {
      return [];
    }
  }

  getTestimonials(): Testimonial[] {
    try {
      return readJson<Testimonial[]>("testimonials.json")
        .filter((t) => t.isVisible)
        .sort((a, b) => a.displayOrder - b.displayOrder);
    } catch {
      return [];
    }
  }
}

export const storage = new FileStorage();
