import React, { useEffect, useState, useCallback } from 'react';
import { Search, Filter, Briefcase, MapPin, DollarSign, Wifi, X, RefreshCw, Activity, Check, Sparkles, SlidersHorizontal, ChevronRight, Compass } from 'lucide-react';
import { JobCard } from '../components/JobCard';
import { usePersonalizationContext } from '../../personalization/hooks/usePersonalizationContext';
import { SkeletonGrid } from '../../shared/SkeletonCard';
import { EmptyState } from '../../shared/EmptyState';
import axios from 'axios';

type SortOption = 'match' | 'date' | 'salary' | 'company';

export const JobsHomePage: React.FC = () => {
  const { context } = usePersonalizationContext();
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
        axios.get(`/api/jobs-v2/suggestions?q=${encodeURIComponent(searchQuery)}`)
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
      const token = localStorage.getItem('token');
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

      const res = await axios.get('/api/jobs-v2/feed', {
        headers: { Authorization: `Bearer ${token}` },
        params,
      });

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
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/jobs-v2/observability', {
        headers: { Authorization: `Bearer ${token}` },
      });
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
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 font-mono text-[10px] font-bold tracking-wider uppercase border border-blue-500/20 flex items-center gap-1">
              <Compass className="w-3 h-3 text-blue-400" />
              Real-Time AI Job Discovery
            </span>
            {context?.targetRole?.roleName && (
              <span className="text-xs text-slate-400">
                → Matched to <strong className="text-slate-200">{context.targetRole.roleName}</strong>
              </span>
            )}
          </div>
          <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight">Jobs Intelligence Platform</h1>
          <p className="text-xs text-slate-400 mt-1">
            {isLoading ? 'Executing semantic search across live job providers...' : `Showing ${totalJobs} verified active positions`}
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={fetchObservability}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-medium text-slate-300 hover:text-white flex items-center gap-1.5 transition-all"
            title="View Observability Metrics"
          >
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>Metrics</span>
          </button>
          <button
            onClick={() => fetchJobs()}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 transition-all"
            title="Refresh Listings"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-blue-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Search Bar & Quick Tags */}
      <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Query Input with Autocomplete */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search ANY technology role (e.g., MERN, Rust, AI Engineer, Cyber Security, Prompt Engineer)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-8 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500/60 transition-all"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 top-3 text-slate-500 hover:text-slate-300">
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Suggestions Dropdown */}
            {suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-slate-900 border border-slate-800 rounded-xl shadow-xl z-20 overflow-hidden">
                {suggestions.map((item) => (
                  <button
                    key={item}
                    onClick={() => handleSearchExecute(item)}
                    className="w-full px-4 py-2 text-left text-xs text-slate-300 hover:bg-slate-800 hover:text-blue-400 flex items-center justify-between transition-colors"
                  >
                    <span>{item}</span>
                    <ChevronRight className="w-3 h-3 text-slate-600" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Location Input */}
          <div className="relative md:w-56">
            <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="City, region or Remote..."
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              className="w-full pl-10 pr-8 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500/60 transition-all"
            />
          </div>

          {/* Sort Selector */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-blue-500/60"
          >
            <option value="match">Sort: PPE Match Score</option>
            <option value="date">Sort: Most Recent</option>
            <option value="salary">Sort: Salary (High to Low)</option>
            <option value="company">Sort: Company Name</option>
          </select>

          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
              showFilters ? 'bg-blue-600/20 border-blue-500/50 text-blue-400' : 'bg-slate-950 border-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
          </button>
        </div>

        {/* Semantic Query Expansion Badge Bar */}
        {expandedTerms.length > 1 && (
          <div className="flex items-center gap-2 text-xs pt-1 flex-wrap">
            <span className="text-[11px] font-mono text-purple-400 font-bold flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-purple-400" />
              AI Semantic Expansion:
            </span>
            {expandedTerms.map((term) => (
              <span key={term} className="px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-300 text-[10px] font-mono border border-purple-500/20">
                {term}
              </span>
            ))}
          </div>
        )}

        {/* Recent Search Chips */}
        {recentSearches.length > 0 && (
          <div className="flex items-center gap-2 pt-1 flex-wrap text-xs text-slate-400">
            <span className="text-[11px] font-mono text-slate-500 uppercase tracking-wider">Recent Searches:</span>
            {recentSearches.map((term) => (
              <button
                key={term}
                onClick={() => handleSearchExecute(term)}
                className="px-2.5 py-1 rounded-lg bg-slate-800/50 hover:bg-slate-800 text-slate-300 text-[11px] font-medium border border-slate-700/40 transition-all"
              >
                {term}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Expanded Filter Panel */}
      {showFilters && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-blue-400" />
              Advanced Job Filters
            </h4>
            <button onClick={clearAllFilters} className="text-xs text-blue-400 hover:underline font-medium">
              Reset All Filters
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {/* Work Mode */}
            <div className="space-y-1.5">
              <label className="font-semibold text-slate-300">Work Mode</label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'All', value: undefined },
                  { label: 'Remote', value: 'REMOTE' },
                  { label: 'Hybrid', value: 'HYBRID' },
                  { label: 'Onsite', value: 'ONSITE' },
                ].map((mode) => (
                  <button
                    key={mode.label}
                    onClick={() => setWorkMode(mode.value)}
                    className={`px-3 py-1.5 rounded-xl border font-medium transition-all ${
                      workMode === mode.value
                        ? 'bg-blue-600/20 border-blue-500/50 text-blue-400'
                        : 'border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Employment Type */}
            <div className="space-y-1.5">
              <label className="font-semibold text-slate-300">Employment Type</label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'All', value: undefined },
                  { label: 'Full Time', value: 'FULL_TIME' },
                  { label: 'Contract', value: 'CONTRACT' },
                  { label: 'Internship', value: 'INTERNSHIP' },
                ].map((type) => (
                  <button
                    key={type.label}
                    onClick={() => setEmploymentType(type.value)}
                    className={`px-3 py-1.5 rounded-xl border font-medium transition-all ${
                      employmentType === type.value
                        ? 'bg-blue-600/20 border-blue-500/50 text-blue-400'
                        : 'border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Experience Level */}
            <div className="space-y-1.5">
              <label className="font-semibold text-slate-300">Experience Level</label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'All', value: undefined },
                  { label: 'Entry / Intern', value: 'ENTRY' },
                  { label: 'Mid Level', value: 'MID' },
                  { label: 'Senior', value: 'SENIOR' },
                ].map((exp) => (
                  <button
                    key={exp.label}
                    onClick={() => setExperienceLevel(exp.value)}
                    className={`px-3 py-1.5 rounded-xl border font-medium transition-all ${
                      experienceLevel === exp.value
                        ? 'bg-blue-600/20 border-blue-500/50 text-blue-400'
                        : 'border-slate-800 text-slate-400 hover:text-slate-200'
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
        <div className="p-5 rounded-2xl bg-slate-900 border border-emerald-500/30 space-y-3 animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              Real-Time Discovery Observability Metrics
            </h3>
            <button onClick={() => setShowMetrics(false)} className="text-slate-500 hover:text-slate-300">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-slate-400 block">Avg Latency</span>
              <span className="text-lg font-mono font-bold text-emerald-400">{metrics.averageSearchLatencyMs} ms</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-slate-400 block">Cache Hit Rate</span>
              <span className="text-lg font-mono font-bold text-blue-400">{metrics.cacheHitRatePercentage}%</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-slate-400 block">Total Jobs Indexed</span>
              <span className="text-lg font-mono font-bold text-purple-400">{metrics.totalJobsIndexed}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-slate-400 block">Expired Jobs Purged</span>
              <span className="text-lg font-mono font-bold text-amber-400">{metrics.expiredJobsRemoved}</span>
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
            <button onClick={clearAllFilters} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-500 transition-all">
              Clear All Filters
            </button>
          }
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} onRefresh={fetchJobs} />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalJobs > 12 && (
            <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs text-slate-400">
              <span>Showing {jobs.length} of {totalJobs} jobs</span>
              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 disabled:opacity-40 hover:bg-slate-800"
                >
                  Previous
                </button>
                <span className="px-3 py-1.5 font-mono text-slate-200">Page {page}</span>
                <button
                  disabled={page * 12 >= totalJobs}
                  onClick={() => setPage(page + 1)}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 disabled:opacity-40 hover:bg-slate-800"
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
