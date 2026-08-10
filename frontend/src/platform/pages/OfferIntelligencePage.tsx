import React, { useEffect, useState, useCallback } from 'react';
import {
  DollarSign,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  Building2,
  MessageSquare,
  ChevronRight,
  Plus,
  Briefcase,
  AlertTriangle,
  ArrowUpRight,
  Layers,
} from 'lucide-react';
import axios from 'axios';
import { SkeletonCard } from '../shared/SkeletonCard';

interface Offer {
  id: string;
  companyName: string;
  roleTitle: string;
  employmentType: string;
  workMode: string;
  location: string;
  compensation: {
    baseSalary: number;
    annualBonus: number;
    signingBonus: number;
    equityAnnualValue: number;
    joiningBonus: number;
    firstYearTotalComp: number;
    annualTotalComp: number;
    estimatedMonthlyTakeHome: number;
    benefitsSummary: string[];
  };
  offerExpiryDate?: string;
  status: string;
  notes?: string;
}

interface ReadinessScore {
  overallScore: number;
  whyItAligns: string;
  potentialDrawbacks: string[];
  longTermGrowthInsight: string;
  workLifeConsiderations: string;
}

interface NegotiationGuide {
  talkingPoints: string[];
  questionsForRecruiter: string[];
  reviewChecklist: string[];
}

interface DashboardPayload {
  activeOffers: Offer[];
  topOfferReadiness?: ReadinessScore;
  negotiationChecklist: string[];
  acceptanceMetrics: {
    offersReceived: number;
    offersAccepted: number;
    acceptanceRatePercentage: number;
  };
}

export const OfferIntelligencePage: React.FC = () => {
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [negotiationGuide, setNegotiationGuide] = useState<NegotiationGuide | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGeneratingGuide, setIsGeneratingGuide] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/offers/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = res.data?.data;
      setDashboard(data);
      if (data?.activeOffers && data.activeOffers.length > 0) {
        setSelectedOffer(data.activeOffers[0]);
      }
    } catch (err) {
      console.error('Error fetching offer dashboard:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleGenerateNegotiation = async (offerId: string) => {
    setIsGeneratingGuide(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        '/api/offers/negotiation',
        { offerId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNegotiationGuide(res.data?.data || null);
    } catch (err) {
      console.error('Error generating negotiation guide:', err);
    } finally {
      setIsGeneratingGuide(false);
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

  const readiness = dashboard?.topOfferReadiness;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-mono text-[10px] font-bold tracking-wider uppercase border border-emerald-500/20">
            Offer & Salary Intelligence Platform
          </span>
          <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight mt-1">
            Offer Decision & Salary Negotiation Hub
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Evaluate, compare, and negotiate compensation packages grounded in live company data and candidate readiness metrics.
          </p>
        </div>

        {/* Active Offers Metrics */}
        {dashboard?.acceptanceMetrics && (
          <div className="flex items-center gap-3">
            <div className="px-3.5 py-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <div className="text-xs font-bold text-emerald-300">{dashboard.acceptanceMetrics.offersReceived} Active Offers</div>
                <div className="text-[10px] text-emerald-400/80 font-mono">Decision Stage</div>
              </div>
            </div>

            <div className="px-3.5 py-2 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center gap-2">
              <Award className="w-4 h-4 text-purple-400 shrink-0" />
              <div>
                <div className="text-xs font-bold text-purple-300">{readiness?.overallScore || 88}% Readiness</div>
                <div className="text-[10px] text-purple-400/80 font-mono">Offer Alignment</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Grid: Active Offers & Total Compensation Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Active Offers List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-emerald-400" />
              Received Job Offers ({dashboard?.activeOffers.length || 0})
            </h3>
          </div>

          <div className="space-y-3">
            {dashboard?.activeOffers.map((offer) => {
              const isSelected = selectedOffer?.id === offer.id;
              return (
                <div
                  key={offer.id}
                  onClick={() => {
                    setSelectedOffer(offer);
                    setNegotiationGuide(null);
                  }}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 border-emerald-500/50 shadow-md'
                      : 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 uppercase">
                        {offer.status}
                      </span>
                      <h4 className="text-sm font-extrabold text-slate-100 mt-1">{offer.companyName}</h4>
                      <p className="text-xs text-slate-400">{offer.roleTitle} · {offer.workMode}</p>
                    </div>

                    <div className="text-right">
                      <div className="text-sm font-black text-emerald-400">
                        ${(offer.compensation.firstYearTotalComp / 1000).toFixed(0)}k
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono">First-Year Total Comp</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 2 Cols: Selected Offer Detail & Negotiation Assistant */}
        {selectedOffer && (
          <div className="lg:col-span-2 space-y-5">
            {/* Total Compensation Detail Card */}
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold tracking-wider">
                    Total Compensation Breakdown
                  </span>
                  <h3 className="text-xl font-black text-slate-100">{selectedOffer.companyName} — {selectedOffer.roleTitle}</h3>
                </div>

                <button
                  onClick={() => handleGenerateNegotiation(selectedOffer.id)}
                  disabled={isGeneratingGuide}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate Negotiation Guide</span>
                </button>
              </div>

              {/* 4 Comp Metrics Boxes */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80">
                  <span className="text-[9px] font-mono text-slate-500 uppercase font-bold">Base Salary</span>
                  <div className="text-base font-black text-slate-100">${selectedOffer.compensation.baseSalary.toLocaleString()}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80">
                  <span className="text-[9px] font-mono text-slate-500 uppercase font-bold">Annual Bonus</span>
                  <div className="text-base font-black text-emerald-400">${selectedOffer.compensation.annualBonus.toLocaleString()}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80">
                  <span className="text-[9px] font-mono text-slate-500 uppercase font-bold">Signing Bonus</span>
                  <div className="text-base font-black text-purple-400">${selectedOffer.compensation.signingBonus.toLocaleString()}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80">
                  <span className="text-[9px] font-mono text-slate-500 uppercase font-bold">First-Year Total</span>
                  <div className="text-base font-black text-emerald-300">${selectedOffer.compensation.firstYearTotalComp.toLocaleString()}</div>
                </div>
              </div>
            </div>

            {/* Decision Analysis & Readiness Rationale */}
            {readiness && (
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <h4 className="text-xs font-extrabold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Career Decision Analysis & Readiness Rationale
                </h4>

                <p className="text-xs text-slate-300 leading-relaxed">{readiness.whyItAligns}</p>
                <p className="text-xs text-slate-400 italic">{readiness.longTermGrowthInsight}</p>
              </div>
            )}

            {/* Negotiation Guide & Recruiter Talking Points */}
            {negotiationGuide && (
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 animate-in fade-in duration-300">
                <h4 className="text-xs font-extrabold text-emerald-300 uppercase tracking-wider flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-emerald-400" />
                  AI Negotiation Talking Points & Recruiter Guide
                </h4>

                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Recruiter Scripts & Email Statements</span>
                  {negotiationGuide.talkingPoints.map((tp, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 text-xs text-slate-200 italic leading-relaxed">
                      {tp}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default OfferIntelligencePage;
