import type { IndexedJob, SearchQuery, SearchResult } from '../types/indexed-job.types';
import { semanticQueryEngine } from '../engines/semantic-query.engine';
import { logger } from '@shared/logger';

// ═══════════════════════════════════════════════════════════════
// Search Index — In-Memory Full-Text Search with Filtering
// Target: < 10ms for any query across 10,000+ jobs
// ═══════════════════════════════════════════════════════════════

interface TokenEntry {
  jobId: string;
  weight: number; // higher = more relevant field
}

export class SearchIndex {
  /** Inverted index: token → list of matching job entries */
  private invertedIndex: Map<string, TokenEntry[]> = new Map();
  /** All indexed jobs for direct access */
  private jobs: Map<string, IndexedJob> = new Map();
  /** Autocomplete terms */
  private autocompleteTrie: Set<string> = new Set();
  /** Last rebuild timestamp */
  private lastRebuiltAt = '';

  // ─── Index Building ────────────────────────────────────────

  /**
   * Rebuild the entire search index from a job list.
   * Called after each background discovery cycle.
   */
  public rebuild(allJobs: IndexedJob[]): void {
    const start = Date.now();
    this.invertedIndex.clear();
    this.jobs.clear();
    this.autocompleteTrie.clear();

    for (const job of allJobs) {
      if (job.jobStatus !== 'ACTIVE') continue;
      this.jobs.set(job.id, job);
      this.indexJob(job);
    }

    this.lastRebuiltAt = new Date().toISOString();
    logger.info(`[SearchIndex] Rebuilt index: ${this.jobs.size} active jobs indexed in ${Date.now() - start}ms`);
  }

  private indexJob(job: IndexedJob): void {
    // Title tokens (highest weight)
    this.tokenize(job.roleTitle, 10).forEach(t => this.addToIndex(t, job.id, 10));
    // Company tokens (high weight)
    this.tokenize(job.companyName, 8).forEach(t => this.addToIndex(t, job.id, 8));
    // Skills (high weight)
    for (const skill of job.requiredSkills) {
      this.tokenize(skill, 7).forEach(t => this.addToIndex(t, job.id, 7));
    }
    for (const skill of (job.preferredSkills || [])) {
      this.tokenize(skill, 5).forEach(t => this.addToIndex(t, job.id, 5));
    }
    // Tech stack
    for (const tech of (job.extractedTechStack || job.techStack || [])) {
      this.tokenize(tech, 6).forEach(t => this.addToIndex(t, job.id, 6));
    }
    // Location (medium weight)
    this.tokenize(job.location, 4).forEach(t => this.addToIndex(t, job.id, 4));
    // Description tokens (low weight, first 200 chars only for speed)
    this.tokenize(job.description.slice(0, 200), 1).forEach(t => this.addToIndex(t, job.id, 1));
    // Canonical role
    if (job.canonicalRole) {
      this.tokenize(job.canonicalRole, 9).forEach(t => this.addToIndex(t, job.id, 9));
    }

    // Autocomplete: add title, company, skills
    this.autocompleteTrie.add(job.roleTitle.toLowerCase());
    this.autocompleteTrie.add(job.companyName.toLowerCase());
    job.requiredSkills.forEach(s => this.autocompleteTrie.add(s.toLowerCase()));
  }

  private tokenize(text: string, _weight: number): string[] {
    if (!text) return [];
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s\+\#\.]/g, ' ')
      .split(/\s+/)
      .filter(t => t.length >= 2);
  }

  private addToIndex(token: string, jobId: string, weight: number): void {
    if (!this.invertedIndex.has(token)) {
      this.invertedIndex.set(token, []);
    }
    const entries = this.invertedIndex.get(token)!;
    // Avoid duplicate entries for same job
    if (!entries.some(e => e.jobId === jobId)) {
      entries.push({ jobId, weight });
    }
  }

  // ─── Search ────────────────────────────────────────────────

  /**
   * Execute a search query against the index.
   * Returns results in < 10ms.
   */
  public search(query: SearchQuery): SearchResult {
    const start = Date.now();

    let candidates: IndexedJob[];
    let expandedTerms: string[] = [];

    if (query.query && query.query.trim().length > 0) {
      // Expand query using semantic engine
      const expanded = semanticQueryEngine.expandQuery(query.query);
      expandedTerms = expanded.expandedSearchTerms;

      // Score jobs by token match
      const scoreMap = new Map<string, number>();
      const queryTokens = this.tokenize(query.query, 0);
      const allSearchTokens = new Set(queryTokens);

      // Add expanded term tokens
      for (const term of expandedTerms) {
        this.tokenize(term, 0).forEach(t => allSearchTokens.add(t));
      }

      for (const token of allSearchTokens) {
        const entries = this.invertedIndex.get(token) || [];
        for (const entry of entries) {
          const currentScore = scoreMap.get(entry.jobId) || 0;
          // Boost direct query matches higher than expanded matches
          const isDirectMatch = queryTokens.includes(token);
          scoreMap.set(entry.jobId, currentScore + entry.weight * (isDirectMatch ? 2 : 1));
        }
      }

      // Sort by relevance score
      const scored = Array.from(scoreMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 200); // cap at 200 candidates

      candidates = scored
        .map(([jobId]) => this.jobs.get(jobId))
        .filter((j): j is IndexedJob => j !== undefined && j.jobStatus === 'ACTIVE');
    } else {
      // No query — return all active jobs sorted by recency
      candidates = Array.from(this.jobs.values())
        .filter(j => j.jobStatus === 'ACTIVE')
        .sort((a, b) => new Date(b.postedAt || b.indexedAt).getTime() - new Date(a.postedAt || a.indexedAt).getTime())
        .slice(0, 200);
    }

    // Apply filters
    candidates = this.applyFilters(candidates, query);

    // Apply sorting
    candidates = this.applySorting(candidates, query.sortBy || 'match');

    // Pagination
    const page = query.page || 1;
    const limit = query.limit || 12;
    const total = candidates.length;
    const startIdx = (page - 1) * limit;
    const paginatedJobs = candidates.slice(startIdx, startIdx + limit);

    const searchLatencyMs = Date.now() - start;

    return {
      jobs: paginatedJobs,
      total,
      page,
      limit,
      searchLatencyMs,
      expandedTerms: expandedTerms.length > 0 ? expandedTerms : undefined,
    };
  }

  private applyFilters(jobs: IndexedJob[], query: SearchQuery): IndexedJob[] {
    let filtered = jobs;

    // Location filter (fuzzy)
    if (query.location && query.location.trim().length > 0) {
      const locQ = query.location.trim().toLowerCase();
      filtered = filtered.filter(j => {
        const jLoc = (j.location || '').toLowerCase();
        if (locQ === 'remote') return j.isRemote || jLoc.includes('remote');
        return jLoc.includes(locQ) || locQ.split(',')[0].trim() === jLoc.split(',')[0].trim();
      });
    }

    // Work mode
    if (query.workMode) {
      filtered = filtered.filter(j => j.workMode === query.workMode);
    }
    if (query.isRemote !== undefined) {
      filtered = filtered.filter(j => j.isRemote === query.isRemote);
    }

    // Employment type
    if (query.employmentType) {
      filtered = filtered.filter(j => j.employmentType?.toLowerCase() === query.employmentType?.toLowerCase());
    }

    // Experience level
    if (query.experienceLevel) {
      filtered = filtered.filter(j => j.experienceLevel?.toLowerCase() === query.experienceLevel?.toLowerCase());
    }

    // Date posted
    if (query.datePosted) {
      const now = Date.now();
      const cutoffs: Record<string, number> = {
        TODAY: 24 * 60 * 60 * 1000,
        LAST_3_DAYS: 3 * 24 * 60 * 60 * 1000,
        LAST_7_DAYS: 7 * 24 * 60 * 60 * 1000,
        LAST_30_DAYS: 30 * 24 * 60 * 60 * 1000,
      };
      const maxAge = cutoffs[query.datePosted] || cutoffs.LAST_30_DAYS;
      filtered = filtered.filter(j => {
        const posted = new Date(j.postedAt || j.indexedAt).getTime();
        return now - posted <= maxAge;
      });
    }

    // Company filter
    if (query.company) {
      const compQ = query.company.toLowerCase();
      filtered = filtered.filter(j => j.companyName.toLowerCase().includes(compQ));
    }

    // Skills filter
    if (query.skills && query.skills.length > 0) {
      filtered = filtered.filter(j =>
        query.skills!.some(sk =>
          j.requiredSkills.some(js => js.toLowerCase().includes(sk.toLowerCase()))
        )
      );
    }

    return filtered;
  }

  private applySorting(jobs: IndexedJob[], sortBy: string): IndexedJob[] {
    const sorted = [...jobs];
    switch (sortBy) {
      case 'date':
        sorted.sort((a, b) => new Date(b.postedAt || b.indexedAt).getTime() - new Date(a.postedAt || a.indexedAt).getTime());
        break;
      case 'salary': {
        const getSal = (s?: string) => parseInt((s || '').replace(/[^0-9]/g, '')) || 0;
        sorted.sort((a, b) => getSal(b.salaryRange) - getSal(a.salaryRange));
        break;
      }
      case 'company':
        sorted.sort((a, b) => a.companyName.localeCompare(b.companyName));
        break;
      case 'match':
      default:
        // Already scored by relevance during search
        break;
    }
    return sorted;
  }

  // ─── Autocomplete ──────────────────────────────────────────

  public autocomplete(prefix: string, limit = 8): string[] {
    if (!prefix || prefix.length < 2) return [];
    const p = prefix.toLowerCase();
    const results: string[] = [];
    for (const term of this.autocompleteTrie) {
      if (term.includes(p)) results.push(term);
      if (results.length >= limit) break;
    }
    return results;
  }

  // ─── Stats ─────────────────────────────────────────────────

  public getStats() {
    return {
      totalIndexed: this.jobs.size,
      uniqueTokens: this.invertedIndex.size,
      autocompleteTerms: this.autocompleteTrie.size,
      lastRebuiltAt: this.lastRebuiltAt,
    };
  }

  /** Direct access to a job by ID (for details page) */
  public getById(jobId: string): IndexedJob | undefined {
    return this.jobs.get(jobId);
  }
}

export const searchIndex = new SearchIndex();
