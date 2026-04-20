import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Plus, FileText, Clock, TrendingUp, Sparkles, ArrowRight, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

type Application = {
  id: string;
  job_title: string | null;
  company: string | null;
  template: string;
  ats_score_after: number | null;
  ats_score_before: number | null;
  created_at: string;
};

const Dashboard = () => {
  const { user } = useAuth();
  const [hasResume, setHasResume] = useState<boolean | null>(null);
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      const [{ data: rp }, { data: appsData }] = await Promise.all([
        supabase.from("resume_profiles").select("id").eq("user_id", user.id).maybeSingle(),
        supabase.from("applications")
          .select("id, job_title, company, template, ats_score_after, ats_score_before, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(20),
      ]);
      setHasResume(!!rp);
      setApps((appsData as Application[]) || []);
      setLoading(false);
    };
    load();
  }, [user]);

  const avgLift = apps.length
    ? Math.round(
        apps
          .filter((a) => a.ats_score_after && a.ats_score_before)
          .reduce((acc, a) => acc + (a.ats_score_after! - a.ats_score_before!), 0) /
          Math.max(apps.filter((a) => a.ats_score_after && a.ats_score_before).length, 1)
      )
    : 0;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container py-12">
        {/* Greeting */}
        <div className="mb-12">
          <p className="text-xs font-mono text-primary uppercase tracking-[0.2em] mb-2">Dashboard</p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-gradient">
            Welcome back<span className="font-serif italic">.</span>
          </h1>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
        ) : !hasResume ? (
          // ---- Onboarding: needs to upload resume ----
          <div className="relative overflow-hidden rounded-3xl glass-card p-12 text-center">
            <div className="absolute inset-0 bg-gradient-hero opacity-50" />
            <div className="relative">
              <div className="inline-flex w-16 h-16 items-center justify-center rounded-2xl bg-gradient-primary mb-6 animate-glow-pulse">
                <Sparkles className="w-8 h-8 text-primary-foreground" />
              </div>
              <h2 className="text-3xl md:text-4xl font-semibold tracking-tight mb-4 text-gradient">
                One-time setup
              </h2>
              <p className="text-muted-foreground max-w-md mx-auto mb-8">
                Upload your master resume once. We'll parse it into reusable structured data — so every future tailoring takes seconds.
              </p>
              <Button variant="hero" size="xl" asChild>
                <Link to="/profile">Upload your resume <ArrowRight className="w-5 h-5" /></Link>
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
              <StatCard icon={FileText} label="Applications" value={apps.length} />
              <StatCard icon={TrendingUp} label="Avg ATS lift" value={avgLift > 0 ? `+${avgLift}%` : "—"} />
              <StatCard icon={Clock} label="This week" value={apps.filter((a) => Date.now() - new Date(a.created_at).getTime() < 7 * 86400 * 1000).length} className="col-span-2 md:col-span-1" />
            </div>

            {/* CTA */}
            <Link to="/new" className="block mb-12 group">
              <div className="relative overflow-hidden rounded-2xl glass-card p-8 hover:border-primary/40 transition-all">
                <div className="absolute inset-0 bg-gradient-hero opacity-30 group-hover:opacity-60 transition-opacity" />
                <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-mono text-primary uppercase tracking-wider mb-2">New tailoring</div>
                    <h3 className="text-2xl md:text-3xl font-semibold tracking-tight mb-1">
                      Tailor for a new job <span className="font-serif italic text-primary">→</span>
                    </h3>
                    <p className="text-muted-foreground">Paste a JD, get a tailored resume in 60s.</p>
                  </div>
                  <Button variant="hero" size="lg">
                    <Plus className="w-5 h-5" /> New application
                  </Button>
                </div>
              </div>
            </Link>

            {/* History */}
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Recent applications</h2>
              {apps.length > 0 && <span className="text-xs font-mono text-muted-foreground">{apps.length} TOTAL</span>}
            </div>

            {apps.length === 0 ? (
              <div className="text-center py-16 rounded-2xl glass-card text-muted-foreground">
                No applications yet. <Link to="/new" className="text-primary hover:underline">Create your first one →</Link>
              </div>
            ) : (
              <div className="grid gap-3">
                {apps.map((a) => (
                  <Link key={a.id} to={`/applications/${a.id}`} className="block group">
                    <div className="flex items-center justify-between p-5 rounded-xl glass-card hover:border-primary/40 transition-all">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold truncate">{a.job_title || "Untitled role"}</h3>
                          {a.company && <span className="text-sm text-muted-foreground truncate">at {a.company}</span>}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground font-mono">
                          <span className="uppercase tracking-wider">{a.template}</span>
                          <span>•</span>
                          <span>{formatDistanceToNow(new Date(a.created_at), { addSuffix: true })}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 flex-shrink-0">
                        {a.ats_score_after && (
                          <div className="text-right hidden sm:block">
                            <div className="text-xs text-muted-foreground font-mono">ATS</div>
                            <div className="text-xl font-semibold text-primary">{a.ats_score_after}</div>
                          </div>
                        )}
                        <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, className = "" }: any) => (
  <div className={`p-6 rounded-2xl glass-card ${className}`}>
    <Icon className="w-5 h-5 text-primary mb-3" />
    <div className="text-3xl font-serif mb-1">{value}</div>
    <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider">{label}</div>
  </div>
);

export default Dashboard;
