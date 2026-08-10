import type { TotalCompensation } from '../types/offer.types';

// ═══════════════════════════════════════════════════════════════
// Total Compensation Engine — Calculates Total Comp Breakdown
// ═══════════════════════════════════════════════════════════════

export class TotalCompEngine {
  /**
   * Calculate First Year Total Comp, Annual Total Comp, and Estimated Monthly Take-Home
   */
  public calculateTotalComp(inputs: {
    baseSalary: number;
    annualBonus?: number;
    signingBonus?: number;
    equityAnnualValue?: number;
    joiningBonus?: number;
    benefitsSummary?: string[];
  }): TotalCompensation {
    const base = inputs.baseSalary || 0;
    const bonus = inputs.annualBonus || 0;
    const signing = inputs.signingBonus || 0;
    const equity = inputs.equityAnnualValue || 0;
    const joining = inputs.joiningBonus || 0;

    const firstYearTotalComp = base + bonus + signing + equity + joining;
    const annualTotalComp = base + bonus + equity;

    // Approximate monthly take-home after ~28% estimated tax/deductions
    const estimatedMonthlyTakeHome = Math.round((annualTotalComp * 0.72) / 12);

    const defaultBenefits = [
      'Comprehensive Health, Dental & Vision Insurance',
      '401(k) Matching up to 5%',
      'Flexible PTO & Wellness Stipend ($1,500/year)',
      'Learning & Education Allowance ($2,000/year)',
    ];

    return {
      baseSalary: base,
      annualBonus: bonus,
      signingBonus: signing,
      equityAnnualValue: equity,
      joiningBonus: joining,
      firstYearTotalComp,
      annualTotalComp,
      estimatedMonthlyTakeHome,
      benefitsSummary: inputs.benefitsSummary || defaultBenefits,
    };
  }
}

export const totalCompEngine = new TotalCompEngine();
