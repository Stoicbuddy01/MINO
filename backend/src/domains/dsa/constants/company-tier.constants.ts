export const TIER_1_COMPANIES = new Set([
  'google',
  'amazon',
  'microsoft',
  'netflix',
  'meta',
  'apple',
  'uber',
  'airbnb',
  'stripe',
  'facebook' // Alias for Meta
]);

export const TIER_2_COMPANIES = new Set([
  'adobe',
  'paytm',
  'razorpay',
  'swiggy',
  'zomato',
  'flipkart',
  'ola',
  'phonepe'
]);

export const SERVICE_COMPANIES = new Set([
  'tcs',
  'tata consultancy services',
  'infosys',
  'wipro',
  'cognizant',
  'accenture',
  'capgemini',
  'tech mahindra',
  'hcl',
  'hcltech'
]);

export const STARTUP_KEYWORDS = [
  'startup',
  'early-stage',
  'early stage',
  'equity',
  'series a',
  'series b',
  'series c',
  'seed round',
  'seed-stage',
  'seed stage',
  'funded',
  'y combinator',
  'yc',
  'fast-paced',
  'high-growth'
];

/**
 * Clean and normalize company name for matching
 */
export function normalizeCompanyName(companyName: string): string {
  if (!companyName) return '';
  return companyName
    .toLowerCase()
    .replace(/\b(inc|corp|corporation|ltd|limited|technologies|solutions|labs|systems)\b/g, '')
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Resolves the preparation track using deterministic company mappings.
 */
export function resolvePreparationTrack(
  companyName: string,
  jdText: string
): 'TIER_1' | 'TIER_2' | 'SERVICE' | 'STARTUP' | 'GENERAL' {
  const normalized = normalizeCompanyName(companyName);

  if (TIER_1_COMPANIES.has(normalized)) {
    return 'TIER_1';
  }
  if (TIER_2_COMPANIES.has(normalized)) {
    return 'TIER_2';
  }
  if (SERVICE_COMPANIES.has(normalized)) {
    return 'SERVICE';
  }

  // Also check if any known company is a substring (e.g. "Google LLC" or "Amazon India")
  for (const c of TIER_1_COMPANIES) {
    if (normalized.includes(c)) return 'TIER_1';
  }
  for (const c of TIER_2_COMPANIES) {
    if (normalized.includes(c)) return 'TIER_2';
  }
  for (const c of SERVICE_COMPANIES) {
    if (normalized.includes(c)) return 'SERVICE';
  }

  // Check JD text for startup indicators
  const jdLower = (jdText || '').toLowerCase();
  for (const word of STARTUP_KEYWORDS) {
    if (jdLower.includes(word)) {
      return 'STARTUP';
    }
  }

  return 'GENERAL';
}
