import React, { useEffect, useState, useCallback } from 'react';
import { User, Target, MapPin, DollarSign, Code2, Save, Loader2 } from 'lucide-react';
import axios from 'axios';

const SKILL_OPTIONS = ['React', 'TypeScript', 'Node.js', 'Python', 'Java', 'AWS', 'Docker', 'GraphQL', 'Next.js', 'PostgreSQL', 'MongoDB', 'Redis', 'Kubernetes', 'Go', 'Rust'];

export const CandidateProfilePage: React.FC = () => {
  const [profile, setProfile] = useState<any>(null);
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
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/personalization/context', {
        headers: { Authorization: `Bearer ${token}` },
      });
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
      const token = localStorage.getItem('token');
      await axios.put('/api/personalization/context', {
        targetRole: { roleName: targetRole },
        targetCompanies: targetCompanies.split(',').map((s) => s.trim()).filter(Boolean),
        preferredLocations: preferredLocations.split(',').map((s) => s.trim()).filter(Boolean),
        salaryExpectations: { min: salaryMin, currency: 'USD' },
        skills,
        prefersRemote,
      }, { headers: { Authorization: `Bearer ${token}` } });
      setSavedMsg('Profile saved ✓');
      setTimeout(() => setSavedMsg(''), 3000);
    } catch (err) {
      console.error('Save error:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const toggleSkill = (skill: string) => {
    setSkills((prev) => prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]);
  };

  const addCustomSkill = () => {
    if (customSkill.trim() && !skills.includes(customSkill.trim())) {
      setSkills((prev) => [...prev, customSkill.trim()]);
      setCustomSkill('');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-6 h-6 text-blue-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-200">
      <div>
        <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 font-mono text-[10px] font-bold tracking-wider uppercase border border-indigo-500/20">
          Candidate Aggregate
        </span>
        <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight mt-1">Career Profile</h1>
        <p className="text-xs text-slate-400 mt-1">
          Your profile powers the Eligibility Engine, Personalization Engine, Auto Apply, and AI Career Coach.
        </p>
      </div>

      {/* Target Role */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400"><Target className="w-4 h-4" /></div>
          <h2 className="font-bold text-slate-100">Career Goals</h2>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Target Role</label>
            <input
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Senior Software Engineer"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm text-slate-200 focus:outline-none focus:border-blue-500/50 transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Target Companies (comma-separated)</label>
            <input
              value={targetCompanies}
              onChange={(e) => setTargetCompanies(e.target.value)}
              placeholder="e.g. Google, Stripe, Vercel"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm text-slate-200 focus:outline-none focus:border-blue-500/50 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Location & Remote */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400"><MapPin className="w-4 h-4" /></div>
          <h2 className="font-bold text-slate-100">Location Preferences</h2>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Preferred Locations (comma-separated)</label>
            <input
              value={preferredLocations}
              onChange={(e) => setPreferredLocations(e.target.value)}
              placeholder="e.g. San Francisco, New York, Remote"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm text-slate-200 focus:outline-none focus:border-blue-500/50"
            />
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={prefersRemote}
              onChange={(e) => setPrefersRemote(e.target.checked)}
              className="w-4 h-4 rounded bg-slate-800 border-slate-700 text-blue-600 focus:ring-0"
            />
            <span className="text-sm text-slate-300">Open to remote positions</span>
          </label>
        </div>
      </div>

      {/* Salary */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"><DollarSign className="w-4 h-4" /></div>
          <h2 className="font-bold text-slate-100">Salary Expectations</h2>
        </div>
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-medium text-slate-400">Minimum Annual Salary</label>
            <span className="text-sm font-bold text-emerald-400">${salaryMin.toLocaleString()}</span>
          </div>
          <input
            type="range"
            min={40000}
            max={500000}
            step={5000}
            value={salaryMin}
            onChange={(e) => setSalaryMin(Number(e.target.value))}
            className="w-full accent-blue-500"
          />
          <div className="flex justify-between text-[10px] text-slate-600 mt-1 font-mono">
            <span>$40K</span><span>$500K</span>
          </div>
        </div>
      </div>

      {/* Skills */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400"><Code2 className="w-4 h-4" /></div>
          <h2 className="font-bold text-slate-100">Skills</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {SKILL_OPTIONS.map((skill) => (
            <button
              key={skill}
              onClick={() => toggleSkill(skill)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                skills.includes(skill)
                  ? 'bg-blue-600/20 border-blue-500/40 text-blue-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              {skill}
            </button>
          ))}
        </div>
        {skills.filter((s) => !SKILL_OPTIONS.includes(s)).map((s) => (
          <span key={s} className="px-3 py-1.5 rounded-xl text-xs font-medium border bg-purple-600/20 border-purple-500/40 text-purple-300 mr-2">{s}</span>
        ))}
        <div className="flex gap-2 mt-2">
          <input
            value={customSkill}
            onChange={(e) => setCustomSkill(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addCustomSkill()}
            placeholder="Add custom skill..."
            className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-purple-500/50"
          />
          <button onClick={addCustomSkill} className="px-3 py-2 rounded-xl bg-purple-600/20 border border-purple-500/40 text-purple-300 text-xs font-bold hover:bg-purple-600/30 transition-all">
            Add
          </button>
        </div>
      </div>

      {/* Save */}
      <div className="flex items-center justify-between">
        {savedMsg && <span className="text-xs text-emerald-400 font-medium">{savedMsg}</span>}
        <div className="flex-1" />
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-bold text-sm flex items-center gap-2 transition-all shadow-lg shadow-blue-600/20"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{isSaving ? 'Saving...' : 'Save Profile'}</span>
        </button>
      </div>
    </div>
  );
};

export default CandidateProfilePage;
