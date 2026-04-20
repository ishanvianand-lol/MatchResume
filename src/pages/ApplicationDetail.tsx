import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, Loader2, TrendingUp, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { ResumeData, TemplateId } from "@/types/resume";
import { downloadResumePdf } from "@/lib/pdf";
import { formatDistanceToNow } from "date-fns";

type App = {
  id: string;
  job_title: string | null;
  company: string | null;
  jd_keywords: string[];
  jd_summary: any;
  tailored_resume: ResumeData;
  template: TemplateId;
  ats_score_before: number | null;
  ats_score_after: number | null;
  created_at: string;
};

const ApplicationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState<App | null>(null);
  const [loading, setLoading] = useState(true);
  const [template, setTemplate] = useState<TemplateId>("clean");

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      const { data, error } = await supabase
        .from("applications")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error || !data) {
        toast.error("Application not found");
        navigate("/dashboard");
        return;
      }
      setApp(data as unknown as App);
      setTemplate((data.template as TemplateId) || "clean");
      setLoading(false);
    };
    load();
  }, [id, navigate]);

  const handleDownload = () => {
    if (!app) return;
    downloadResumePdf(app.tailored_resume, template);
  };

  const handleDelete = async () => {
    if (!app || !confirm("Delete this application?")) return;
    const { error } = await supabase.from("applications").delete().eq("id", app.id);
    if (error) return toast.error("Delete failed");
    toast.success("Deleted");
    navigate("/dashboard");
  };

  if (loading || !app) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
      </div>
    );
  }

  const lift = (app.ats_score_after ?? 0) - (app.ats_score_before ?? 0);
  const r = app.tailored_resume;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container py-12 max-w-6xl">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" /> Dashboard
        </Link>

        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-mono text-primary uppercase tracking-[0.2em] mb-2">
              {formatDistanceToNow(new Date(app.created_at), { addSuffix: true })}
            </p>
            <h1 className="text-3xl md:text-5xl font-semibold tracking-tight text-gradient mb-1">
              {app.job_title || "Tailored resume"}
            </h1>
            {app.company && <p className="text-muted-foreground text-lg">at {app.company}</p>}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleDelete}><Trash2 className="w-4 h-4" /> Delete</Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr,2fr] gap-6">
          {/* Sidebar */}
          <div className="space-y-4">
            {/* ATS scores */}
            <div className="p-6 rounded-2xl glass-card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold">ATS Match Score</h3>
                {lift > 0 && (
                  <div className="flex items-center gap-1 text-xs text-primary font-mono">
                    <TrendingUp className="w-3 h-3" /> +{lift}%
                  </div>
                )}
              </div>
              <div className="space-y-3">
                <ScoreBar label="Original" value={app.ats_score_before ?? 0} muted />
                <ScoreBar label="Tailored" value={app.ats_score_after ?? 0} />
              </div>
            </div>

            {/* Template selector */}
            <div className="p-6 rounded-2xl glass-card">
              <h3 className="text-sm font-semibold mb-4">Template</h3>
              <div className="space-y-2">
                {[
                  { id: "clean", n: "Clean", d: "Sans-serif default" },
                  { id: "yale", n: "Yale Classic", d: "Serif, traditional" },
                  { id: "modern", n: "Modern Minimal", d: "Tighter, accent bars" },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTemplate(t.id as TemplateId)}
                    className={`w-full text-left p-3 rounded-lg border transition-all ${
                      template === t.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/30"
                    }`}
                  >
                    <div className="text-sm font-medium">{t.n}</div>
                    <div className="text-xs text-muted-foreground">{t.d}</div>
                  </button>
                ))}
              </div>
              <Button variant="hero" size="lg" className="w-full mt-5" onClick={handleDownload}>
                <Download className="w-4 h-4" /> Download PDF
              </Button>
            </div>

            {/* Keywords */}
            {app.jd_keywords?.length > 0 && (
              <div className="p-6 rounded-2xl glass-card">
                <h3 className="text-sm font-semibold mb-3">Detected keywords</h3>
                <div className="flex flex-wrap gap-1.5">
                  {app.jd_keywords.map((k) => (
                    <span key={k} className="text-xs px-2 py-1 rounded-md bg-primary/10 text-primary border border-primary/20">{k}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Resume preview */}
          <div className="rounded-2xl glass-card p-8 md:p-10 bg-white text-black">
            <ResumePreview resume={r} template={template} />
          </div>
        </div>
      </main>
    </div>
  );
};

const ScoreBar = ({ label, value, muted = false }: { label: string; value: number; muted?: boolean }) => (
  <div>
    <div className="flex justify-between text-xs font-mono mb-1.5">
      <span className="uppercase tracking-wider text-muted-foreground">{label}</span>
      <span className={muted ? "text-muted-foreground" : "text-primary font-semibold"}>{value}%</span>
    </div>
    <div className="h-2 bg-secondary rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-1000 ${muted ? "bg-muted-foreground/50" : "bg-gradient-primary"}`}
        style={{ width: `${value}%` }}
      />
    </div>
  </div>
);

// On-screen preview (mirrors PDF roughly)
const ResumePreview = ({ resume, template }: { resume: ResumeData; template: TemplateId }) => {
  const isYale = template === "yale";
  const isModern = template === "modern";
  return (
    <div className={`text-[13px] leading-snug ${isYale ? "font-serif" : "font-sans"}`} style={{ fontFamily: isYale ? "'Times New Roman', serif" : "Arial, sans-serif" }}>
      <div className={isModern ? "text-left" : "text-center"}>
        <div className="text-3xl font-bold tracking-tight">{resume.name}</div>
        <div className="text-xs text-gray-700 mt-1">
          {[resume.email, resume.phone, resume.location, ...(resume.links || []).map(l => l.url)].filter(Boolean).join(" • ")}
        </div>
      </div>

      {resume.summary && <Sec template={template}>SUMMARY</Sec>}
      {resume.summary && <p className="mt-1">{resume.summary}</p>}

      {resume.experience?.length > 0 && <Sec template={template}>EXPERIENCE</Sec>}
      {resume.experience?.map((e, i) => (
        <div key={i} className="mt-2">
          <div className="flex justify-between font-bold">
            <span>{e.role}{e.company && `, ${e.company}`}</span>
            <span className="font-normal text-gray-700 text-xs">{[e.location, e.dates].filter(Boolean).join(" • ")}</span>
          </div>
          <ul className="list-disc pl-5 mt-1 space-y-0.5">
            {e.bullets?.map((b, j) => <li key={j}>{b}</li>)}
          </ul>
        </div>
      ))}

      {resume.projects?.length > 0 && <Sec template={template}>PROJECTS</Sec>}
      {resume.projects?.map((p, i) => (
        <div key={i} className="mt-2">
          <div className="flex justify-between font-bold">
            <span>{p.name}</span>
            <span className="font-normal text-gray-700 text-xs">{[p.tech, p.link].filter(Boolean).join(" • ")}</span>
          </div>
          <ul className="list-disc pl-5 mt-1 space-y-0.5">{p.bullets?.map((b, j) => <li key={j}>{b}</li>)}</ul>
        </div>
      ))}

      {resume.education?.length > 0 && <Sec template={template}>EDUCATION</Sec>}
      {resume.education?.map((ed, i) => (
        <div key={i} className="mt-2">
          <div className="flex justify-between font-bold">
            <span>{ed.school}</span>
            <span className="font-normal text-gray-700 text-xs">{ed.dates}</span>
          </div>
          <div>{[ed.degree, ed.field].filter(Boolean).join(", ")}</div>
          {ed.details && <div className="text-gray-700">{ed.details}</div>}
        </div>
      ))}

      {(resume.skills?.hard?.length || resume.skills?.soft?.length) && <Sec template={template}>SKILLS</Sec>}
      {resume.skills?.hard?.length > 0 && <div className="mt-1"><span className="font-bold">Technical: </span>{resume.skills.hard.join(", ")}</div>}
      {resume.skills?.soft?.length > 0 && <div><span className="font-bold">Soft: </span>{resume.skills.soft.join(", ")}</div>}

      {resume.certifications?.length > 0 && <Sec template={template}>CERTIFICATIONS</Sec>}
      {resume.certifications?.length > 0 && (
        <ul className="list-disc pl-5 mt-1">{resume.certifications.map((c, i) => <li key={i}>{c}</li>)}</ul>
      )}
    </div>
  );
};

const Sec = ({ children, template }: { children: React.ReactNode; template: TemplateId }) => (
  <div className={`mt-4 mb-1 font-bold tracking-wider text-sm ${template === "modern" ? "border-l-[3px] border-black pl-2" : "border-b border-black pb-0.5"}`}>
    {children}
  </div>
);

export default ApplicationDetail;
