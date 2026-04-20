import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Upload, FileText, Loader2, Save, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ResumeData, emptyResume } from "@/types/resume";

const Profile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [resume, setResume] = useState<ResumeData>(emptyResume());
  const [hasExisting, setHasExisting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [pasteText, setPasteText] = useState("");
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      const { data } = await supabase
        .from("resume_profiles")
        .select("data")
        .eq("user_id", user.id)
        .maybeSingle();
      if (data?.data) {
        setResume({ ...emptyResume(), ...(data.data as any) });
        setHasExisting(true);
      }
      setLoading(false);
    };
    load();
  }, [user]);

  const fileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => {
        const result = r.result as string;
        const base64 = result.split(",")[1];
        resolve(base64);
      };
      r.onerror = reject;
      r.readAsDataURL(file);
    });

  const handleParse = async (opts: { pdf?: File; text?: string }) => {
    setParsing(true);
    try {
      const body: any = {};
      if (opts.pdf) {
        if (opts.pdf.size > 8 * 1024 * 1024) {
          throw new Error("PDF must be under 8MB");
        }
        body.resumePdfBase64 = await fileToBase64(opts.pdf);
      } else if (opts.text) {
        body.resumeText = opts.text;
      }

      const { data, error } = await supabase.functions.invoke("parse-resume", { body });
      if (error) throw error;
      if ((data as any).error) throw new Error((data as any).error);

      setResume({ ...emptyResume(), ...(data as any).resume });
      toast.success("Resume parsed!", { description: "Review and save below." });
    } catch (e: any) {
      toast.error("Parsing failed", { description: e.message });
    } finally {
      setParsing(false);
    }
  };

  const handleFile = useCallback(async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Please upload a PDF file");
      return;
    }
    await handleParse({ pdf: file });
  }, []);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from("resume_profiles")
        .upsert({ user_id: user.id, data: resume as any }, { onConflict: "user_id" });
      if (error) throw error;
      toast.success("Profile saved");
      setHasExisting(true);
      if (!hasExisting) navigate("/dashboard");
    } catch (e: any) {
      toast.error("Save failed", { description: e.message });
    } finally {
      setSaving(false);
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
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container py-12 max-w-4xl">
        <div className="mb-10">
          <p className="text-xs font-mono text-primary uppercase tracking-[0.2em] mb-2">Your profile</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-gradient mb-3">
            {hasExisting ? "Edit your resume" : <>Upload your resume <span className="font-serif italic">once</span></>}
          </h1>
          <p className="text-muted-foreground max-w-xl">
            We parse this into structured data. Every future tailoring uses this as the source of truth.
          </p>
        </div>

        {!hasExisting && (
          <Tabs defaultValue="upload" className="mb-10">
            <TabsList className="grid w-full grid-cols-2 max-w-md">
              <TabsTrigger value="upload">Upload PDF</TabsTrigger>
              <TabsTrigger value="paste">Paste text</TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="mt-6">
              <label
                htmlFor="resume-file"
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleFile(file);
                }}
                className={`block cursor-pointer rounded-3xl glass-card p-12 text-center transition-all ${dragOver ? "border-primary bg-primary/5 scale-[1.01]" : "hover:border-primary/40"}`}
              >
                <input
                  id="resume-file"
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFile(f);
                  }}
                  disabled={parsing}
                />
                {parsing ? (
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="w-10 h-10 text-primary animate-spin" />
                    <div className="text-lg font-medium">Parsing your resume…</div>
                    <div className="text-sm text-muted-foreground">Extracting structured data with AI</div>
                  </div>
                ) : (
                  <>
                    <Upload className="w-10 h-10 text-primary mx-auto mb-4" />
                    <div className="text-lg font-medium mb-1">Drop your resume PDF here</div>
                    <div className="text-sm text-muted-foreground">or click to browse · max 8MB</div>
                  </>
                )}
              </label>
            </TabsContent>

            <TabsContent value="paste" className="mt-6">
              <div className="rounded-3xl glass-card p-6">
                <Textarea
                  rows={12}
                  placeholder="Paste your resume text here…"
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  className="resize-none mb-4"
                />
                <Button
                  variant="hero"
                  disabled={!pasteText.trim() || parsing}
                  onClick={() => handleParse({ text: pasteText })}
                >
                  {parsing ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                  Parse with AI
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        )}

        {/* Editable fields */}
        <ResumeEditor resume={resume} setResume={setResume} />

        <div className="sticky bottom-6 mt-10 flex justify-end">
          <Button variant="hero" size="lg" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save profile
          </Button>
        </div>
      </main>
    </div>
  );
};

// ----- Editor -----
const Field = ({ label, value, onChange, placeholder }: any) => (
  <div>
    <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-1.5 block">{label}</Label>
    <input
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary/50 transition-colors"
    />
  </div>
);

const ResumeEditor = ({ resume, setResume }: { resume: ResumeData; setResume: (r: ResumeData) => void }) => {
  const update = (patch: Partial<ResumeData>) => setResume({ ...resume, ...patch });

  return (
    <div className="space-y-8">
      <Section title="Basics">
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="Full name" value={resume.name} onChange={(v: string) => update({ name: v })} placeholder="Jane Doe" />
          <Field label="Email" value={resume.email} onChange={(v: string) => update({ email: v })} placeholder="jane@email.com" />
          <Field label="Phone" value={resume.phone} onChange={(v: string) => update({ phone: v })} placeholder="+91 ..." />
          <Field label="Location" value={resume.location} onChange={(v: string) => update({ location: v })} placeholder="Bangalore, IN" />
        </div>
      </Section>

      <Section title="Summary">
        <Textarea
          value={resume.summary || ""}
          onChange={(e) => update({ summary: e.target.value })}
          rows={3}
          placeholder="2-3 line professional summary"
          className="resize-none"
        />
      </Section>

      <Section title="Experience">
        {(resume.experience || []).map((exp, i) => (
          <div key={i} className="p-5 rounded-xl bg-surface-elevated border border-border space-y-3 relative">
            <button onClick={() => update({ experience: resume.experience.filter((_, j) => j !== i) })} className="absolute top-3 right-3 text-muted-foreground hover:text-destructive">
              <Trash2 className="w-4 h-4" />
            </button>
            <div className="grid md:grid-cols-2 gap-3">
              <Field label="Role" value={exp.role} onChange={(v: string) => {
                const arr = [...resume.experience]; arr[i] = { ...exp, role: v }; update({ experience: arr });
              }} />
              <Field label="Company" value={exp.company} onChange={(v: string) => {
                const arr = [...resume.experience]; arr[i] = { ...exp, company: v }; update({ experience: arr });
              }} />
              <Field label="Location" value={exp.location} onChange={(v: string) => {
                const arr = [...resume.experience]; arr[i] = { ...exp, location: v }; update({ experience: arr });
              }} />
              <Field label="Dates" value={exp.dates} onChange={(v: string) => {
                const arr = [...resume.experience]; arr[i] = { ...exp, dates: v }; update({ experience: arr });
              }} />
            </div>
            <div>
              <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-1.5 block">Bullets (one per line)</Label>
              <Textarea
                value={(exp.bullets || []).join("\n")}
                onChange={(e) => {
                  const arr = [...resume.experience];
                  arr[i] = { ...exp, bullets: e.target.value.split("\n").filter(Boolean) };
                  update({ experience: arr });
                }}
                rows={4}
                className="resize-none"
              />
            </div>
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={() => update({ experience: [...(resume.experience || []), { company: "", role: "", location: "", dates: "", bullets: [] }] })}>
          <Plus className="w-4 h-4" /> Add experience
        </Button>
      </Section>

      <Section title="Education">
        {(resume.education || []).map((ed, i) => (
          <div key={i} className="p-5 rounded-xl bg-surface-elevated border border-border space-y-3 relative">
            <button onClick={() => update({ education: resume.education.filter((_, j) => j !== i) })} className="absolute top-3 right-3 text-muted-foreground hover:text-destructive">
              <Trash2 className="w-4 h-4" />
            </button>
            <div className="grid md:grid-cols-2 gap-3">
              <Field label="School" value={ed.school} onChange={(v: string) => { const a = [...resume.education]; a[i] = { ...ed, school: v }; update({ education: a }); }} />
              <Field label="Dates" value={ed.dates} onChange={(v: string) => { const a = [...resume.education]; a[i] = { ...ed, dates: v }; update({ education: a }); }} />
              <Field label="Degree" value={ed.degree} onChange={(v: string) => { const a = [...resume.education]; a[i] = { ...ed, degree: v }; update({ education: a }); }} />
              <Field label="Field" value={ed.field} onChange={(v: string) => { const a = [...resume.education]; a[i] = { ...ed, field: v }; update({ education: a }); }} />
            </div>
            <Field label="Details (CGPA, honors…)" value={ed.details} onChange={(v: string) => { const a = [...resume.education]; a[i] = { ...ed, details: v }; update({ education: a }); }} />
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={() => update({ education: [...(resume.education || []), { school: "", degree: "", field: "", dates: "", details: "" }] })}>
          <Plus className="w-4 h-4" /> Add education
        </Button>
      </Section>

      <Section title="Projects">
        {(resume.projects || []).map((p, i) => (
          <div key={i} className="p-5 rounded-xl bg-surface-elevated border border-border space-y-3 relative">
            <button onClick={() => update({ projects: resume.projects.filter((_, j) => j !== i) })} className="absolute top-3 right-3 text-muted-foreground hover:text-destructive">
              <Trash2 className="w-4 h-4" />
            </button>
            <div className="grid md:grid-cols-2 gap-3">
              <Field label="Project name" value={p.name} onChange={(v: string) => { const a = [...resume.projects]; a[i] = { ...p, name: v }; update({ projects: a }); }} />
              <Field label="Tech / stack" value={p.tech} onChange={(v: string) => { const a = [...resume.projects]; a[i] = { ...p, tech: v }; update({ projects: a }); }} />
            </div>
            <Field label="Link" value={p.link} onChange={(v: string) => { const a = [...resume.projects]; a[i] = { ...p, link: v }; update({ projects: a }); }} />
            <div>
              <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-1.5 block">Bullets (one per line)</Label>
              <Textarea
                value={(p.bullets || []).join("\n")}
                onChange={(e) => { const a = [...resume.projects]; a[i] = { ...p, bullets: e.target.value.split("\n").filter(Boolean) }; update({ projects: a }); }}
                rows={3}
                className="resize-none"
              />
            </div>
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={() => update({ projects: [...(resume.projects || []), { name: "", tech: "", link: "", bullets: [] }] })}>
          <Plus className="w-4 h-4" /> Add project
        </Button>
      </Section>

      <Section title="Skills">
        <div className="space-y-3">
          <div>
            <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-1.5 block">Hard skills (comma separated)</Label>
            <Textarea
              value={(resume.skills?.hard || []).join(", ")}
              onChange={(e) => update({ skills: { ...resume.skills, hard: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) } })}
              rows={3}
              className="resize-none"
              placeholder="React, TypeScript, Python, AWS…"
            />
          </div>
          <div>
            <Label className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-1.5 block">Soft skills (comma separated)</Label>
            <Textarea
              value={(resume.skills?.soft || []).join(", ")}
              onChange={(e) => update({ skills: { ...resume.skills, soft: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) } })}
              rows={2}
              className="resize-none"
              placeholder="Leadership, Communication…"
            />
          </div>
        </div>
      </Section>

      <Section title="Certifications">
        <Textarea
          value={(resume.certifications || []).join("\n")}
          onChange={(e) => update({ certifications: e.target.value.split("\n").filter(Boolean) })}
          rows={3}
          className="resize-none"
          placeholder="One per line"
        />
      </Section>
    </div>
  );
};

const Section = ({ title, children }: any) => (
  <div className="space-y-3">
    <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-primary">{title}</h2>
    <div className="space-y-3">{children}</div>
  </div>
);

export default Profile;
