import { LENS_OPTIONS, PRACTICE_OPTIONS } from "@/components/landing/content";

type Practice = (typeof PRACTICE_OPTIONS)[number]["value"];
type Lens = (typeof LENS_OPTIONS)[number]["value"];

export interface WaitlistEntry {
  name: string;
  email: string;
  city: string;
  /** "How many serious practices do you run?" Validation data: does the segment exist. */
  practices: Practice;
  /** Lens preference (PRODUCT-CONCEPT-TUNING §12). */
  lens: Lens;
  consent: true;
}

export type WaitlistField = keyof WaitlistEntry;
export type WaitlistErrors = Partial<Record<WaitlistField, string>>;
export type WaitlistValues = Partial<Record<WaitlistField, string>>;

export type WaitlistState =
  | { status: "idle" }
  | { status: "invalid"; errors: WaitlistErrors; values: WaitlistValues }
  | { status: "closed" };

const MAX_TEXT = 120;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(form: FormData, field: string): string {
  const value = form.get(field);
  return typeof value === "string" ? value.trim() : "";
}

function oneOf<T extends string>(value: string, options: readonly { value: T }[]): T | null {
  return options.find((option) => option.value === value)?.value ?? null;
}

export function parseWaitlist(
  form: FormData,
):
  | { ok: true; entry: WaitlistEntry }
  | { ok: false; errors: WaitlistErrors; values: WaitlistValues } {
  const values: WaitlistValues = {
    name: text(form, "name"),
    email: text(form, "email"),
    city: text(form, "city"),
    practices: text(form, "practices"),
    lens: text(form, "lens"),
    consent: form.get("consent") === "on" ? "on" : "",
  };
  const errors: WaitlistErrors = {};

  if (!values.name) errors.name = "Your name, please.";
  else if (values.name.length > MAX_TEXT) errors.name = "A shorter name, please.";

  if (!values.email) errors.email = "Your email, please.";
  else if (!EMAIL.test(values.email) || values.email.length > 254)
    errors.email = "That email does not look complete.";

  if (!values.city) errors.city = "Your city, please.";
  else if (values.city.length > MAX_TEXT) errors.city = "A shorter city name, please.";

  const practices = oneOf(values.practices ?? "", PRACTICE_OPTIONS);
  if (!practices) errors.practices = "Choose one.";

  const lens = oneOf(values.lens ?? "", LENS_OPTIONS);
  if (!lens) errors.lens = "Choose one.";

  if (values.consent !== "on") errors.consent = "We need your agreement to write to you.";

  if (Object.keys(errors).length > 0 || !practices || !lens) {
    return { ok: false, errors, values };
  }
  return {
    ok: true,
    entry: {
      name: values.name as string,
      email: (values.email as string).toLowerCase(),
      city: values.city as string,
      practices,
      lens,
      consent: true,
    },
  };
}
