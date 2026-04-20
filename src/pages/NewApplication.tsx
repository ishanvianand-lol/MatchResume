import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Sparkles, ArrowRight, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import type { ResumeData } from "@/types/resume";

const stages = [
  "Reading the job description…",
  "Extracting keywords & requirements…",
  "Rewriting your bullets…",
  "Computing ATS match score…",
  "Almost done — finalizing your resume…",
];

const NewApplication = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [resume, setResume] = useState<ResumeData | null>(null);
  const [jdText, setJdText] = useState("");
  const [loading, setLoading] = useState(true);
  const [tailoring, setTailoring] = useState(false);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      const { data } = await supabase
        .from("resume_profiles")
        .select("data")
        .eq("user_id", user.id)
        .maybeSingle();
      if (!data) {
        navigate("/profile");
        return;
      }
      setResume(data.data as any);
      setLoading(false);
    };
    load();
  }, [user, navigate]);

  useEffect(() => {
    if (!tailoring) return;
    const interval = setInterval(() => setStage((s) => Math.min(s + 1, stages.length - 1)), 2200);
    return () => clearInterval(interval);
  }, [tailoring]);

  const handleTailor = async () => {
    if (!resume || !jdText.trim() || !user) return;
    setTailoring(true);
    setStage(0);
    try {
      const { data, error } = await supabase.functions.invoke("tailor-resume", {
        body: { resume, jdText },
      });
      if (error) throw error;
      if ((data as any).error) throw new Error((data as any).error);

      const result = data as any;
      const { data: inserted, error: insertError } = await supabase
        .from("applications")
        .insert({
          user_id: user.id,
          job_title: result.job_title,
          company: result.company,
          jd_text: jdText,
          jd_keywords: result.keywords,
          jd_summary: { seniority: result.seniority, summary: result.responsibilities_summary },
          tailored_resume: result.tailored_resume,
          ats_score_before: Math.round(result.ats_score_before),
          ats_score_after: Math.round(result.ats_score_after),
          template: "clean",
        })
        .select("id")
        .single();
      if (insertError) throw insertError;

      navigate(`/applications/${inserted.id}`);
    } catch (e: any) {
      toast.error("Tailoring failed", { description: e.message });
      setTailoring(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative">
      <Header />

      {tailoring && (
        <div className="fixed inset-0 bg-background/95 backdrop-blur-xl z-50 flex items-center justify-center">
          <div className="text-center max-w-md px-6">
            <div className="relative inline-flex mb-8">
              <div className="absolute inset-0 bg-primary/40 blur-3xl animate-glow-pulse rounded-full" />
              <div className="relative w-20 h-20 rounded-2xl bg-gradient-primary flex items-center justify-center">
                <Sparkles className="w-10 h-10 text-primary-foreground animate-pulse" />
              </div>
            </div>
            <h2 className="text-3xl font-semibold tracking-tight mb-3 text-gradient">
              Tailoring your resume<span className="font-serif italic">…</span>
            </h2>
            <p className="text-muted-foreground font-mono text-sm animate-pulse">{stages[stage]}</p>
            <div className="mt-8 flex justify-center gap-2">
              {stages.map((_, i) => (
                <div key={i} className={`h-1 rounded-full transition-all duration-500 ${i <= stage ? "bg-primary w-8" : "bg-border w-4"}`} />
              ))}
            </div>
          </div>
        </div>
      )}

      <main className="container py-12 max-w-3xl">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" /> Dashboard
        </Link>

        <div className="mb-10">
          <p className="text-xs font-mono text-primary uppercase tracking-[0.2em] mb-2">New application</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-gradient mb-3">
            Paste the job <span className="font-serif italic">description.</span>
          </h1>
          <p className="text-muted-foreground">We'll extract keywords and rewrite your resume to match.</p>
        </div>

        <div className="rounded-3xl glass-card p-6 md:p-8">
          <Textarea
            rows={16}
            placeholder="Paste the full job description here — including responsibilities, requirements, and qualifications…"
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            className="resize-none text-sm leading-relaxed mb-4"
          />

          <div className="flex items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground font-mono">
              {jdText.length} characters
            </p>
            <Button variant="hero" size="lg" onClick={handleTailor} disabled={!jdText.trim() || tailoring || jdText.length < 100}>
              <Sparkles className="w-4 h-4" />
              Tailor my resume
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>

          {jdText.length > 0 && jdText.length < 100 && (
            <p className="text-xs text-muted-foreground mt-3">
              Add at least 100 characters for a quality result.
            </p>
          )}
        </div>
      </main>
    </div>
  );
};

export default NewApplication;
