import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Sparkles,
  FileText,
  Layers,
  Briefcase,
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../components/ui/tabs';
import { Progress } from '../../components/ui/progress';
import { Separator } from '../../components/ui/separator';

export const LandingPage: React.FC = () => {
  const [heroWord, setHeroWord] = useState(0);
  const words = ['interviews', 'callbacks', 'offers'];

  useEffect(() => {
    const t = setInterval(() => setHeroWord(p => (p + 1) % words.length), 2200);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">

      {/* ── NAV ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
        <div className="max-w-[1200px] mx-auto px-6 h-14 flex items-center justify-between">
          <img src="/mino-logo-v2.png" alt="MINO" className="h-10 w-auto object-contain" />

          <div className="flex items-center gap-3">
            <Link to="/login" className="text-[13px] font-semibold text-muted-foreground hover:text-foreground transition-colors hidden sm:block">Log in</Link>
            <Link to="/login" className="px-4 py-2 rounded-lg bg-foreground text-background text-[13px] font-bold hover:opacity-90 transition-all">
              Start free →
            </Link>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="pt-28 pb-20 px-6">
        <div className="max-w-[1200px] mx-auto">
          <div className="max-w-3xl">
            {/* Eyebrow */}
            <div className="flex items-center gap-3 mb-8">
              <span className="h-px w-8 bg-foreground/20" />
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Resume infrastructure for engineers</span>
            </div>

            {/* Headline — the rotating word adds life without being gimmicky */}
            <h1 className="text-[clamp(2.5rem,6vw,5rem)] font-black leading-[0.95] tracking-tight mb-8">
              Your resume is<br />
              costing you{' '}
              <span className="relative inline-block">
                <span className="relative z-10 text-transparent bg-clip-text bg-gradient-to-r from-foreground to-foreground/60">
                  {words.map((w, i) => (
                    <span
                      key={w}
                      className={`transition-all duration-500 ${heroWord === i ? 'opacity-100' : 'opacity-0 absolute left-0'}`}
                    >
                      {w}.
                    </span>
                  ))}
                </span>
              </span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-xl leading-relaxed mb-16">
              Most engineering resumes get auto-rejected before a human ever reads them. MINO fixes that — with templates that actually pass ATS filters, AI that writes like you (but better), and a pipeline tracker so you never lose track of where you applied.
            </p>

            {/* CTA — just one. Clear and direct. */}
            <div className="flex items-center gap-4 mt-8">
              <Link to="/login" className="group px-6 py-3 rounded-lg bg-foreground text-background text-[14px] font-bold hover:opacity-90 transition-all inline-flex items-center gap-2">
                Build your resume <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <span className="text-[13px] text-muted-foreground">Free forever. No card needed.</span>
            </div>
          </div>

          {/* Product screenshot — this is what separates crafted from generic */}
          <div className="mt-20 relative">
            {/* Browser chrome */}
            <div className="rounded-xl border border-border bg-surface-elevated overflow-hidden shadow-2xl shadow-foreground/5">
              {/* URL bar */}
              <div className="h-10 bg-background border-b border-border flex items-center px-4 gap-3">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-border" />
                  <div className="w-2.5 h-2.5 rounded-full bg-border" />
                  <div className="w-2.5 h-2.5 rounded-full bg-border" />
                </div>
                <div className="flex-1 h-6 rounded-md bg-surface-elevated border border-border flex items-center px-3">
                  <span className="text-[11px] text-muted-foreground font-medium">app.usemino.com/builder</span>
                </div>
              </div>
              {/* App content — we show a REAL-looking resume builder UI */}
              <div className="flex h-[500px]">
                {/* Sidebar */}
                <div className="w-56 border-r border-border p-4 space-y-1 shrink-0 hidden md:block">
                  {['Personal Info', 'Experience', 'Education', 'Skills', 'Projects'].map((item, i) => (
                    <div key={item} className={`px-3 py-2.5 rounded-lg text-[13px] font-medium ${i === 1 ? 'bg-foreground/5 text-foreground' : 'text-muted-foreground'}`}>
                      {item}
                    </div>
                  ))}
                  <div className="pt-4 mt-4 border-t border-border">
                    <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground/60">ATS Score</div>
                    <div className="px-3 mt-1">
                      <div className="text-2xl font-bold font-mono text-[#1DB954]">92<span className="text-sm font-normal text-muted-foreground ml-0.5">/100</span></div>
                      <div className="mt-2 h-1 bg-border/40 rounded-full overflow-hidden">
                        <div className="h-full w-[92%] bg-[#1DB954] rounded-full" />
                      </div>
                    </div>
                  </div>
                </div>
                {/* Editor */}
                <div className="flex-1 p-6 space-y-5 overflow-hidden">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground/60 mb-2">Experience</div>
                    <div className="space-y-4">
                      <div className="p-4 rounded-lg border border-border bg-background">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-bold text-sm text-foreground">Senior Frontend Engineer</div>
                          <div className="text-xs text-muted-foreground">2022 — Present</div>
                        </div>
                        <div className="text-xs text-muted-foreground mb-3">Acme Corp · San Francisco, CA</div>
                        <div className="space-y-2">
                          <div className="text-[13px] text-foreground/80 leading-relaxed">• Led migration from CRA to Next.js, reducing bundle size by 47% and improving LCP from 3.2s to 1.1s</div>
                          <div className="text-[13px] text-foreground/80 leading-relaxed">• Built a component library used by 12 teams across 3 products, cutting UI development time by 60%</div>
                          <div className="text-[13px] text-foreground/80 leading-relaxed flex items-start gap-2">
                            <span>• Implemented real-time collaboration features serving 50K+ DAU</span>
                            <span className="shrink-0 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-600 border border-amber-500/20">AI Enhanced</span>
                          </div>
                        </div>
                      </div>
                      <div className="p-4 rounded-lg border border-dashed border-border/60 bg-background/50">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-bold text-sm text-foreground/60">Frontend Engineer</div>
                          <div className="text-xs text-muted-foreground/60">2020 — 2022</div>
                        </div>
                        <div className="text-xs text-muted-foreground/60">StartupXYZ · Remote</div>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Live Preview */}
                <div className="w-72 border-l border-border p-4 bg-white shrink-0 hidden lg:block">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-3 text-center">Live Preview</div>
                  <div className="space-y-3 px-2">
                    <div className="text-center">
                      <div className="text-sm font-black text-zinc-900">ALEX CHEN</div>
                      <div className="text-[9px] text-zinc-500 mt-0.5">Senior Frontend Engineer · San Francisco</div>
                      <div className="text-[8px] text-zinc-400 mt-0.5">alex@email.com · github.com/alexchen</div>
                    </div>
                    <div className="h-px bg-zinc-200" />
                    <div>
                      <div className="text-[8px] font-bold text-zinc-700 uppercase tracking-wider mb-1">Experience</div>
                      <div className="text-[7px] text-zinc-600 leading-relaxed space-y-0.5">
                        <div className="font-semibold text-zinc-800">Senior Frontend Engineer · Acme Corp</div>
                        <div>• Led Next.js migration, -47% bundle, 1.1s LCP</div>
                        <div>• Built component lib for 12 teams, -60% dev time</div>
                        <div>• Real-time collab features, 50K+ DAU</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── THE PROBLEM (not a features grid — a narrative) ── */}
      <section className="py-24 px-6 border-t border-border/50">
        <div className="max-w-[1200px] mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            {/* Left: The problem, stated bluntly */}
            <div>
              <h2 className="text-3xl md:text-4xl font-black tracking-tight leading-[1.15] mb-6">
                75% of resumes are rejected<br />before a human sees them.
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-8">
                Applicant Tracking Systems scan for specific formatting, keywords, and structure. If your resume doesn't match, it's gone. Doesn't matter how qualified you are.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                MINO's templates are reverse-engineered from the parsing rules of the top 12 ATS platforms. Every font choice, margin, and section header is intentional.
              </p>
            </div>
            {/* Right: A visual comparison */}
            <div className="space-y-4">
              {/* Bad resume */}
              <div className="p-5 rounded-xl border border-red-500/20 bg-red-500/[0.03] relative">
                <div className="absolute top-3 right-3 px-2 py-0.5 rounded text-[10px] font-bold bg-red-500/10 text-red-500 border border-red-500/20">Rejected</div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center text-red-500 text-xs font-black">✕</div>
                  <div>
                    <div className="text-sm font-bold text-foreground">typical_resume_final_v3.pdf</div>
                    <div className="text-xs text-muted-foreground">Two-column layout · Infographic style</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[11px]">
                  <div className="px-2 py-1.5 rounded bg-red-500/5 text-center"><span className="font-bold font-mono text-red-500">23%</span><br /><span className="text-muted-foreground">ATS parse</span></div>
                  <div className="px-2 py-1.5 rounded bg-red-500/5 text-center"><span className="font-bold font-mono text-red-500">0</span><br /><span className="text-muted-foreground">Callbacks</span></div>
                  <div className="px-2 py-1.5 rounded bg-red-500/5 text-center"><span className="font-bold font-mono text-red-500">2 mo</span><br /><span className="text-muted-foreground">No offers</span></div>
                </div>
              </div>
              {/* Good resume */}
              <div className="p-5 rounded-xl border border-[#1DB954]/20 bg-[#1DB954]/[0.03] relative">
                <div className="absolute top-3 right-3 px-2 py-0.5 rounded text-[10px] font-bold bg-[#1DB954]/10 text-[#1DB954] border border-[#1DB954]/20">Passed</div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-[#1DB954]/10 flex items-center justify-center text-[#1DB954] text-xs font-black">✓</div>
                  <div>
                    <div className="text-sm font-bold text-foreground">alex_chen_resume.pdf</div>
                    <div className="text-xs text-muted-foreground">MINO template · ATS-optimized</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[11px]">
                  <div className="px-2 py-1.5 rounded bg-[#1DB954]/5 text-center"><span className="font-bold font-mono text-[#1DB954]">94%</span><br /><span className="text-muted-foreground">ATS parse</span></div>
                  <div className="px-2 py-1.5 rounded bg-[#1DB954]/5 text-center"><span className="font-bold font-mono text-[#1DB954]">12</span><br /><span className="text-muted-foreground">Callbacks</span></div>
                  <div className="px-2 py-1.5 rounded bg-[#1DB954]/5 text-center"><span className="font-bold font-mono text-[#1DB954]">3 wk</span><br /><span className="text-muted-foreground">First offer</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── THE PLATFORM (shadcn UI Component-Driven Showcase) ── */}
      <section id="product" className="py-24 px-6 bg-surface-elevated/20 border-y border-border/50">
        <div className="max-w-[1200px] mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <span className="h-px w-8 bg-foreground/20" />
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">The platform</span>
          </div>

          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-4">
              Everything built for engineering careers.
            </h2>
            <p className="text-muted-foreground text-sm md:text-base">
              A unified workspace to build ATS resumes, manage your job search pipeline, and match with verified tech roles.
            </p>
          </div>

          {/* Interactive Shadcn Tabs Component */}
          <Tabs defaultValue="builder" className="w-full">
            <div className="flex justify-center mb-8">
              <TabsList className="grid grid-cols-3 w-full max-w-md">
                <TabsTrigger value="builder" className="gap-1.5 font-bold">
                  <FileText className="w-3.5 h-3.5" /> Resume Builder
                </TabsTrigger>
                <TabsTrigger value="tracker" className="gap-1.5 font-bold">
                  <Layers className="w-3.5 h-3.5" /> Pipeline Tracker
                </TabsTrigger>
                <TabsTrigger value="jobs" className="gap-1.5 font-bold">
                  <Briefcase className="w-3.5 h-3.5" /> Job Feed
                </TabsTrigger>
              </TabsList>
            </div>

            {/* TAB 1: RESUME BUILDER */}
            <TabsContent value="builder">
              <Card className="border-border shadow-xl overflow-hidden bg-background">
                <CardHeader className="p-6 border-b border-border/60 bg-surface-elevated/30 flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="success">01</Badge>
                      <CardTitle className="text-xl">ATS Resume Builder</CardTitle>
                    </div>
                    <CardDescription className="mt-1">
                      Live preview as you type. Real-time ATS compatibility scoring. AI that rewrites bullet points with quantified metrics.
                    </CardDescription>
                  </div>
                  <Button size="sm" asChild className="font-bold">
                    <Link to="/login">Try Builder →</Link>
                  </Button>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid lg:grid-cols-3 gap-6 items-start">
                    {/* Left: Bullet Enhancer UI */}
                    <div className="lg:col-span-2 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Experience Editor</span>
                        <Badge variant="warning">
                          <Sparkles className="w-3 h-3 mr-1" /> AI Metric Rewriter Active
                        </Badge>
                      </div>

                      <Card className="p-4 border-border bg-surface-elevated/30 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-bold text-sm">Senior Frontend Engineer</div>
                            <div className="text-xs text-muted-foreground">Acme Corp · San Francisco, CA</div>
                          </div>
                          <Badge variant="outline">2022 — Present</Badge>
                        </div>
                        <Separator />
                        <div className="space-y-2 text-xs">
                          <div className="p-3 rounded-lg bg-background border border-border/70 flex items-start gap-2.5">
                            <CheckCircle2 className="w-4 h-4 text-[#1DB954] shrink-0 mt-0.5" />
                            <span className="leading-relaxed">Led migration from CRA to Next.js, reducing bundle size by 47% and improving LCP from 3.2s to 1.1s</span>
                          </div>
                          <div className="p-3 rounded-lg bg-background border border-border/70 flex items-start gap-2.5">
                            <CheckCircle2 className="w-4 h-4 text-[#1DB954] shrink-0 mt-0.5" />
                            <span className="leading-relaxed">Built design system library used across 12 product teams, cutting UI engineering sprint time by 60%</span>
                          </div>
                        </div>
                      </Card>
                    </div>

                    {/* Right: Live ATS Gauge Card */}
                    <Card className="p-5 border-border bg-surface-elevated/20 flex flex-col justify-between">
                      <div>
                        <CardTitle className="text-sm font-bold mb-1 text-foreground">Live ATS Score</CardTitle>
                        <CardDescription className="text-xs text-muted-foreground">Parsed against 12 enterprise ATS rules</CardDescription>

                        <div className="my-5 text-center">
                          <div className="text-4xl font-bold font-mono text-[#1DB954] tracking-tight">
                            92<span className="text-sm font-normal text-muted-foreground ml-1">/100</span>
                          </div>
                          <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#1DB954]/10 text-[#1DB954] border border-[#1DB954]/30 mt-2">
                            Excellent
                          </div>
                        </div>

                        <div className="space-y-3 text-xs">
                          <div>
                            <div className="flex justify-between mb-1.5 font-medium">
                              <span className="text-muted-foreground text-[11px]">Keywords</span>
                              <span className="font-bold font-mono text-[#1DB954] text-[11px]">100%</span>
                            </div>
                            <Progress value={100} className="h-1 bg-border/40 border-0" indicatorClassName="bg-[#1DB954]" />
                          </div>
                          <div>
                            <div className="flex justify-between mb-1.5 font-medium">
                              <span className="text-muted-foreground text-[11px]">Action Verbs</span>
                              <span className="font-bold font-mono text-[#1DB954] text-[11px]">94%</span>
                            </div>
                            <Progress value={94} className="h-1 bg-border/40 border-0" indicatorClassName="bg-[#1DB954]" />
                          </div>
                          <div>
                            <div className="flex justify-between mb-1.5 font-medium">
                              <span className="text-muted-foreground text-[11px]">Formatting</span>
                              <span className="font-bold font-mono text-[#1DB954] text-[11px]">100%</span>
                            </div>
                            <Progress value={100} className="h-1 bg-border/40 border-0" indicatorClassName="bg-[#1DB954]" />
                          </div>
                        </div>
                      </div>
                    </Card>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* TAB 2: PIPELINE TRACKER */}
            <TabsContent value="tracker">
              <Card className="border-border shadow-xl overflow-hidden bg-background">
                <CardHeader className="p-6 border-b border-border/60 bg-surface-elevated/30 flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="success">02</Badge>
                      <CardTitle className="text-xl">Pipeline Tracker</CardTitle>
                    </div>
                    <CardDescription className="mt-1">
                      Visual Kanban board for your job search. Drag applications through stages and track offer status.
                    </CardDescription>
                  </div>
                  <Button size="sm" asChild className="font-bold">
                    <Link to="/login">Open Tracker →</Link>
                  </Button>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid md:grid-cols-3 gap-4">
                    {/* Column 1: Applied */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-2 rounded-lg bg-surface-elevated border border-border/60">
                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Applied</span>
                        <Badge variant="outline">3</Badge>
                      </div>
                      <Card className="p-3.5 space-y-2 border-border hover:border-foreground/40 transition-colors">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs">Stripe</span>
                          <Badge variant="outline" className="text-[10px]">Remote</Badge>
                        </div>
                        <div className="text-xs text-muted-foreground">Staff Frontend Engineer</div>
                        <div className="text-[11px] text-[#1DB954] font-semibold font-mono">$195k - $240k</div>
                      </Card>
                      <Card className="p-3.5 space-y-2 border-border hover:border-foreground/40 transition-colors">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs">Linear</span>
                          <Badge variant="outline" className="text-[10px]">Remote</Badge>
                        </div>
                        <div className="text-xs text-muted-foreground">Product Engineer</div>
                        <div className="text-[11px] text-[#1DB954] font-semibold font-mono">$175k - $210k</div>
                      </Card>
                    </div>

                    {/* Column 2: Interview */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
                        <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Interviewing</span>
                        <Badge variant="warning" className="font-mono">2</Badge>
                      </div>
                      <Card className="p-3.5 space-y-2 border-amber-500/30 bg-amber-500/[0.02]">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs">Datadog</span>
                          <Badge variant="warning" className="text-[10px]">Round 2</Badge>
                        </div>
                        <div className="text-xs text-muted-foreground">Senior Infrastructure Eng</div>
                        <div className="text-[11px] text-muted-foreground">System Design · Wed</div>
                      </Card>
                      <Card className="p-3.5 space-y-2 border-border">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs">Vercel</span>
                          <Badge variant="outline" className="text-[10px]">Screen</Badge>
                        </div>
                        <div className="text-xs text-muted-foreground">Core Frontend Engineer</div>
                        <div className="text-[11px] text-[#1DB954] font-semibold font-mono">$180k - $225k</div>
                      </Card>
                    </div>

                    {/* Column 3: Offer */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-2 rounded-lg bg-[#1DB954]/10 border border-[#1DB954]/20">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#1DB954]">Offer 🎉</span>
                        <Badge variant="success" className="font-mono">1</Badge>
                      </div>
                      <Card className="p-4 space-y-2.5 border-[#1DB954]/40 bg-[#1DB954]/[0.03] shadow-sm">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm">Figma</span>
                          <Badge variant="success" className="text-[10px]">Offer</Badge>
                        </div>
                        <div className="text-xs text-muted-foreground">Senior Fullstack Engineer</div>
                        <div className="text-sm font-bold font-mono text-[#1DB954]">$215,000 Total Comp</div>
                      </Card>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* TAB 3: JOB FEED */}
            <TabsContent value="jobs">
              <Card className="border-border shadow-xl overflow-hidden bg-background">
                <CardHeader className="p-6 border-b border-border/60 bg-surface-elevated/30 flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="success" className="font-mono">03</Badge>
                      <CardTitle className="text-xl">Curated Job Intelligence</CardTitle>
                    </div>
                    <CardDescription className="mt-1">
                      Direct engineering roles with transparent compensation and 1-click apply.
                    </CardDescription>
                  </div>
                  <Button size="sm" asChild className="font-bold">
                    <Link to="/login">Browse All Jobs →</Link>
                  </Button>
                </CardHeader>
                <CardContent className="p-0 divide-y divide-border">
                  {[
                    { company: 'Stripe', role: 'Staff Frontend Engineer', loc: 'Remote · US', pay: '$190k - $240k', match: 96, tags: ['React', 'TypeScript', 'Node'] },
                    { company: 'Vercel', role: 'Solutions Architect', loc: 'Remote · Global', pay: '$180k - $220k', match: 92, tags: ['Next.js', 'Edge', 'Cloud'] },
                    { company: 'Notion', role: 'Full Stack Engineer', loc: 'San Francisco, CA', pay: '$175k - $215k', match: 89, tags: ['React', 'PostgreSQL', 'APIs'] },
                  ].map((job) => (
                    <div key={job.company} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-surface-elevated/30 transition-colors">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm">{job.role}</span>
                          <Badge variant="outline" className="text-[10px]">{job.company}</Badge>
                        </div>
                        <div className="text-xs text-muted-foreground flex items-center gap-3">
                          <span>{job.loc}</span>
                          <span>•</span>
                          <span className="font-semibold font-mono text-[#1DB954]">{job.pay}</span>
                        </div>
                        <div className="flex gap-1.5 pt-1">
                          {job.tags.map(tag => (
                            <Badge key={tag} variant="secondary" className="text-[10px] px-2 py-0">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 self-end sm:self-center">
                        <div className="text-right">
                          <div className="text-xs font-bold font-mono text-[#1DB954]">{job.match}% match</div>
                          <div className="text-[10px] text-muted-foreground">Based on resume</div>
                        </div>
                        <Button size="sm" asChild>
                          <Link to="/login">Apply</Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 px-6 border-t border-border/50">
        <div className="max-w-[600px] mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-black tracking-tight mb-4">
            Stop getting ghosted.
          </h2>
          <p className="text-muted-foreground mb-8">
            Build a resume that actually gets read. Takes about 10 minutes.
          </p>
          <Link to="/login" className="group inline-flex px-6 py-3 rounded-lg bg-foreground text-background text-[14px] font-bold hover:opacity-90 transition-all items-center gap-2">
            Start building — free <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
          <div className="flex items-center justify-center gap-5 mt-5 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-[#1DB954]" /> No credit card</span>
            <span className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-[#1DB954]" /> Free forever tier</span>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-border/50">
        <div className="max-w-[1200px] mx-auto px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <img src="/mino-logo-v2.png" alt="MINO" className="h-8 w-auto object-contain opacity-60" />
            <div className="flex gap-5 text-[13px] text-muted-foreground">
              <Link to="/login" className="hover:text-foreground transition-colors">Builder</Link>
              <a href="#product" className="hover:text-foreground transition-colors">Product</a>
              <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
              <a href="#" className="hover:text-foreground transition-colors">Terms</a>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors" aria-label="Twitter">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
            </a>
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors" aria-label="GitHub">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" /></svg>
            </a>
            <span className="text-xs text-muted-foreground/50">© {new Date().getFullYear()} MINO</span>
          </div>
        </div>
      </footer>

    </div>
  );
};
