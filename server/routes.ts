import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { sendCustomPlanEmail, sendContactEmail, sendWelcomeEmail } from "./email";
import {
  insertContactInquirySchema,
  insertCustomPlanInquirySchema,
  insertSubscriberSchema,
} from "@shared/schema";

export function registerRoutes(app: Express): Server {
  // ── Health ──────────────────────────────────────────────────────────
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // ── Sitemap ─────────────────────────────────────────────────────────
  app.get("/sitemap.xml", async (_req, res) => {
    const SITE = "https://www.sarahdigs.com";
    type SitemapUrl = { loc: string; priority: string; changefreq: string };
    const staticUrls: SitemapUrl[] = [
      { loc: "/", priority: "1.0", changefreq: "weekly" },
      { loc: "/about", priority: "0.8", changefreq: "monthly" },
      { loc: "/contact", priority: "0.7", changefreq: "monthly" },
      { loc: "/projects", priority: "0.8", changefreq: "weekly" },
      { loc: "/the-full-dig", priority: "0.9", changefreq: "monthly" },
      { loc: "/dig-on-demand", priority: "0.8", changefreq: "monthly" },
      { loc: "/dig-in-consultations", priority: "0.9", changefreq: "monthly" },
      { loc: "/privacy", priority: "0.3", changefreq: "yearly" },
      { loc: "/terms", priority: "0.3", changefreq: "yearly" },
    ];
    try {
      const projects = storage.getVisibleProjects();
      const dynamic: SitemapUrl[] = projects.map((p) => ({
        loc: `/projects/${p.slug}`,
        priority: "0.7",
        changefreq: "monthly",
      }));
      const all = [...staticUrls, ...dynamic];
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all
        .map(
          (u) =>
            `  <url>\n    <loc>${SITE}${u.loc}</loc>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`,
        )
        .join("\n")}\n</urlset>\n`;
      res.set("Content-Type", "application/xml").send(xml);
    } catch (error) {
      console.error("Error generating sitemap:", error);
      res.status(500).send("sitemap error");
    }
  });

  // ── Projects ────────────────────────────────────────────────────────
  app.get("/api/projects", (_req, res) => {
    try {
      res.json(storage.getVisibleProjects());
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  app.get("/api/projects/:slug", (req, res) => {
    try {
      const project = storage.getProjectBySlug(req.params.slug);
      if (!project || !project.isVisible) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      console.error("Error fetching project:", error);
      res.status(500).json({ error: "Failed to fetch project" });
    }
  });

  // ── Services ────────────────────────────────────────────────────────
  app.get("/api/services", (_req, res) => {
    try {
      res.json(storage.getServices().filter((s) => s.isVisible));
    } catch (error) {
      console.error("Error fetching services:", error);
      res.status(500).json({ error: "Failed to fetch services" });
    }
  });

  app.get("/api/services/:slug", (req, res) => {
    try {
      const service = storage.getServiceBySlug(req.params.slug);
      if (!service || !service.isVisible) {
        return res.status(404).json({ error: "Service not found" });
      }
      res.json(service);
    } catch (error) {
      console.error("Error fetching service:", error);
      res.status(500).json({ error: "Failed to fetch service" });
    }
  });

  // ── Stats ───────────────────────────────────────────────────────────
  app.get("/api/stats", (_req, res) => {
    try {
      res.json(storage.getStats());
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // ── Process steps ───────────────────────────────────────────────────
  app.get("/api/process-steps", (_req, res) => {
    try {
      res.json(storage.getProcessSteps());
    } catch (error) {
      console.error("Error fetching process steps:", error);
      res.status(500).json({ error: "Failed to fetch process steps" });
    }
  });

  // ── Page content ────────────────────────────────────────────────────
  app.get("/api/page-content/:pageSlug", (req, res) => {
    try {
      const contentList = storage.getPageContent(req.params.pageSlug);
      const contentMap = contentList.reduce(
        (acc, c) => {
          acc[c.sectionKey] = c.content;
          return acc;
        },
        {} as Record<string, unknown>,
      );
      res.json(contentMap);
    } catch (error) {
      console.error("Error fetching page content:", error);
      res.status(500).json({ error: "Failed to fetch page content" });
    }
  });

  // ── Testimonials ────────────────────────────────────────────────────
  app.get("/api/testimonials", (_req, res) => {
    try {
      res.json(storage.getTestimonials());
    } catch (error) {
      console.error("Error fetching testimonials:", error);
      res.status(500).json({ error: "Failed to fetch testimonials" });
    }
  });

  // ── Settings (returns empty now) ────────────────────────────────────
  app.get("/api/settings", (_req, res) => {
    res.json({});
  });

  // ── Contact form ────────────────────────────────────────────────────
  app.post("/api/contact", async (req, res) => {
    try {
      const validatedData = insertContactInquirySchema.parse(req.body);
      sendContactEmail({
        ...validatedData,
        companyWebsite: validatedData.companyWebsite ?? undefined,
      }).catch((err) => {
        console.error("Failed to send contact email:", err);
      });
      res.status(201).json({ ok: true });
    } catch (error) {
      console.error("Error processing contact form:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  // ── Custom plan inquiry ─────────────────────────────────────────────
  app.post("/api/custom-plan", async (req, res) => {
    try {
      const validatedData = insertCustomPlanInquirySchema.parse(req.body);
      sendCustomPlanEmail(req.body).catch((err) => {
        console.error("Failed to send custom plan email:", err);
      });
      res.status(201).json({ ok: true });
    } catch (error) {
      console.error("Error processing custom plan:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  // ── Subscribe (email capture) ───────────────────────────────────────
  app.post("/api/subscribe", async (req, res) => {
    try {
      const validatedData = insertSubscriberSchema.parse(req.body);
      sendWelcomeEmail({
        email: validatedData.email,
        assetRequested: validatedData.assetRequested ?? undefined,
      }).catch((err) => {
        console.error("Failed to send welcome email:", err);
      });
      res.status(201).json({ ok: true });
    } catch (error) {
      console.error("Error processing subscribe:", error);
      res.status(400).json({ error: "Invalid email" });
    }
  });

  // ── Unsubscribe ─────────────────────────────────────────────────────
  app.get("/api/unsubscribe", (req, res) => {
    const page = (title: string, msg: string) =>
      `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
       <body style="margin:0;background:#E7E2D6;font-family:Inter,Arial,sans-serif;color:#181612;">
         <div style="max-width:460px;margin:12vh auto;background:#F4F1EA;border:1px solid rgba(24,22,18,.08);border-radius:16px;padding:40px 36px;text-align:center;">
           <div style="font-weight:800;font-size:20px;letter-spacing:-.02em;">sarah<span style="color:#6B1421;">digs</span>.</div>
           <h1 style="font-size:24px;margin:20px 0 10px;text-transform:lowercase;">${title}</h1>
           <p style="font-size:15px;line-height:1.6;color:#4A463E;margin:0;">${msg}</p>
           <a href="https://www.sarahdigs.com" style="display:inline-block;margin-top:24px;color:#6B1421;font-weight:600;text-decoration:none;">back to sarahdigs.com &rarr;</a>
         </div>
       </body></html>`;
    res.setHeader("Content-Type", "text/html; charset=UTF-8");
    res.status(200).send(
      page(
        "you're unsubscribed",
        "you won't get any more emails from us. no hard feelings, and you're welcome back anytime.",
      ),
    );
  });

  const httpServer = createServer(app);
  return httpServer;
}
