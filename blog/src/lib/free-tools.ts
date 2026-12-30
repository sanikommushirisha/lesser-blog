// Which free tool each article links to (see components/ToolCta.tsx).

export type Tool = { id: string; href: string; name: string; pitch: string; cta: string }

const PASSPORT_FORMS: Tool = {
  id: 'passport-forms',
  href: '/tools/indian-passport-forms',
  name: 'Free passport form helper',
  pitch: 'See what to enter in each field of the Passport Seva online form, section by section.',
  cta: 'Open the passport form helper',
}
const K401: Tool = {
  id: '401k-calculator',
  href: '/tools/401k-calculator',
  name: 'Free 401(k) calculator',
  pitch: 'Compare Roth and traditional, see the tax you save this year, and check cash-out versus keep if you move back to India.',
  cta: 'Try the 401(k) calculator',
}
const RSU: Tool = {
  id: 'rsu-calculator',
  href: '/tools/rsu-calculator',
  name: 'Free RSU tax calculator',
  pitch: 'See the tax when your RSUs vest, whether the 22% withholding covers it, and your gain or loss when you sell.',
  cta: 'Try the RSU calculator',
}
const ESTIMATOR: Tool = {
  id: 'tax-estimator',
  href: '/tools/tax-estimator',
  name: 'Free 2026 tax estimator',
  pitch: 'Estimate your federal and state tax and whether you will get a refund or owe. No sign-up.',
  cta: 'Estimate your 2026 tax',
}

// Order matters: the first match wins. null means "no tool fits this post".
const RULES: [RegExp, Tool | null][] = [
  [/passport|oci|vfs|annexure|tatkaal|police-verification/, PASSPORT_FORMS],
  [/form-5472|corp|llc|2553|7004|8825|3115|1065|1120|partnership/, null],
  [/401k|401-k|roth/, K401],
  [/rsu|espp|iso-|nso|qsbs|83b/, RSU],
  [/dtaa|treaty|6166|10f|nro|itr|india-rental|rnor|depreciating-rental-property-india/, null],
  // India-side rules (TDS, PAN, KYC, Indian advance tax) and immigration
  // paperwork: a US tax estimator doesn't help with these.
  [/tds|15ca|15cb|pan-inoperative|sebi|kyc|demat|section-195|advance-tax-nri|173b|change-indian-mutual-funds|uscis/, null],
]

export function toolFor(slug: string, category?: string): Tool | null {
  const key = `${slug} ${category ?? ''}`.toLowerCase()
  const hit = RULES.find(([re]) => re.test(key))
  return hit ? hit[1] : ESTIMATOR
}
