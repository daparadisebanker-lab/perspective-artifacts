import type { PersonaKey } from "@/components/brand/personas";

/**
 * Mock practice ledger for the persona rooms (PRODUCT-CONCEPT-TUNING §8.1):
 * structured entries, never raw transcripts. Each room holds only its own
 * mind's memory; nothing here crosses floors.
 */
export type LedgerKind = "Crit" | "Attempt" | "Open question" | "Still";

export interface LedgerEntry {
  date: string;
  kind: LedgerKind;
  text: string;
}

export interface MockRoom {
  /** Gestated overnight with the question: a provocation, never finished work. */
  provocation: string | null;
  /** When the current stage was reached, as a mono date. */
  stageSince: string;
  /** Themes that run through the ledger, with when each began. */
  threads: readonly { name: string; since: string }[];
  ledger: readonly LedgerEntry[];
}

export const MOCK_ROOMS: Record<
  Extract<PersonaKey, "writer" | "artist" | "businessman">,
  MockRoom
> = {
  writer: {
    provocation:
      "Read the scene once with every line of dialogue removed. What does the room still say?",
    stageSince: "09.2026",
    threads: [
      { name: "What the mother does not say", since: "10.2026" },
      { name: "Doors and thresholds in the second act", since: "11.2026" },
    ],
    ledger: [
      {
        date: "06.12",
        kind: "Crit",
        text: "The silence before the door held. The exit line did not.",
      },
      { date: "06.12", kind: "Still", text: "Page 14, the margin notes." },
      { date: "04.12", kind: "Attempt", text: "The second scene from the daughter’s side." },
      { date: "02.12", kind: "Open question", text: "Does the mother need a line at all?" },
    ],
  },
  artist: {
    provocation: "Paint the canal at the hour you would rather not.",
    stageSince: "10.2026",
    threads: [{ name: "First light on water", since: "10.2026" }],
    ledger: [
      { date: "04.12", kind: "Crit", text: "You looked longer than you painted. Keep that." },
      { date: "04.12", kind: "Still", text: "The second canal study, unfinished." },
      { date: "29.11", kind: "Attempt", text: "Three studies at the same hour." },
    ],
  },
  businessman: {
    provocation: null,
    stageSince: "11.2026",
    threads: [{ name: "Thursday’s negotiation", since: "11.2026" }],
    ledger: [
      { date: "24.11", kind: "Crit", text: "You named your number first and stopped talking." },
      { date: "24.11", kind: "Open question", text: "What do they want that they have not said?" },
    ],
  },
};
