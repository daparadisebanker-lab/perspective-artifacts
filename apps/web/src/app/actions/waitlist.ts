"use server";

import { parseWaitlist, type WaitlistState } from "@/lib/waitlist";

/**
 * Join the founding waitlist.
 *
 * Not yet connected: there is no store until the Supabase project exists
 * (docs/BACKLOG.md item 7). Valid entries are refused honestly rather than
 * acknowledged and dropped. Storing them also needs the privacy notice and
 * consent wording, and telemetry for the waitlist funnel (item 9).
 */
export async function joinWaitlist(
  _previous: WaitlistState,
  form: FormData,
): Promise<WaitlistState> {
  const parsed = parseWaitlist(form);
  if (!parsed.ok) return { status: "invalid", errors: parsed.errors, values: parsed.values };
  return { status: "closed" };
}
