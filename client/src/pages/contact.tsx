import { Link } from "wouter";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import SEO from "@/components/SEO";
import { pageSchema } from "@/lib/schema";
import { Button } from "@/components/ui/button";
import { Check, X, ArrowRight, Zap, Target, BarChart, Rocket, TrendingDown, Banknote, Puzzle, ChevronDown, ChevronRight } from "lucide-react";
import { motion, useInView, useMotionValue, animate } from "framer-motion";
import { useEffect, useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import contactHero from "@/assets/IMG_6270-opt.jpg";
import { openCalendly } from "@/lib/calendly";

const CountUp = ({ value, label }: { value: string, label: string }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  
  // Parse value to separate number from non-numeric characters
  const match = value.match(/^([^0-9]*)([0-9]+)(.*)$/);
  const prefix = match ? match[1] : "";
  const number = match ? parseInt(match[2]) : 0;
  const suffix = match ? match[3] : value;
  
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (isInView) {
      // Start time
      const start = Date.now();
      const duration = 2000; // 2 seconds

      const update = () => {
        const now = Date.now();
        const progress = Math.min((now - start) / duration, 1);

        if (progress < 1) {
          // Show random number during animation
          // Generate random number with same number of digits as target
          const digits = number.toString().length;
          const min = Math.pow(10, digits - 1);
          const max = Math.pow(10, digits) - 1;
          const random = Math.floor(Math.random() * (max - min + 1)) + min;
          
          setDisplayValue(random);
          requestAnimationFrame(update);
        } else {
          // Set final value
          setDisplayValue(number);
        }
      };
      
      requestAnimationFrame(update);
    }
  }, [isInView, number]);

  return (
    <div ref={ref} className="text-center md:text-left">
       <div className="text-4xl md:text-5xl font-medium text-ink mb-2 tabular-nums tracking-tighter">
         {match ? (
           <>
             {prefix}{displayValue}{suffix}
           </>
         ) : (
           value
         )}
       </div>
       <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-oxblood">{label}</div>
    </div>
  );
};

export default function Contact() {
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);

  useEffect(() => {
    if (window.location.hash === '#contact-form') {
      setTimeout(() => {
        document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    }
  }, []);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    companyWebsite: "",
    jobRole: "Marketing",
    companySize: "1-10",
    projectType: "SEO & Organic Growth",
    budget: "<$5k",
    message: "",
  });

  const contactMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to submit inquiry");
      return response.json();
    },
    onSuccess: () => {
      setShowSuccess(true);
      setFormData({
        name: "",
        email: "",
        companyWebsite: "",
        jobRole: "Marketing",
        companySize: "1-10",
        projectType: "SEO & Organic Growth",
        budget: "<$5k",
        message: "",
      });
    },
    onError: () => {
      setShowError(true);
    },
  });

  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!formData.name.trim()) next.name = "please add your name.";
    if (!formData.email.trim()) next.email = "please add your email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) next.email = "that email doesn't look right.";
    if (!formData.message.trim()) next.message = "tell us a little about your project.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    contactMutation.mutate(formData);
  };

  const errInput = "border-oxblood focus:ring-oxblood/40";
  const okInput = "border-ink/15 focus:ring-2 focus:ring-oxblood focus:border-transparent";

  return (
    <div className="min-h-screen bg-bone text-ink font-sans selection:bg-oxblood selection:text-white">
      <SEO
        title="contact"
        description="start a project or book a dig-in. sarahdigs is a creative website studio designing and building high-performing websites for founders and brands."
        canonical="/contact"
        jsonLd={pageSchema("ContactPage", {
          name: "contact sarahdigs",
          description: "start a project or book a dig-in with sarahdigs, a creative website studio.",
          url: "/contact",
        })}
      />
      <Navbar theme="light" />

      {/* Hero Section */}
      <section className="min-h-screen pt-24 pb-20 bg-bone relative overflow-hidden flex items-center">
        {/* Faded background image */}
        <div className="absolute top-0 right-0 w-[62%] h-full hidden lg:block pointer-events-none" style={{
          backgroundImage: `url(${contactHero})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          opacity: 0.45,
          maskImage: 'radial-gradient(ellipse at 65% 50%, black 45%, transparent 85%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 65% 50%, black 45%, transparent 85%)',
        }} />

        <div className="container mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="text-oxblood font-semibold uppercase tracking-[0.2em] text-xs mb-6 block">let's connect</span>
              <h1 className="text-7xl md:text-8xl lg:text-[6rem] font-bold tracking-tighter mb-8 leading-[0.95] lowercase">
                ready to start <br/>
                <span className="text-oxblood">digging?</span>
              </h1>
              <p className="text-xl md:text-2xl text-ink-mid mb-10 max-w-lg leading-snug lowercase">
                two ways to start. pick what fits where you are.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button size="lg" className="text-base h-14 px-8 bg-ink hover:bg-oxblood text-white transition-colors cursor-pointer rounded-md lowercase font-medium"
                  onClick={() => openCalendly()}
                >
                  book a free call
                </Button>
                <Button variant="outline" size="lg" className="text-base h-14 px-8 bg-transparent border-ink/20 text-ink hover:border-oxblood hover:text-oxblood hover:bg-transparent cursor-pointer rounded-md lowercase font-medium"
                  onClick={() => document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  share your project
                </Button>
                <a
                  href="https://wa.me/sarahislamm"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 h-14 px-8 rounded-md border border-[#25D366]/40 text-base text-[#25D366] hover:bg-[#25D366]/10 hover:border-[#25D366] transition-colors lowercase font-medium"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  whatsapp
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Proof */}
      <section className="py-10 bg-bone">
        <div className="container mx-auto px-6">
           <div className="flex flex-wrap justify-center md:justify-around gap-10 md:gap-0 max-w-4xl mx-auto">
              {[
                { val: "20+", label: "websites shipped" },
                { val: "3x", label: "avg. inbound after launch" },
                { val: "6", label: "weeks strategy to live" }
              ].map((stat, i) => (
                <CountUp key={i} value={stat.val} label={stat.label} />
              ))}
           </div>
        </div>
      </section>

      {/* The approach — numbered editorial grid, no card chrome */}
      <section className="py-16 md:py-20 bg-bone">
        <div className="container mx-auto px-6">
           <div className="text-center mb-10 md:mb-12">
             <div className="flex items-center justify-center gap-3 mb-4">
               <span className="h-px w-8 bg-oxblood/40" />
               <span className="text-oxblood font-semibold uppercase tracking-[0.2em] text-xs">the approach</span>
               <span className="h-px w-8 bg-oxblood/40" />
             </div>
             <h2 className="text-4xl md:text-5xl font-medium tracking-tighter lowercase">what working together looks like</h2>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 lg:gap-x-16 gap-y-8 md:gap-y-10 max-w-5xl mx-auto">
              {[
                { num: "i.", title: "we dig before we build", body: "every project starts with research on your business, audience & positioning. nothing gets designed until we understand why it should exist." },
                { num: "ii.", title: "every decision has a reason", body: "design, copy, structure, SEO. nothing is decorative. every element earns its place." },
                { num: "iii.", title: "strategy leads, always", body: "we don't start with execution. we start with clarity. the build follows the thinking." },
                { num: "iv.", title: "the website is the beginning", body: "we build it to grow with you. optimised for search, AI discovery, and conversion from day one." },
              ].map(({ num, title, body }) => (
                <div
                  key={title}
                  className="group flex gap-4 rounded-md px-5 py-5 -mx-5 bg-oxblood/[0.03] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-oxblood/[0.06] cursor-default"
                >
                  <span className="font-display font-medium italic text-oxblood text-xl md:text-2xl tracking-tight leading-none pt-1 shrink-0 transition-colors duration-300 group-hover:text-ink">
                    {num}
                  </span>
                  <div className="space-y-2">
                    <h3 className="font-display font-medium text-lg md:text-xl tracking-tight lowercase leading-snug transition-colors duration-300 group-hover:text-oxblood">
                      {title}
                    </h3>
                    <p className="text-ink-mid leading-snug text-[15px] lowercase">
                      {body}
                    </p>
                  </div>
                </div>
              ))}
           </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 bg-bone">
        <div className="container mx-auto px-6">
           <div className="text-center mb-16">
             <div className="flex items-center justify-center gap-3 mb-4">
               <span className="h-px w-8 bg-oxblood/40" />
               <span className="text-oxblood font-semibold uppercase tracking-[0.2em] text-xs">how it works</span>
               <span className="h-px w-8 bg-oxblood/40" />
             </div>
             <h2 className="text-4xl md:text-5xl font-medium tracking-tighter mb-4 lowercase">what happens next.</h2>
           </div>

           <div className="max-w-6xl mx-auto relative">
              {/* Connecting hairline behind the numbered nodes (desktop only) */}
              <div className="hidden lg:block absolute left-0 right-0 top-[18px] h-px bg-ink/10" aria-hidden="true" />

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-10 gap-y-12 relative">
                {[
                  { num: "01", title: "you reach out", body: "fill the brief or book a call. either works." },
                  { num: "02", title: "we review", body: "we look at your business, site, and goals before we respond." },
                  { num: "03", title: "we come back with a plan", body: "a clear view of what needs doing and whether we're the right fit." },
                  { num: "04", title: "we dig in", body: "if it's a match, we start with strategy & direction. always." },
                ].map(({ num, title, body }, i, arr) => (
                  <div key={num} className="space-y-4 relative group transition-transform duration-300 ease-out hover:-translate-y-1 cursor-default">
                    <div className="relative h-9 flex items-center">
                      <span className="relative z-10 inline-flex items-center justify-center w-9 h-9 rounded-full bg-bone border border-ink/15 text-oxblood font-semibold text-xs tabular-nums transition-colors duration-300 group-hover:border-oxblood group-hover:bg-oxblood group-hover:text-white">
                        {num}
                      </span>
                      {i < arr.length - 1 && (
                        <ChevronRight
                          className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-5 h-5 text-ink/30 bg-bone px-0.5"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <h3 className="text-lg md:text-xl font-medium tracking-tight lowercase transition-colors duration-300 group-hover:text-oxblood">{title}</h3>
                    <p className="text-ink-mid leading-relaxed text-[15px]">{body}</p>
                  </div>
                ))}
              </div>
           </div>
        </div>
      </section>


      {/* CTA Form */}
      <section id="contact-form" className="py-16 bg-bone scroll-mt-24">
        <div className="container mx-auto px-6">
           <div className="max-w-3xl mx-auto">
             <div className="text-center mb-14">
                <div className="flex items-center justify-center gap-3 mb-4">
                  <span className="h-px w-8 bg-oxblood/40" />
                  <span className="text-oxblood font-semibold uppercase tracking-[0.2em] text-xs">start the dig</span>
                  <span className="h-px w-8 bg-oxblood/40" />
                </div>
                <h2 className="text-4xl md:text-5xl font-medium tracking-tighter mb-5 lowercase">tell us about your project.</h2>
                <p className="text-lg text-ink-mid leading-relaxed">we dig into every project. back to you within 48 hours.</p>
             </div>

             <div className="bg-stone p-8 md:p-12 border border-ink/15 rounded-md shadow-xl shadow-ink/10">
                <form className="space-y-8" onSubmit={handleSubmit} noValidate>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-mid ml-1">Name</label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => { setFormData({ ...formData, name: e.target.value }); if (errors.name) setErrors({ ...errors, name: undefined }); }}
                        className={`w-full bg-[#FBF9F3] border outline-none py-4 px-5 transition-all rounded-md placeholder:text-ink/30 text-ink ${errors.name ? errInput : okInput}`}
                        placeholder="jane doe"
                      />
                      {errors.name && <p className="text-oxblood text-xs lowercase ml-1">{errors.name}</p>}
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-mid ml-1">Email</label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => { setFormData({ ...formData, email: e.target.value }); if (errors.email) setErrors({ ...errors, email: undefined }); }}
                        className={`w-full bg-[#FBF9F3] border outline-none py-4 px-5 transition-all rounded-md placeholder:text-ink/30 text-ink ${errors.email ? errInput : okInput}`}
                        placeholder="jane@company.com"
                      />
                      {errors.email && <p className="text-oxblood text-xs lowercase ml-1">{errors.email}</p>}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-mid ml-1">Company Website</label>
                    <input 
                      type="text" 
                      value={formData.companyWebsite}
                      onChange={(e) => setFormData({ ...formData, companyWebsite: e.target.value })}
                      className="w-full bg-[#FBF9F3] border border-ink/15 focus:ring-2 focus:ring-oxblood focus:border-transparent outline-none py-4 px-5 transition-all rounded-md placeholder:text-ink/30 text-ink" 
                      placeholder="https://example.com" 
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-mid ml-1">Job</label>
                      <div className="relative">
                        <select
                          value={formData.jobRole}
                          onChange={(e) => setFormData({ ...formData, jobRole: e.target.value })}
                          className="w-full bg-[#FBF9F3] border border-ink/15 focus:ring-2 focus:ring-oxblood focus:border-transparent outline-none py-4 pl-5 pr-12 transition-all rounded-md text-ink appearance-none cursor-pointer"
                        >
                          <option>marketing</option>
                          <option>ceo / founder</option>
                          <option>product</option>
                          <option>other</option>
                        </select>
                        <ChevronDown className="w-4 h-4 text-ink-mid absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-mid ml-1">Company Size</label>
                      <div className="relative">
                        <select
                          value={formData.companySize}
                          onChange={(e) => setFormData({ ...formData, companySize: e.target.value })}
                          className="w-full bg-[#FBF9F3] border border-ink/15 focus:ring-2 focus:ring-oxblood focus:border-transparent outline-none py-4 pl-5 pr-12 transition-all rounded-md text-ink appearance-none cursor-pointer"
                        >
                          <option>1-10</option>
                          <option>10-50</option>
                          <option>more than 50</option>
                        </select>
                        <ChevronDown className="w-4 h-4 text-ink-mid absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-mid ml-1">Project Type</label>
                    <div className="relative">
                      <select
                        value={formData.projectType}
                        onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                        className="w-full bg-[#FBF9F3] border border-ink/15 focus:ring-2 focus:ring-oxblood focus:border-transparent outline-none py-4 pl-5 pr-12 transition-all rounded-md text-ink appearance-none cursor-pointer"
                      >
                        <option>seo & organic growth</option>
                        <option>product-led marketing</option>
                        <option>brand & strategy</option>
                        <option>founder-led growth</option>
                        <option>other</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-ink-mid absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-mid ml-1">Budget Range</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {["<$5k", "$5k-10k", "$10k-25k", "$25k+"].map((range) => (
                        <label key={range} className="cursor-pointer">
                          <input 
                            type="radio" 
                            name="budget" 
                            value={range}
                            checked={formData.budget === range}
                            onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                            className="peer sr-only" 
                          />
                          <div className="bg-[#FBF9F3] py-3 px-4 rounded-md text-center border border-ink/15 hover:border-ink/30 peer-checked:border-oxblood peer-checked:bg-oxblood/5 peer-checked:text-oxblood transition-all font-medium text-ink-mid">
                            {range}
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-mid ml-1">Message</label>
                    <textarea
                      value={formData.message}
                      onChange={(e) => { setFormData({ ...formData, message: e.target.value }); if (errors.message) setErrors({ ...errors, message: undefined }); }}
                      className={`w-full bg-[#FBF9F3] border outline-none py-4 px-5 min-h-[150px] resize-none transition-all rounded-md placeholder:text-ink/30 text-ink ${errors.message ? errInput : okInput}`}
                      placeholder="tell me about your goals..."
                    ></textarea>
                    {errors.message && <p className="text-oxblood text-xs lowercase ml-1">{errors.message}</p>}
                  </div>
                  
                  <Button 
                    type="submit"
                    disabled={contactMutation.isPending}
                    size="lg" 
                    className="w-full py-7 text-base bg-ink hover:bg-oxblood text-white hover:text-white transition-colors rounded-md shadow-lg shadow-oxblood/20 lowercase font-medium"
                  >
                    {contactMutation.isPending ? "sending..." : "send us your project"}
                  </Button>
                </form>
             </div>
           </div>
        </div>
      </section>

      <Footer />

      {/* Success Modal */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={() => setShowSuccess(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="bg-white rounded-md p-10 md:p-14 max-w-md mx-6 text-center shadow-2xl border border-ink/10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-16 h-16 bg-oxblood rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-medium tracking-tight text-ink mb-3 lowercase">
                message sent!
              </h3>
              <p className="text-ink-mid text-lg mb-8 leading-relaxed lowercase">
                your message has been delivered successfully. i'll get back to you within 24 hours.
              </p>
              <Button
                onClick={() => setShowSuccess(false)}
                size="lg"
                className="bg-oxblood hover:bg-ink text-white rounded-md px-10 h-12 text-base transition-colors cursor-pointer lowercase font-medium"
              >
                got it
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Modal */}
      <AnimatePresence>
        {showError && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={() => setShowError(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="bg-white rounded-md p-10 md:p-14 max-w-md mx-6 text-center shadow-2xl border border-ink/10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-16 h-16 bg-oxblood rounded-full flex items-center justify-center mx-auto mb-6">
                <X className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-medium tracking-tight text-ink mb-3 lowercase">
                something went wrong
              </h3>
              <p className="text-ink-mid text-lg mb-8 leading-relaxed lowercase">
                your message couldn't be sent. please try again or email me directly at sarah@sarahdigs.com.
              </p>
              <Button
                onClick={() => setShowError(false)}
                size="lg"
                className="bg-ink hover:bg-oxblood text-white rounded-md px-10 h-12 text-base transition-colors cursor-pointer lowercase font-medium"
              >
                try again
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}