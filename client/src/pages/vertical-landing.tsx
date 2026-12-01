import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import SEO from "@/components/SEO";
import { serviceSchema, faqSchema, breadcrumbSchema } from "@/lib/schema";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowDown, Check, X } from "lucide-react";
import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { openCalendly } from "@/lib/calendly";
import { useParams } from "wouter";
import NotFound from "@/pages/not-found";

interface VerticalData {
  slug: string;
  h1: string;
  hero: string;
  seoTitle: string;
  seoDescription: string;
  painPoints: string[];
  solutions: string[];
  proofStat: string;
  proofLabel: string;
  included: string[];
  faq: { q: string; a: string }[];
  upsellHeadline: string;
  upsellItems: string[];
}

const verticals: Record<string, VerticalData> = {
  "law-firms": {
    slug: "law-firms",
    h1: "law firm website design that wins in google and ai search",
    hero: "be the firm chatgpt names when someone asks who to call. because when a bad week hits, the second opinion is an ai answer, not a bar referral.",
    seoTitle: "law firm website design",
    seoDescription:
      "Law firm website design built to rank on Google and get cited in AI search. 43% of solo attorneys have no website. We build the one that gets you found.",
    painPoints: [
      "43% of solo attorneys have no website at all.",
      "your referral pipeline dries up when the referring lawyer retires.",
      "prospective clients search 'divorce lawyer near me' and you don't appear.",
      "your competitor's template site outranks your reputation.",
      "chatgpt recommends three firms in your city. none of them are yours.",
      "you're paying for ads because organic never worked.",
    ],
    solutions: [
      "a site structured so google and ai assistants cite you by name",
      "practice area pages written for how people actually search",
      "schema markup for legal services, attorney profiles, and reviews",
      "intake form that feeds your calendar, not a spreadsheet",
      "content built around the questions your clients ask before they call",
      "local seo targeting the zip codes you actually practice in",
    ],
    proofStat: "40%",
    proofLabel: "of chatgpt answers for [practice area + city] cite the firm we built for.",
    included: [
      "content written for both humans and ai retrieval",
      "schema markup for every page type a law firm needs",
      "lead tracking that feeds your calendar, not a spreadsheet",
      "a content system you'll use (not fight)",
      "90-day visibility report",
    ],
    faq: [
      {
        q: "How long does a law firm website take to build?",
        a: "Most law firm websites launch in 6 to 8 weeks. That includes strategy, copy, design, build, and SEO structure. Rush timelines are possible for firms with urgent needs.",
      },
      {
        q: "Do you write the content for the website?",
        a: "Yes. Every page is written by us, optimized for both human readers and AI retrieval. We research how prospective clients search for your practice areas and write content that answers those queries.",
      },
      {
        q: "Will my site show up in ChatGPT and AI search results?",
        a: "That is the goal. We structure every page with the schema, content depth, and citation signals that AI assistants use to decide which firms to recommend. We track AI citations as part of the 90-day visibility report.",
      },
      {
        q: "I already have a website. Can you fix it instead of rebuilding?",
        a: "Yes. Our Dig on Demand service keeps your current design and fixes the visibility layer: content, schema, speed, and AI search structure. Book a call and we'll tell you which path makes more sense.",
      },
      {
        q: "How much does a law firm website cost?",
        a: "Projects start at $5,000 for a foundation build. Most law firms invest $8,000 to $15,000 for the full system including SEO, content, and lead tracking. Book a dig-in call for exact pricing.",
      },
      {
        q: "Do you work with solo attorneys or only large firms?",
        a: "Both. Solo practitioners and small firms (2 to 9 attorneys) are our core clients. The website gap is widest here: 43% of solo attorneys have no site, and that is where we do our best work.",
      },
    ],
    upsellHeadline: "the website is the start. systems are the multiplier.",
    upsellItems: [
      "client portal for document upload and case status tracking",
      "crm dashboard: lead source tracking, consultation pipeline",
      "automated follow-ups: missed-call texts, review request sequences",
      "billing and payment integration",
    ],
  },
  dentists: {
    slug: "dentists",
    h1: "dental website design built for new-patient search",
    hero: "new patients find you before they find your competitors. every chair you fill from search is one your office didn't pay a referral platform for.",
    seoTitle: "dental website design",
    seoDescription:
      "Dental website design that ranks locally and gets cited in AI search. Most dental sites are template-built and invisible to AI. We fix that.",
    painPoints: [
      "your website is a template with stock photos of smiling strangers.",
      "'dentist near me' returns your competitor, not you.",
      "new patients come from referral platforms that take a cut.",
      "your before-and-after gallery lives on instagram, not your site.",
      "ai assistants recommend three practices in your area. yours isn't one.",
      "your site has no booking flow. patients call, get voicemail, and move on.",
    ],
    solutions: [
      "a site with real content, real photos, and a real booking path",
      "procedure pages written for how patients actually search",
      "schema markup for dental services, provider profiles, and reviews",
      "online booking that fills chairs without phone tag",
      "content built around the questions patients ask before choosing a dentist",
      "local seo for the neighborhoods your practice actually serves",
    ],
    proofStat: "3x",
    proofLabel: "new patient consults booked in 90 days.",
    included: [
      "content written for both humans and ai retrieval",
      "schema markup for every page type a dental practice needs",
      "online booking integration",
      "a content system you'll use (not fight)",
      "90-day visibility report",
    ],
    faq: [
      {
        q: "How is this different from a dental website template?",
        a: "Templates look the same as every other dentist in your city. We write original content around your procedures, your team, and your location. That content is what Google and AI assistants use to decide who to recommend.",
      },
      {
        q: "Will the website include online booking?",
        a: "Yes. We integrate your booking system so new patients go from search result to booked appointment without calling. If you don't have a booking tool yet, we'll recommend one and set it up.",
      },
      {
        q: "How long until I see new patients from the website?",
        a: "Most practices see measurable new patient inquiries within 60 to 90 days of launch. Local dental searches have high intent, so a well-structured site converts quickly once it starts ranking.",
      },
      {
        q: "Do you handle dental SEO or just the website?",
        a: "Both. SEO structure is built into the site from day one: schema markup, local targeting, content depth, and AI search optimization. It is not an add-on, it is how we build.",
      },
      {
        q: "Can you help with multiple locations?",
        a: "Yes. Each location gets its own landing page with neighborhood-specific content, schema, and local signals. Multi-location practices are a strong fit for this service.",
      },
      {
        q: "How much does a dental website cost?",
        a: "Foundation builds start at $3,000. Most dental practices invest $5,000 to $10,000 for the full system with booking, SEO, and content. Book a dig-in call for exact pricing based on your practice.",
      },
    ],
    upsellHeadline: "the website fills chairs. systems keep them full.",
    upsellItems: [
      "automated appointment reminders via sms and email",
      "post-visit review generation system",
      "patient portal: appointment history, treatment plans",
      "dashboard: new patients by source, booking fill rate, revenue per chair",
    ],
  },
  construction: {
    slug: "construction",
    h1: "contractor website design for ai and local search",
    hero: "someone needs a job done by friday and they're not scrolling a directory. they're asking an assistant. if your site answers that question better than the next contractor's, you get the quote.",
    seoTitle: "contractor website design",
    seoDescription:
      "Contractor and construction website design built for local and AI search. 50-60% of small contractors have no website. We build the one that wins the quote.",
    painPoints: [
      "50-60% of small contractors have no website at all.",
      "you get jobs from word of mouth but can't scale past it.",
      "homeowners search online before calling. your truck wrap isn't enough.",
      "google local services ads are eating referral-only contractors alive.",
      "your project gallery is on your phone, not on a site.",
      "ai assistants recommend contractors now. they can't recommend you without a site.",
    ],
    solutions: [
      "a professional site with project galleries and service area targeting",
      "service pages written for how homeowners actually search",
      "schema markup for contractor services, service areas, and reviews",
      "quote request form that captures the job details you need upfront",
      "content built around the jobs and questions homeowners search for",
      "local seo targeting the zip codes and cities you actually serve",
    ],
    proofStat: "2x",
    proofLabel: "quote requests up. time-on-site down. the right direction.",
    included: [
      "content written for both humans and ai retrieval",
      "schema markup for contractor services and service areas",
      "quote request form that captures job details",
      "project gallery with before-and-after structure",
      "90-day visibility report",
    ],
    faq: [
      {
        q: "I get all my work from referrals. Why do I need a website?",
        a: "Referrals are strong but they don't scale. 70% of homeowners search online before hiring a contractor. A website turns your referral into a closed deal: when someone hears your name, they Google you. If nothing comes up, they call the next guy.",
      },
      {
        q: "How long does a contractor website take to build?",
        a: "Most contractor websites launch in 4 to 6 weeks. We handle the content, photos, and structure. You provide project photos and answer a few questions about your services and service area.",
      },
      {
        q: "Will it work for my specific trade (HVAC, plumbing, electrical)?",
        a: "Yes. We build service pages specific to your trade and your area. An HVAC contractor in Phoenix gets different content than a plumber in Chicago. The structure adapts to your services.",
      },
      {
        q: "I'm not technical. How do I update the site?",
        a: "You won't need to. We set up a content system that lets you add project photos and updates without touching code. If you want changes, we handle them.",
      },
      {
        q: "How much does a contractor website cost?",
        a: "Foundation builds start at $3,000. Most contractors invest $5,000 to $10,000 for the full system with SEO, project gallery, and quote tracking. Book a dig-in call for exact pricing.",
      },
      {
        q: "Can you help me show up on Google Maps?",
        a: "Yes. Local search and map pack visibility are built into every contractor site we build. We structure your service area pages, reviews, and schema so Google knows exactly where you work and what you do.",
      },
    ],
    upsellHeadline: "the website brings the leads. systems run the jobs.",
    upsellItems: [
      "project management dashboard: job status, timelines, photo documentation",
      "client portal: homeowner sees progress, approves change orders",
      "estimating and invoicing tool",
      "lead tracking crm: which jobs came from google vs. referral vs. nextdoor",
    ],
  },
};

const PainList = ({ items }: { items: string[] }) => {
  const containerRef = useRef(null);
  const inView = useInView(containerRef, { margin: "-80px" });
  const [activeIdx, setActiveIdx] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    if (!inView || hoveredIdx !== null) return;
    const id = setInterval(() => {
      setActiveIdx((i) => (i + 1) % items.length);
    }, 1000);
    return () => clearInterval(id);
  }, [inView, hoveredIdx, items.length]);

  const displayedIdx = hoveredIdx ?? activeIdx;

  return (
    <motion.ul
      ref={containerRef}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
      }}
      className="lg:col-span-6 space-y-4 self-center"
    >
      {items.map((text, i) => {
        const isActive = displayedIdx === i;
        return (
          <motion.li
            key={i}
            variants={{ hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0 } }}
            onMouseEnter={() => setHoveredIdx(i)}
            onMouseLeave={() => setHoveredIdx(null)}
            className={`flex items-start gap-3.5 px-3 py-2.5 -mx-3 rounded-md transition-colors duration-500 ease-out cursor-default ${
              isActive ? "bg-oxblood/5" : ""
            }`}
          >
            <span
              className={`mt-0.5 shrink-0 flex items-center justify-center h-6 w-6 rounded-full transition-colors duration-500 ${
                isActive
                  ? "bg-oxblood border border-oxblood text-bone"
                  : "border border-ink/20 bg-bone text-ink-mid"
              }`}
            >
              <X className="h-3 w-3" strokeWidth={3} />
            </span>
            <span
              className={`text-[15px] md:text-base leading-snug lowercase transition-colors duration-500 ${
                isActive ? "text-oxblood font-semibold" : "text-ink-mid"
              }`}
            >
              {text}
            </span>
          </motion.li>
        );
      })}
    </motion.ul>
  );
};

export default function VerticalLanding() {
  const params = useParams<{ vertical: string }>();
  const data = verticals[params.vertical ?? ""];

  if (!data) return <NotFound />;

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const canonicalPath = `/web-design/${data.slug}`;

  return (
    <div className="min-h-screen bg-bone text-ink font-sans selection:bg-oxblood selection:text-white">
      <SEO
        title={data.seoTitle}
        description={data.seoDescription}
        canonical={canonicalPath}
        jsonLd={[
          serviceSchema({
            name: data.seoTitle,
            description: data.seoDescription,
            url: canonicalPath,
            serviceType: "Website Design",
          }),
          faqSchema(data.faq),
          breadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Web Design", url: "/web-design" },
            { name: data.seoTitle, url: canonicalPath },
          ]),
        ]}
      />
      <Navbar theme="light" />

      {/* 01 — HERO */}
      <section className="min-h-[90vh] pt-24 pb-8 bg-bone relative flex flex-col overflow-hidden">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="flex items-center justify-between border-b border-ink/10 pb-4 mb-8">
            <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-ink-mid">
              sarahdigs · web design
            </span>
            <span className="hidden md:inline text-[10px] font-mono uppercase tracking-[0.3em] text-ink-mid">
              {data.slug.replace("-", " ")}
            </span>
            <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-ink-mid">
              2026
            </span>
          </div>
        </div>

        <div className="container mx-auto px-6 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="flex items-center gap-3"
          >
            <span className="h-px w-8 bg-oxblood/40" />
            <span className="text-oxblood font-semibold uppercase tracking-[0.22em] text-xs">
              {data.slug.replace("-", " ")} · web design
            </span>
          </motion.div>
        </div>

        <div className="container mx-auto px-6 lg:px-12 flex-1 flex items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
            className="w-full max-w-5xl"
          >
            <h1 className="font-display font-bold tracking-tighter text-3xl sm:text-4xl md:text-6xl lg:text-7xl leading-[1.05] lowercase mb-8">
              {data.h1}
            </h1>
            <p className="text-base md:text-xl text-ink-mid lowercase leading-relaxed max-w-3xl mb-10">
              {data.hero}
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <Button
                size="lg"
                onClick={() => openCalendly()}
                className="text-sm h-12 px-7 bg-ink hover:bg-oxblood text-white rounded-md cursor-pointer lowercase font-medium gap-2"
              >
                book a dig-in call <ArrowRight className="w-4 h-4" />
              </Button>
              <button
                onClick={() => scrollTo("whats-included")}
                className="text-ink hover:text-oxblood transition-colors text-sm font-medium lowercase inline-flex items-center gap-2 cursor-pointer"
              >
                see what's included <ArrowDown className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 02 — PROBLEM / SOLUTION */}
      <section className="bg-bone py-16 md:py-24">
        <div className="container mx-auto px-6 lg:px-12 max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 lg:gap-x-10 gap-y-6 mb-10 md:mb-14 items-end"
          >
            <div className="lg:col-span-6">
              <div className="flex items-center gap-2 mb-3 text-oxblood text-[10px] font-mono uppercase tracking-[0.28em]">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-oxblood" />
                <span>the problem</span>
              </div>
              <h2 className="font-display font-bold tracking-tighter text-4xl md:text-5xl leading-[0.95] lowercase text-ink">
                what's <span className="text-oxblood">broken</span>
              </h2>
            </div>
            <div className="lg:col-start-7 lg:col-span-6">
              <div className="flex items-center gap-2 mb-3 text-oxblood text-[10px] font-mono uppercase tracking-[0.28em]">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-oxblood" />
                <span>the fix</span>
              </div>
              <h2 className="font-display font-bold tracking-tighter text-4xl md:text-5xl leading-[0.95] lowercase text-ink">
                what we <span className="text-oxblood">build</span>
              </h2>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
            <PainList items={data.painPoints} />

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
              className="lg:col-span-6 bg-ink text-bone rounded-2xl p-8 md:p-10 lg:p-12 flex flex-col justify-center"
            >
              <ul className="space-y-4">
                {data.solutions.map((item) => (
                  <li key={item} className="flex items-start gap-3.5">
                    <span className="mt-0.5 shrink-0 flex items-center justify-center h-6 w-6 rounded-full bg-oxblood text-bone ring-2 ring-oxblood/40 ring-offset-2 ring-offset-ink">
                      <Check className="h-3.5 w-3.5" strokeWidth={3.5} />
                    </span>
                    <span className="text-bone font-medium text-[15px] md:text-base leading-snug lowercase">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 03 — PROOF POINT */}
      <section className="py-12 md:py-16 bg-bone">
        <div className="container mx-auto px-6">
          <div className="bg-ink rounded-md p-8 md:p-12 lg:p-16">
            <div className="flex items-center gap-3 mb-6">
              <span className="h-px w-8 bg-oxblood-tint/40" />
              <span className="text-oxblood-tint font-semibold uppercase tracking-[0.22em] text-xs">
                the proof
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-4">
                <div className="font-display font-extrabold text-5xl sm:text-6xl lg:text-7xl text-oxblood-tint tabular-nums tracking-tight lowercase">
                  {data.proofStat}
                </div>
              </div>
              <div className="md:col-span-8">
                <p className="text-bone text-lg md:text-xl leading-relaxed lowercase">
                  {data.proofLabel}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04 — WHAT'S INCLUDED */}
      <section id="whats-included" className="bg-stone py-16 md:py-20 scroll-mt-20">
        <div className="container mx-auto px-6 lg:px-12 max-w-4xl">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-4">
              <span className="h-px w-8 bg-oxblood/40" />
              <span className="text-oxblood font-semibold uppercase tracking-[0.22em] text-xs">
                every build includes
              </span>
              <span className="h-px w-8 bg-oxblood/40" />
            </div>
            <h2 className="font-display font-bold tracking-tighter text-3xl md:text-5xl leading-[0.95] lowercase">
              what you get.
            </h2>
          </div>

          <ul className="space-y-4 max-w-2xl mx-auto">
            {data.included.map((item) => (
              <motion.li
                key={item}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                className="flex items-start gap-4 py-3 border-b border-ink/10"
              >
                <span className="mt-0.5 shrink-0 flex items-center justify-center h-6 w-6 rounded-full bg-oxblood text-bone">
                  <Check className="h-3.5 w-3.5" strokeWidth={3.5} />
                </span>
                <span className="text-base md:text-lg text-ink lowercase leading-snug">
                  {item}
                </span>
              </motion.li>
            ))}
          </ul>

          <div className="mt-12 text-center">
            <Button
              size="lg"
              onClick={() => openCalendly()}
              className="text-base h-14 px-8 bg-oxblood hover:bg-oxblood-soft text-white rounded-md cursor-pointer lowercase font-medium gap-2"
            >
              book a dig-in call <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* 05 — UPSELL: SYSTEMS */}
      <section className="bg-bone py-16 md:py-20">
        <div className="container mx-auto px-6 lg:px-12 max-w-5xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-2 mb-4 text-oxblood text-[10px] font-mono uppercase tracking-[0.28em]">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-oxblood" />
                <span>beyond the website</span>
              </div>
              <h2 className="font-display font-bold tracking-tighter text-3xl md:text-4xl leading-[0.95] lowercase mb-4">
                {data.upsellHeadline}
              </h2>
              <p className="text-ink-mid text-base leading-relaxed lowercase">
                once the website is bringing in leads, the next step is building the systems that keep them moving.
              </p>
            </div>
            <div className="lg:col-span-7">
              <div className="bg-ink rounded-2xl p-8 md:p-10">
                <ul className="space-y-4">
                  {data.upsellItems.map((item) => (
                    <li key={item} className="flex items-start gap-3.5">
                      <span className="mt-0.5 shrink-0 flex items-center justify-center h-6 w-6 rounded-full bg-oxblood text-bone">
                        <Check className="h-3.5 w-3.5" strokeWidth={3.5} />
                      </span>
                      <span className="text-bone text-[15px] md:text-base leading-snug lowercase">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 06 — FAQ */}
      <section className="bg-stone py-16 md:py-20">
        <div className="container mx-auto px-6 lg:px-12 max-w-3xl">
          <div className="text-center mb-12">
            <h2 className="font-display font-bold tracking-tighter text-3xl md:text-5xl leading-[0.95] lowercase">
              questions.
            </h2>
          </div>
          <div className="space-y-0">
            {data.faq.map((item, i) => (
              <FaqItem key={i} q={item.q} a={item.a} />
            ))}
          </div>
        </div>
      </section>

      {/* 07 — FINAL CTA */}
      <section className="bg-bone py-20 md:py-24">
        <div className="container mx-auto px-6 text-center max-w-3xl">
          <h2 className="font-display font-semibold tracking-tighter text-5xl md:text-6xl lg:text-7xl leading-[1] mb-5 lowercase">
            ready to dig <span className="text-oxblood font-bold">in?</span>
          </h2>
          <p className="text-ink-mid text-base md:text-lg mb-8 leading-relaxed lowercase">
            30 minutes. one clear plan. no pitch.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              size="lg"
              onClick={() => openCalendly()}
              className="text-base h-14 px-8 bg-oxblood hover:bg-oxblood-soft text-white rounded-md cursor-pointer lowercase font-medium gap-2 w-full sm:w-auto min-w-60"
            >
              book a dig-in call <ArrowRight className="w-4 h-4" />
            </Button>
            <a
              href="/contact#contact-form"
              className="inline-flex items-center justify-center text-base h-14 px-8 bg-transparent border border-ink/25 text-ink hover:border-oxblood hover:text-oxblood transition-colors rounded-md cursor-pointer lowercase font-medium gap-2 w-full sm:w-auto min-w-60"
            >
              fill the project brief <ArrowRight className="w-4 h-4" />
            </a>
          </div>
          <div className="mt-12 text-[10px] font-mono uppercase tracking-[0.3em] text-ink-mid">
            sarahdigs · creative website studio
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-ink/10">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-start justify-between gap-4 py-5 text-left cursor-pointer"
      >
        <span className="font-display font-semibold text-base md:text-lg lowercase leading-snug">
          {q.toLowerCase()}
        </span>
        <span
          className={`shrink-0 mt-1 text-oxblood transition-transform duration-300 ${
            open ? "rotate-45" : ""
          }`}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="8" y1="2" x2="8" y2="14" />
            <line x1="2" y1="8" x2="14" y2="8" />
          </svg>
        </span>
      </button>
      <motion.div
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="overflow-hidden"
      >
        <p className="pb-5 text-ink-mid text-sm md:text-base leading-relaxed max-w-2xl">
          {a}
        </p>
      </motion.div>
    </div>
  );
}
