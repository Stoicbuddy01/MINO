import React, { useEffect, useState, useCallback } from 'react';
import {
  Building2,
  Sparkles,
  Zap,
  Globe,
  Users,
  MapPin,
  TrendingUp,
  Award,
  Layers,
  Code,
  Server,
  Database,
  Cloud,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  ArrowRightLeft,
} from 'lucide-react';
import axios from 'axios';
import { SkeletonCard } from '../shared/SkeletonCard';

interface CompanyProfile {
  id: string;
  companyName: string;
  website: string;
  logoUrl?: string;
  industry: string;
  companySize: string;
  headquarters: string;
  hiringStatus: string;
  description: string;
  publicCareersUrl: string;
  hiringTags: string[];
  metrics: {
    openJobsCount: number;
    hiringVelocity: string;
    topHiringRoles: string[];
    topTechnologies: string[];
    remoteRatioPercentage: number;
    internshipAvailable: boolean;
    hiringTrend: string;
  };
  techStack: {
    programmingLanguages: string[];
    frontendStack: string[];
    backendStack: string[];
    cloudDevOps: string[];
    databaseStack: string[];
  };
  candidateMatch?: {
    overallMatchScore: number;
    whyItMatches: string;
    strengths: string[];
    recommendedPreparation: string[];
  };
}

interface CompanyComparison {
  company1: CompanyProfile;
  company2: CompanyProfile;
  winnerSummary: string;
  matchScoreComparison: { company1Score: number; company2Score: number };
}

export const CompanyIntelligencePage: React.FC = () => {
  const [companies, setCompanies] = useState<CompanyProfile[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<CompanyProfile | null>(null);
  const [comparison, setComparison] = useState<CompanyComparison | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'EXPLORER' | 'COMPARISON'>('EXPLORER');

  // Comparison selections
  const [c1Name, setC1Name] = useState('Google');
  const [c2Name, setC2Name] = useState('Microsoft');
  const [isComparing, setIsComparing] = useState(false);

  const fetchCompanies = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/company', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = res.data?.data || [];
      setCompanies(list);
      if (list.length > 0) setSelectedCompany(list[0]);
    } catch (err) {
      console.error('Error fetching companies:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  const handleCompare = async () => {
    setIsComparing(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`/api/company/compare?c1=${c1Name}&c2=${c2Name}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setComparison(res.data?.data || null);
    } catch (err) {
      console.error('Error comparing companies:', err);
    } finally {
      setIsComparing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <SkeletonCard lines={4} />
        <SkeletonCard lines={6} />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 font-mono text-[10px] font-bold tracking-wider uppercase border border-blue-500/20">
            Company Intelligence Platform V4
          </span>
          <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight mt-1">
            Company Knowledge Graph & Analytics
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Single source of truth for hiring velocity, technology stack breakdowns, and candidate match scores.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('EXPLORER')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'EXPLORER' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Company Explorer
          </button>
          <button
            onClick={() => {
              setActiveTab('COMPARISON');
              if (!comparison) handleCompare();
            }}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'COMPARISON' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Side-by-Side Compare
          </button>
        </div>
      </div>

      {activeTab === 'EXPLORER' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Indexed Companies List */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-400" />
              Indexed Enterprise Companies ({companies.length})
            </h3>

            <div className="space-y-2.5 max-h-[700px] overflow-y-auto pr-1">
              {companies.map((comp) => {
                const isSelected = selectedCompany?.id === comp.id;
                return (
                  <div
                    key={comp.id}
                    onClick={() => setSelectedCompany(comp)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 border-blue-500/50 shadow-md'
                        : 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-sm font-black text-blue-400 overflow-hidden shrink-0">
                          {comp.logoUrl ? (
                            <img src={comp.logoUrl} alt={comp.companyName} className="w-full h-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
                          ) : (
                            comp.companyName[0]
                          )}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-100">{comp.companyName}</h4>
                          <span className="text-[10px] text-slate-400">{comp.industry}</span>
                        </div>
                      </div>

                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                        {comp.metrics.openJobsCount} Open Jobs
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right 2 Cols: Selected Company Detailed Profile */}
          {selectedCompany && (
            <div className="lg:col-span-2 space-y-5">
              {/* Header Info Card */}
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-lg font-black text-blue-400 overflow-hidden shrink-0">
                      {selectedCompany.companyName[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl font-extrabold text-slate-100">{selectedCompany.companyName}</h2>
                        <a href={selectedCompany.website} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-blue-400">
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                      <p className="text-xs text-slate-400">{selectedCompany.headquarters} · {selectedCompany.companySize}</p>
                    </div>
                  </div>

                  {selectedCompany.candidateMatch && (
                    <div className="px-4 py-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2 shrink-0">
                      <Award className="w-4 h-4 text-emerald-400" />
                      <div>
                        <div className="text-xs font-bold text-emerald-300">{selectedCompany.candidateMatch.overallMatchScore}% Company Match</div>
                        <div className="text-[9px] font-mono text-emerald-400/80">High Compatibility</div>
                      </div>
                    </div>
                  )}
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{selectedCompany.description}</p>
              </div>

              {/* Categorized Tech Stack Breakdown */}
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
                <h3 className="text-xs font-extrabold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <Layers className="w-4 h-4 text-blue-400" />
                  Engineering Tech Stack Breakdown
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase flex items-center gap-1.5">
                      <Code className="w-3 h-3 text-blue-400" /> Programming Languages
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedCompany.techStack.programmingLanguages.map((t) => (
                        <span key={t} className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-200 border border-slate-800">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase flex items-center gap-1.5">
                      <Server className="w-3 h-3 text-emerald-400" /> Backend Infrastructure
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedCompany.techStack.backendStack.map((t) => (
                        <span key={t} className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-200 border border-slate-800">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase flex items-center gap-1.5">
                      <Cloud className="w-3 h-3 text-purple-400" /> Cloud & DevOps
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedCompany.techStack.cloudDevOps.map((t) => (
                        <span key={t} className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-200 border border-slate-800">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase flex items-center gap-1.5">
                      <Database className="w-3 h-3 text-amber-400" /> Data & Databases
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedCompany.techStack.databaseStack.map((t) => (
                        <span key={t} className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-200 border border-slate-800">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Side-by-Side Comparison Tool */
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <input
                type="text"
                value={c1Name}
                onChange={(e) => setC1Name(e.target.value)}
                placeholder="Company 1 (e.g. Google)"
                className="px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 font-bold focus:outline-none focus:border-blue-500"
              />
              <span className="text-xs font-extrabold text-slate-500 font-mono">VS</span>
              <input
                type="text"
                value={c2Name}
                onChange={(e) => setC2Name(e.target.value)}
                placeholder="Company 2 (e.g. Microsoft)"
                className="px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 font-bold focus:outline-none focus:border-blue-500"
              />
            </div>

            <button
              onClick={handleCompare}
              disabled={isComparing}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition-all w-full sm:w-auto justify-center"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              Compare Companies
            </button>
          </div>

          {comparison && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Company 1 */}
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-extrabold text-slate-100">{comparison.company1.companyName}</h3>
                  <span className="text-xs font-mono font-bold text-emerald-400">
                    Match: {comparison.matchScoreComparison.company1Score}%
                  </span>
                </div>
                <p className="text-xs text-slate-400">{comparison.company1.description}</p>
                <div className="text-xs font-mono text-slate-300">Open Jobs: {comparison.company1.metrics.openJobsCount}</div>
              </div>

              {/* Company 2 */}
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-extrabold text-slate-100">{comparison.company2.companyName}</h3>
                  <span className="text-xs font-mono font-bold text-emerald-400">
                    Match: {comparison.matchScoreComparison.company2Score}%
                  </span>
                </div>
                <p className="text-xs text-slate-400">{comparison.company2.description}</p>
                <div className="text-xs font-mono text-slate-300">Open Jobs: {comparison.company2.metrics.openJobsCount}</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CompanyIntelligencePage;
