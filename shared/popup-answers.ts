// What a website pop-up already asked, written as the answers the Lesser app's
// onboarding asks later, so a visitor is not asked the same thing twice.
//
// The values are the app's own ids (lib/onboarding/constants.ts in the portal):
// country codes, "what do you need help with" slugs and "tell us about yourself"
// slugs. The portal accepts only ids it knows and ignores the rest, so a wrong
// id here is dropped, not saved. A change here needs the same change in the
// portal's lib/auth/signup-prefill.ts tests.

export interface SignupAnswers {
  /** Country codes for "Where do you pay taxes?", e.g. "US", "IN". */
  taxCountries?: string[];
  /** "What do you need help with?" slugs, e.g. "tax_filing". */
  needHelp?: string[];
  /** "Tell us about yourself" slugs, e.g. "business_owner". */
  profileDetails?: string[];
}
