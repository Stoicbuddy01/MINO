import React, { useEffect, useState, useCallback } from 'react';
import { Search, Filter, Briefcase, X, RefreshCw, Activity, Sparkles, SlidersHorizontal, Compass } from 'lucide-react';
import { JobCard } from '../components/JobCard';
import { SkeletonGrid } from '../../shared/SkeletonCard';
import { EmptyState } from '../../shared/EmptyState';
import { api } from '@services/api';

type SortOption = 'match' | 'date' | 'salary' | 'company';

export const JobsHomePage: React.FC = () => {
  const [jobs, setJobs] = useState<any[]>([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [expandedTerms, setExpandedTerms] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('recent_job_searches') || '[]');
    } catch {
      return ['Software Engineer', 'Frontend Developer', 'Data Scientist', 'Remote React'];
    }
  });

  const [isLoading, setIsLoading] = useState(true);
  const [workMode, setWorkMode] = useState<string | undefined>(undefined);
  const [employmentType, setEmploymentType] = useState<string | undefined>(undefined);
  const [experienceLevel, setExperienceLevel] = useState<string | undefined>(undefined);
  const [sortBy, setSortBy] = useState<SortOption>('match');
  const [showFilters, setShowFilters] = useState(false);
  const [showMetrics, setShowMetrics] = useState(false);
  const [metrics, setMetrics] = useState<any>(null);
  const [page, setPage] = useState(1);

  // Debounce search input and fetch suggestions
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      if (searchQuery.trim().length >= 2) {
        api.get(`/jobs-v2/suggestions?q=${encodeURIComponent(searchQuery)}`)
          .then((res) => setSuggestions(res.data?.data || []))
          .catch(() => setSuggestions([]));
      } else {
        setSuggestions([]);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const fetchJobs = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: Record<string, string> = {
        page: String(page),
        limit: '12',
        sortBy,
      };

      if (debouncedQuery) params.query = debouncedQuery;
      if (locationQuery) params.location = locationQuery;
      if (workMode) params.workMode = workMode;
      if (employmentType) params.employmentType = employmentType;
      if (experienceLevel) params.experienceLevel = experienceLevel;

      const res = await api.get('/jobs-v2/feed', { params });
      const data = res.data?.data;
      const jobList = data?.jobs ?? data ?? [];
      setJobs(jobList);
      setTotalJobs(data?.total || jobList.length);
      if (data?.expandedTerms) setExpandedTerms(data.expandedTerms);
    } catch (err) {
      console.error('Error fetching jobs feed:', err);
    } finally {
      setIsLoading(false);
    }
  }, [debouncedQuery, locationQuery, workMode, employmentType, experienceLevel, sortBy, page]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const fetchObservability = async () => {
    try {
      const res = await api.get('/jobs-v2/observability');
      setMetrics(res.data?.data);
      setShowMetrics(true);
    } catch (err) {
      console.error('Error fetching metrics:', err);
    }
  };

  const handleSearchExecute = (queryText: string) => {
    setSearchQuery(queryText);
    setSuggestions([]);
    if (queryText && !recentSearches.includes(queryText)) {
      const updated = [queryText, ...recentSearches.slice(0, 4)];
      setRecentSearches(updated);
      localStorage.setItem('recent_job_searches', JSON.stringify(updated));
    }
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setDebouncedQuery('');
    setLocationQuery('');
    setWorkMode(undefined);
    setEmploymentType(undefined);
    setExperienceLevel(undefined);
    setSortBy('match');
    setPage(1);
    setExpandedTerms([]);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary font-mono text-[10px] font-bold tracking-wider uppercase border border-primary/20 flex items-center gap-1 shadow-sm">
              <Compass className="w-3 h-3 text-primary" />
              Real-Time AI Job Discovery
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-foreground tracking-tight font-heading">Jobs Intelligence</h1>
          <p className="text-sm text-muted-foreground mt-2 font-medium max-w-xl">
            {isLoading ? 'Executing semantic search across live job providers...' : `Showing ${totalJobs} verified active positions matched to your profile.`}
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={fetchObservability}
            className="p-2.5 rounded-xl bg-surface-elevated text-muted-foreground hover:text-foreground hover:bg-muted border border-border transition-all shadow-sm group"
            title="View Search Observability Metrics"
          >
            <Activity className="w-4 h-4 group-hover:text-primary transition-colors" />
          </button>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm border ${
              showFilters 
                ? 'bg-primary text-primary-foreground border-primary/20' 
                : 'bg-surface-elevated text-foreground hover:bg-muted border-border'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      {/* Semantic Expansion Badges */}
      {expandedTerms.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-primary/5 border border-primary/20 shadow-[0_0_15px_rgba(170,59,255,0.05)]">
          <Sparkles className="w-4 h-4 text-primary ml-1" />
          <span className="text-xs font-bold text-foreground">AI Expanded Search:</span>
          {expandedTerms.map(term => (
            <span key={term} className="px-2 py-1 rounded-md bg-background border border-border text-[10px] font-mono text-muted-foreground font-medium shadow-sm">
              {term}
            </span>
          ))}
        </div>
      )}

      {/* Main Search Bar */}
      <div className="flex flex-col md:flex-row gap-3 relative z-20">
        <div className="flex-1 relative group">
          <Search className="w-5 h-5 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2 group-focus-within:text-primary transition-colors" />
          <input
            type="text"
            placeholder="Search roles, companies, or skills..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearchExecute(searchQuery)}
            className="w-full pl-12 pr-10 py-3.5 rounded-2xl bg-surface-elevated border border-border text-foreground text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm placeholder:text-muted-foreground"
          />
          {searchQuery && (
            <button onClick={() => { setSearchQuery(''); setSuggestions([]); }} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          )}

          {/* Search Suggestions Dropdown */}
          {(suggestions.length > 0 || (searchQuery.length === 0 && recentSearches.length > 0)) && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-surface backdrop-blur-xl border border-border rounded-2xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
              {suggestions.length > 0 ? (
                <div className="p-2">
                  <div className="px-3 py-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Suggestions</div>
                  {suggestions.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => handleSearchExecute(s)}
                      className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-muted text-sm text-foreground flex items-center gap-3 transition-colors"
                    >
                      <Search className="w-3.5 h-3.5 text-muted-foreground" /> {s}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-2">
                  <div className="px-3 py-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Recent Searches</div>
                  {recentSearches.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => handleSearchExecute(s)}
                      className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-muted text-sm text-foreground flex items-center gap-3 transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-muted-foreground" /> {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="w-full md:w-64 relative group">
          <Compass className="w-5 h-5 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2 group-focus-within:text-primary transition-colors" />
          <input
            type="text"
            placeholder="City, State, or Remote"
            value={locationQuery}
            onChange={(e) => setLocationQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-surface-elevated border border-border text-foreground text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm placeholder:text-muted-foreground"
          />
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="w-full md:w-48 px-4 py-3.5 rounded-2xl bg-surface-elevated border border-border text-foreground text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-sm cursor-pointer hover:bg-muted transition-colors appearance-none"
        >
          <option value="match">Sort by Match Score</option>
          <option value="date">Sort by Latest</option>
          <option value="salary">Sort by Salary</option>
          <option value="company">Sort by Company</option>
        </select>
      </div>

      {/* Advanced Filters Drawer */}
      {showFilters && (
        <div className="p-6 rounded-3xl glass-surface border border-border space-y-6 animate-in slide-in-from-top-2 duration-300 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
          <div className="flex items-center justify-between border-b border-border/50 pb-4">
            <h4 className="text-sm font-bold text-foreground font-heading flex items-center gap-2">
              <Filter className="w-4 h-4 text-primary" />
              Advanced Job Filters
            </h4>
            <button onClick={clearAllFilters} className="text-xs text-muted-foreground hover:text-foreground font-bold underline transition-colors">
              Reset All Filters
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
            {/* Work Mode */}
            <div className="space-y-3">
              <label className="font-bold text-muted-foreground text-[10px] uppercase tracking-widest">Work Mode</label>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'All', value: undefined },
                  { label: 'Remote', value: 'REMOTE' },
                  { label: 'Hybrid', value: 'HYBRID' },
                  { label: 'Onsite', value: 'ONSITE' },
                ].map((mode) => (
                  <button
                    key={mode.label}
                    onClick={() => setWorkMode(mode.value)}
                    className={`px-4 py-2 rounded-xl border font-bold transition-all text-xs shadow-sm ${
                      workMode === mode.value
                        ? 'bg-primary text-primary-foreground border-primary/20 hover:bg-primary/90'
                        : 'bg-background border-border text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Employment Type */}
            <div className="space-y-3">
              <label className="font-bold text-muted-foreground text-[10px] uppercase tracking-widest">Employment Type</label>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'All', value: undefined },
                  { label: 'Full Time', value: 'FULL_TIME' },
                  { label: 'Contract', value: 'CONTRACT' },
                  { label: 'Internship', value: 'INTERNSHIP' },
                ].map((type) => (
                  <button
                    key={type.label}
                    onClick={() => setEmploymentType(type.value)}
                    className={`px-4 py-2 rounded-xl border font-bold transition-all text-xs shadow-sm ${
                      employmentType === type.value
                        ? 'bg-primary text-primary-foreground border-primary/20 hover:bg-primary/90'
                        : 'bg-background border-border text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Experience Level */}
            <div className="space-y-3">
              <label className="font-bold text-muted-foreground text-[10px] uppercase tracking-widest">Experience Level</label>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'All', value: undefined },
                  { label: 'Entry / Intern', value: 'ENTRY' },
                  { label: 'Mid Level', value: 'MID' },
                  { label: 'Senior', value: 'SENIOR' },
                ].map((exp) => (
                  <button
                    key={exp.label}
                    onClick={() => setExperienceLevel(exp.value)}
                    className={`px-4 py-2 rounded-xl border font-bold transition-all text-xs shadow-sm ${
                      experienceLevel === exp.value
                        ? 'bg-primary text-primary-foreground border-primary/20 hover:bg-primary/90'
                        : 'bg-background border-border text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`}
                  >
                    {exp.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Metrics Modal */}
      {showMetrics && metrics && (
        <div className="p-6 rounded-3xl glass-surface border border-emerald-500/30 space-y-4 animate-in fade-in duration-300 shadow-[0_0_30px_rgba(16,185,129,0.05)] relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent pointer-events-none" />
          <div className="flex items-center justify-between relative z-10">
            <h3 className="font-bold text-foreground text-sm flex items-center gap-2 font-heading">
              <Activity className="w-5 h-5 text-emerald-500" />
              Real-Time Discovery Observability
            </h3>
            <button onClick={() => setShowMetrics(false)} className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm relative z-10">
            <div className="p-4 rounded-2xl bg-background border border-border">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1">Avg Latency</span>
              <span className="text-xl font-mono font-bold text-emerald-500">{metrics.averageSearchLatencyMs} ms</span>
            </div>
            <div className="p-4 rounded-2xl bg-background border border-border">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1">Cache Hit Rate</span>
              <span className="text-xl font-mono font-bold text-primary">{metrics.cacheHitRatePercentage}%</span>
            </div>
            <div className="p-4 rounded-2xl bg-background border border-border">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1">Total Indexed</span>
              <span className="text-xl font-mono font-bold text-purple-500">{metrics.totalJobsIndexed}</span>
            </div>
            <div className="p-4 rounded-2xl bg-background border border-border">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1">Expired Purged</span>
              <span className="text-xl font-mono font-bold text-amber-500">{metrics.expiredJobsRemoved}</span>
            </div>
          </div>
        </div>
      )}

      {/* Jobs Grid */}
      {isLoading ? (
        <SkeletonGrid count={6} />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No live positions match query"
          description="Try broadening search keywords or resetting active filters."
          action={
            <button onClick={clearAllFilters} className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold shadow-md hover:shadow-primary/20 hover:scale-105 transition-all">
              Clear All Filters
            </button>
          }
        />
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} onRefresh={fetchJobs} />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalJobs > 12 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-border/50 text-sm font-medium text-muted-foreground">
              <span>Showing {jobs.length} of {totalJobs} jobs</span>
              <div className="flex items-center gap-3 bg-surface-elevated p-1.5 rounded-2xl border border-border shadow-sm">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="px-4 py-2 rounded-xl text-foreground disabled:text-muted-foreground disabled:opacity-50 hover:bg-muted transition-colors font-bold"
                >
                  Previous
                </button>
                <span className="px-3 py-1 font-mono font-bold text-foreground bg-background rounded-lg border border-border">
                  {page}
                </span>
                <button
                  disabled={page * 12 >= totalJobs}
                  onClick={() => setPage(page + 1)}
                  className="px-4 py-2 rounded-xl text-foreground disabled:text-muted-foreground disabled:opacity-50 hover:bg-muted transition-colors font-bold"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default JobsHomePage;
