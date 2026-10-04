import React, { useEffect, useState, useCallback } from 'react';
import { User, Target, MapPin, Code2, Save, Loader2, Plus, X, Briefcase, Globe, Sparkles } from 'lucide-react';
import { api } from '@services/api';
import { SkeletonCard } from '../../shared/SkeletonCard';

const SKILL_OPTIONS = ['React', 'TypeScript', 'Node.js', 'Python', 'Java', 'AWS', 'Docker', 'GraphQL', 'Next.js', 'PostgreSQL', 'MongoDB', 'Redis', 'Kubernetes', 'Go', 'Rust', 'Ruby', 'C++', 'C#', 'SQL', 'Vue', 'Angular', 'Swift', 'Kotlin', 'React Native', 'Flutter', 'Spring Boot', 'Django'];

export const CandidateProfilePage: React.FC = () => {
  const [, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const [targetRole, setTargetRole] = useState('');
  const [targetCompanies, setTargetCompanies] = useState('');
  const [preferredLocations, setPreferredLocations] = useState('');
  const [salaryMin, setSalaryMin] = useState(80000);
  const [skills, setSkills] = useState<string[]>([]);
  const [prefersRemote, setPrefersRemote] = useState(true);
  const [customSkill, setCustomSkill] = useState('');

  const fetchProfile = useCallback(async () => {
    try {
      const res = await api.get('/personalization/context');
      const data = res.data?.data;
      if (data) {
        setProfile(data);
        setTargetRole(data.targetRole?.roleName || '');
        setTargetCompanies((data.targetCompanies || []).join(', '));
        setPreferredLocations((data.preferredLocations || []).join(', '));
        setSalaryMin(data.salaryExpectations?.min || 80000);
        setSkills(data.skills || []);
        setPrefersRemote(data.prefersRemote ?? true);
      }
    } catch (err) {
      console.error('Profile fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await api.put('/personalization/context', {
        targetRole: { roleName: targetRole },
        targetCompanies: targetCompanies.split(',').map((s) => s.trim()).filter(Boolean),
        preferredLocations: preferredLocations.split(',').map((s) => s.trim()).filter(Boolean),
        salaryExpectations: { min: salaryMin, currency: 'USD' },
        skills,
        prefersRemote,
      });
      setSavedMsg('Profile saved successfully');
      setTimeout(() => setSavedMsg(''), 3000);
    } catch (err) {
      console.error('Profile save error:', err);
      setSavedMsg('Failed to save profile');
      setTimeout(() => setSavedMsg(''), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const addSkill = (s: string) => {
    if (!skills.includes(s)) setSkills([...skills, s]);
    setCustomSkill('');
  };
  const removeSkill = (s: string) => setSkills(skills.filter((sk) => sk !== s));

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <SkeletonCard lines={2} />
        <SkeletonCard lines={8} />
        <SkeletonCard lines={6} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      {/* Header */}
      <div className="p-8 rounded-3xl glass-surface border border-border shadow-lg relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6 group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[80px] rounded-full pointer-events-none" />
        
        <div className="flex items-start gap-5 relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-surface-elevated border border-border flex items-center justify-center shrink-0 shadow-sm">
            <User className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight font-heading">Candidate Profile</h1>
            <p className="text-sm text-muted-foreground mt-1 font-medium max-w-xl">
              Configure your career preferences to receive highly accurate job matches and tailored recommendations.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 relative z-10">
          {savedMsg && (
            <span className={`text-xs font-bold px-3 py-1.5 rounded-lg border ${savedMsg.includes('Failed') ? 'bg-destructive/10 text-destructive border-destructive/20' : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'}`}>
              {savedMsg}
            </span>
          )}
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold shadow-md hover:shadow-primary/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100 flex items-center gap-2"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Profile
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Basic Preferences */}
        <div className="p-8 rounded-3xl glass-surface border border-border space-y-6 shadow-sm">
          <div className="flex items-center gap-3 border-b border-border/50 pb-4">
            <div className="p-2 rounded-lg bg-surface-elevated border border-border">
              <Target className="w-4 h-4 text-primary" />
            </div>
            <h2 className="text-lg font-bold text-foreground font-heading">Career Targets</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-2">Target Role</label>
              <div className="relative">
                <Briefcase className="w-4 h-4 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. Senior Frontend Engineer"
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-surface-elevated border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-muted-foreground shadow-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-2">Target Companies (Comma separated)</label>
              <div className="relative">
                <Target className="w-4 h-4 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  value={targetCompanies}
                  onChange={(e) => setTargetCompanies(e.target.value)}
                  placeholder="Google, Stripe, Vercel"
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-surface-elevated border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-muted-foreground shadow-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-2 flex items-center justify-between">
                Minimum Base Salary (USD)
                <span className="text-primary font-mono">${salaryMin.toLocaleString()}</span>
              </label>
              <div className="relative pt-2">
                <input
                  type="range"
                  min="40000"
                  max="300000"
                  step="5000"
                  value={salaryMin}
                  onChange={(e) => setSalaryMin(Number(e.target.value))}
                  className="w-full accent-primary h-1.5 bg-border rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Location & Remote */}
        <div className="p-8 rounded-3xl glass-surface border border-border space-y-6 shadow-sm">
           <div className="flex items-center gap-3 border-b border-border/50 pb-4">
            <div className="p-2 rounded-lg bg-surface-elevated border border-border">
              <MapPin className="w-4 h-4 text-primary" />
            </div>
            <h2 className="text-lg font-bold text-foreground font-heading">Location Preferences</h2>
          </div>

          <div className="space-y-6">
            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-2">Preferred Locations (Comma separated)</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  value={preferredLocations}
                  onChange={(e) => setPreferredLocations(e.target.value)}
                  placeholder="San Francisco, New York, London"
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-surface-elevated border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-muted-foreground shadow-sm"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface-elevated border border-border flex items-center justify-between cursor-pointer hover:border-primary/50 transition-colors" onClick={() => setPrefersRemote(!prefersRemote)}>
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${prefersRemote ? 'bg-primary/20 text-primary' : 'bg-background text-muted-foreground'}`}>
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-foreground">Open to Remote Work</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">Include remote opportunities in job matching</p>
                </div>
              </div>
              <div className={`w-10 h-6 rounded-full p-1 transition-colors ${prefersRemote ? 'bg-primary' : 'bg-border'}`}>
                <div className={`w-4 h-4 rounded-full bg-white transition-transform ${prefersRemote ? 'translate-x-4' : 'translate-x-0'}`} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Skills Profile */}
      <div className="p-8 rounded-3xl glass-surface border border-border shadow-sm">
        <div className="flex items-center gap-3 border-b border-border/50 pb-4 mb-6">
          <div className="p-2 rounded-lg bg-surface-elevated border border-border">
            <Code2 className="w-4 h-4 text-primary" />
          </div>
          <h2 className="text-lg font-bold text-foreground font-heading">Technical Skills Profile</h2>
        </div>

        <div className="space-y-6">
          <div>
            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-3">Your Skills</label>
            {skills.length === 0 ? (
              <div className="p-6 text-center rounded-xl border border-border border-dashed bg-surface-elevated/50 flex flex-col items-center gap-2">
                <Sparkles className="w-5 h-5 text-muted-foreground" />
                <p className="text-sm font-medium text-muted-foreground">No skills added yet. Add skills to improve job match accuracy.</p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {skills.map((s) => (
                  <span key={s} className="pl-3 pr-1 py-1.5 rounded-lg bg-primary/10 border border-primary/20 text-primary text-xs font-bold flex items-center gap-2 shadow-sm group">
                    {s}
                    <button onClick={() => removeSkill(s)} className="p-1 rounded-md hover:bg-primary/20 transition-colors">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-border/50">
            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-3">Suggested Skills</label>
            <div className="flex flex-wrap gap-2 mb-6">
              {SKILL_OPTIONS.filter((s) => !skills.includes(s)).map((s) => (
                <button
                  key={s}
                  onClick={() => addSkill(s)}
                  className="px-3 py-1.5 rounded-lg bg-surface-elevated border border-border text-muted-foreground hover:text-foreground hover:bg-muted hover:border-primary/30 text-xs font-medium transition-all flex items-center gap-1.5 shadow-sm"
                >
                  <Plus className="w-3 h-3" /> {s}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <input
                value={customSkill}
                onChange={(e) => setCustomSkill(e.target.value)}
                placeholder="Add another skill..."
                className="flex-1 max-w-xs px-4 py-2.5 rounded-xl bg-surface-elevated border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-muted-foreground shadow-sm"
                onKeyDown={(e) => e.key === 'Enter' && customSkill && addSkill(customSkill.trim())}
              />
              <button
                onClick={() => { if (customSkill) addSkill(customSkill.trim()); }}
                disabled={!customSkill.trim()}
                className="px-4 py-2.5 rounded-xl bg-surface-elevated border border-border hover:border-primary/50 text-foreground text-sm font-bold transition-all disabled:opacity-50 flex items-center gap-2 shadow-sm"
              >
                Add Skill
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateProfilePage;
