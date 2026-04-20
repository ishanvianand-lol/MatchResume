import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Upload, Wand2, FileCheck2, Zap, Shield, Clock, Target, Check } from "lucide-react";
import heroImage from "@/assets/hero-resume.jpg";

const Index = () => {
  return (
    <div className="min-h-screen bg-background noise">
      <Header marketing />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero pointer-events-none" />
        <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" />

        <div className="container relative pt-20 pb-32 md:pt-32 md:pb-40">
          <div className="max-w-4xl mx-auto text-center animate-fade-up">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 rounded-full glass-card text-xs font-mono text-muted-foreground">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-glow-pulse" />
              <span className="text-primary">Beta</span>
              <span>•</span>
              <span>Free for students</span>
            </div>

            <h1 className="text-5xl md:text-7xl lg:text-8xl font-semibold tracking-tighter leading-[0.95] mb-8">
              <span className="text-gradient">Tailor your resume</span>
              <br />
              <span className="font-serif italic text-primary">in 60 seconds.</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              Drop in your resume + a job description. Our AI rewrites bullets, aligns keywords,
              and exports an ATS-perfect PDF — so you can apply 10× faster.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
              <Button variant="hero" size="xl" asChild>
                <Link to="/auth?mode=signup">
                  Start tailoring free <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
              <Button variant="outline" size="xl" asChild>
                <a href="#how">See how it works</a>
              </Button>
            </div>

            <p className="text-xs text-muted-foreground font-mono">
              No credit card • 5 free tailorings/month
            </p>
          </div>

          {/* Hero visual */}
          <div className="relative mt-20 max-w-5xl mx-auto animate-fade-up" style={{ animationDelay: "0.2s" }}>
            <div className="absolute -inset-x-20 -top-20 h-72 bg-primary/10 blur-[120px] rounded-full" />
            <div className="relative rounded-2xl overflow-hidden border border-border shadow-elegant glass-card">
              <img
                src={heroImage}
                alt="AI rewriting a resume in real time with glowing data streams and floating keywords"
                width={1600}
                height={1000}
                className="w-full h-auto"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent pointer-events-none" />
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="container py-16 border-y border-border/50">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { v: "<60s", l: "Average tailor time" },
            { v: "+47%", l: "ATS score lift" },
            { v: "3", l: "Resume templates" },
            { v: "100%", l: "ATS-safe PDFs" },
          ].map((s) => (
            <div key={s.l}>
              <div className="text-3xl md:text-5xl font-serif text-gradient-primary mb-2">{s.v}</div>
              <div className="text-xs md:text-sm text-muted-foreground font-mono uppercase tracking-wider">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="container py-24 md:py-32">
        <div className="text-center mb-16">
          <p className="text-xs font-mono text-primary uppercase tracking-[0.2em] mb-4">The flow</p>
          <h2 className="text-4xl md:text-6xl font-semibold tracking-tight mb-4 text-gradient">
            Three steps. <span className="font-serif italic">Zero friction.</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: Upload, n: "01", t: "Upload once", d: "Drop your master resume. Our AI parses every section into reusable structured data." },
            { icon: Wand2, n: "02", t: "Paste any JD", d: "Paste the job description. AI extracts keywords, requirements, and seniority signals." },
            { icon: FileCheck2, n: "03", t: "Download PDF", d: "Get an ATS-optimized resume tailored to that exact role. Pick your template. Apply." },
          ].map((s, i) => (
            <div
              key={s.n}
              className="group relative p-8 rounded-2xl glass-card hover:border-primary/30 transition-all duration-500"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div className="absolute top-6 right-6 text-7xl font-serif text-primary/10 group-hover:text-primary/20 transition-colors">
                {s.n}
              </div>
              <s.icon className="w-8 h-8 text-primary mb-6" />
              <h3 className="text-xl font-semibold mb-3">{s.t}</h3>
              <p className="text-muted-foreground leading-relaxed">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="container py-24 md:py-32">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div>
            <p className="text-xs font-mono text-primary uppercase tracking-[0.2em] mb-4">Why ResumeAI</p>
            <h2 className="text-4xl md:text-5xl font-semibold tracking-tight mb-6 text-gradient">
              Built to <span className="font-serif italic">beat the bots.</span>
            </h2>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              90% of Fortune 500 companies use Applicant Tracking Systems. Most resumes never reach
              a human. ResumeAI rewrites yours to pass — without lying, stuffing, or losing your voice.
            </p>
            <div className="space-y-4">
              {[
                "Exact keywords from the JD — placed where ATS reads first",
                "Bullets rewritten to highlight role-relevant impact",
                "Single column, standard fonts, ATS-safe by design",
                "Personal details stay yours. We rewrite, never invent.",
              ].map((b) => (
                <div key={b} className="flex gap-3">
                  <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center mt-0.5 flex-shrink-0">
                    <Check className="w-3 h-3 text-primary" strokeWidth={3} />
                  </div>
                  <span className="text-foreground/90">{b}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: Zap, t: "Lightning fast", d: "Sub-60s tailoring" },
              { icon: Target, t: "ATS scored", d: "Before/after match %" },
              { icon: Shield, t: "Honest rewriting", d: "No hallucinated experience" },
              { icon: Clock, t: "Reusable profile", d: "Upload once, apply forever" },
            ].map((f) => (
              <div key={f.t} className="p-6 rounded-2xl glass-card hover:border-primary/30 transition-colors">
                <f.icon className="w-6 h-6 text-primary mb-4" />
                <div className="font-semibold mb-1">{f.t}</div>
                <div className="text-sm text-muted-foreground">{f.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TEMPLATES */}
      <section id="templates" className="container py-24 md:py-32">
        <div className="text-center mb-16">
          <p className="text-xs font-mono text-primary uppercase tracking-[0.2em] mb-4">Templates</p>
          <h2 className="text-4xl md:text-6xl font-semibold tracking-tight mb-4 text-gradient">
            Three styles. <span className="font-serif italic">All ATS-safe.</span>
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { n: "Clean", d: "Sans-serif, balanced spacing. Works everywhere.", t: "Default" },
            { n: "Yale Classic", d: "Serif headers, traditional. For finance, law, consulting.", t: "Traditional" },
            { n: "Modern Minimal", d: "Tighter type, accent bars. For tech and design roles.", t: "Modern" },
          ].map((t) => (
            <div key={t.n} className="p-8 rounded-2xl glass-card hover:border-primary/30 transition-all">
              <div className="aspect-[8.5/11] rounded-lg bg-surface-elevated mb-6 p-6 border border-border overflow-hidden">
                <div className="space-y-2">
                  <div className="h-3 bg-foreground/80 rounded w-1/2" />
                  <div className="h-1 bg-muted-foreground/30 rounded w-3/4" />
                  <div className="h-1 bg-muted-foreground/30 rounded w-2/3" />
                  <div className="h-px bg-border my-3" />
                  <div className="h-2 bg-foreground/60 rounded w-1/3" />
                  <div className="space-y-1">
                    <div className="h-1 bg-muted-foreground/30 rounded" />
                    <div className="h-1 bg-muted-foreground/30 rounded w-5/6" />
                    <div className="h-1 bg-muted-foreground/30 rounded w-4/6" />
                  </div>
                  <div className="h-2 bg-foreground/60 rounded w-1/3 mt-3" />
                  <div className="h-1 bg-muted-foreground/30 rounded" />
                  <div className="h-1 bg-muted-foreground/30 rounded w-5/6" />
                </div>
              </div>
              <div className="text-xs font-mono text-primary uppercase tracking-wider mb-2">{t.t}</div>
              <h3 className="text-xl font-semibold mb-2">{t.n}</h3>
              <p className="text-sm text-muted-foreground">{t.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="container py-24 md:py-32">
        <div className="text-center mb-16">
          <p className="text-xs font-mono text-primary uppercase tracking-[0.2em] mb-4">Pricing</p>
          <h2 className="text-4xl md:text-6xl font-semibold tracking-tight mb-4 text-gradient">
            Free for now. <span className="font-serif italic">Always free for students.</span>
          </h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <div className="p-8 rounded-2xl glass-card">
            <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3">Free</div>
            <div className="text-5xl font-serif mb-2">$0</div>
            <div className="text-sm text-muted-foreground mb-6">forever</div>
            <ul className="space-y-3 mb-8">
              {["Unlimited resume parsing", "5 tailorings per month", "All 3 templates", "ATS scoring", "Application history"].map((b) => (
                <li key={b} className="flex gap-2 text-sm"><Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" /> {b}</li>
              ))}
            </ul>
            <Button variant="outline" size="lg" className="w-full" asChild>
              <Link to="/auth?mode=signup">Get started free</Link>
            </Button>
          </div>

          <div className="relative p-8 rounded-2xl glass-card border-primary/40 shadow-glow-primary">
            <div className="absolute -top-3 left-8 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-mono uppercase tracking-wider">Coming soon</div>
            <div className="text-xs font-mono text-primary uppercase tracking-wider mb-3">Pro</div>
            <div className="text-5xl font-serif mb-2">₹199</div>
            <div className="text-sm text-muted-foreground mb-6">/ month</div>
            <ul className="space-y-3 mb-8">
              {["Everything in Free", "Unlimited tailorings", "Auto-fetch matching jobs daily", "Auto-tailored resumes", "Daily digest email", "Analytics dashboard"].map((b) => (
                <li key={b} className="flex gap-2 text-sm"><Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" /> {b}</li>
              ))}
            </ul>
            <Button variant="hero" size="lg" className="w-full" disabled>
              Join the waitlist
            </Button>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container py-24 md:py-32">
        <div className="relative overflow-hidden rounded-3xl glass-card p-12 md:p-20 text-center">
          <div className="absolute inset-0 bg-gradient-hero opacity-60" />
          <div className="relative">
            <Sparkles className="w-10 h-10 text-primary mx-auto mb-6 animate-glow-pulse" />
            <h2 className="text-4xl md:text-6xl font-semibold tracking-tight mb-6 text-gradient">
              Stop tailoring resumes <br />
              <span className="font-serif italic">by hand.</span>
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
              Spend your time applying, not editing. Your next interview is one upload away.
            </p>
            <Button variant="hero" size="xl" asChild>
              <Link to="/auth?mode=signup">
                Start free <ArrowRight className="w-5 h-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/50 py-10">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="font-serif text-foreground">ResumeAI</span> · Built for off-campus job seekers.
          </div>
          <div className="font-mono text-xs">© 2026 ResumeAI</div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
