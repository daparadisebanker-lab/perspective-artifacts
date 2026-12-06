import { PERSONAS } from "@/components/brand/personas";

/**
 * Landing-page content that is data rather than prose.
 *
 * The page carries one persona tint, and only where a mind is present: the
 * lit floor of the building and the lens on the shell tag (Kit 06 rules).
 */
export const PAGE_PERSONA = { ...PERSONAS.writer, tintName: "Amber tint" } as const;

/** The building motif, top floor first. */
export const FLOORS = [
  { numeral: "VI", name: "The Salon" },
  { numeral: "V", name: "The botanist" },
  { numeral: "IV", name: "The kitchen" },
  { numeral: "III", name: "The writer" },
  { numeral: "II", name: "The businessman" },
  { numeral: "I", name: "The artist" },
] as const;

/**
 * Presence tiers (VENTURE-DOSSIER §5.1). Prices are the EUR working prices
 * used in validation; FINANCIAL-MODEL v2 confirms them with French VAT.
 * Pricing is the founder's decision (CLAUDE.md §11): do not change these here.
 */
export const TIERS = [
  { name: "Solo", rhythm: "A few sessions a week", minds: "One mind", price: "€12.99" },
  { name: "Atelier", rhythm: "Daily practice", minds: "Up to three minds", price: "€19.99" },
  { name: "The Salon", rhythm: "Live-in depth", minds: "Up to six minds", price: "€34.99" },
] as const;

export const LENS_OPTIONS = [
  { value: "tint", label: "The persona tint" },
  { value: "clear", label: "Clear" },
  { value: "prescription", label: "Prescription" },
  { value: "sun", label: "Sun" },
] as const;

export const PRACTICE_OPTIONS = [
  { value: "1", label: "One" },
  { value: "2", label: "Two" },
  { value: "3", label: "Three" },
  { value: "4+", label: "Four or more" },
] as const;
