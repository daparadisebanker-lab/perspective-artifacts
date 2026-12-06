import { PERSONAS, type PersonaKey } from "@/components/brand/personas";
import type { Stage } from "@/components/brand/temple";

/**
 * Mock data for the wireframes: one owner on the Atelier presence, with
 * three minds. A floor is lit when gestated material is waiting (rest mode
 * ran overnight) and dim when it has been quiet. Top floor first, as the
 * building reads from the roof down. No counts, no durations:
 * the owner never sees a number that reads like a meter (BRAND-BOOK §3).
 */
export interface MockFloor {
  persona: PersonaKey;
  stage: Stage;
  lit: boolean;
  /** When the owner last wore this frame, as it follows "worn": in words or a mono date. */
  lastSession: string;
  /** The question the mentor gestated overnight; the threshold opens with it. */
  question: string;
  /** The crit the wireframe shows at the close. */
  crit: { attempted: string; held: string; rest: string };
}

export const MOCK_FLOORS: readonly MockFloor[] = [
  {
    persona: "writer",
    stage: "journeyman",
    lit: true,
    lastSession: "last night",
    question:
      "You cut the mother’s line from the second scene. Was that for the rhythm, or because it said too much?",
    crit: {
      attempted: "The second scene again, from the daughter’s side.",
      held: "The silence before the door. You trusted it this time.",
      rest: "Whether the mother needs a line at all.",
    },
  },
  {
    persona: "businessman",
    stage: "apprentice",
    lit: false,
    lastSession: "on 24.11",
    question:
      "When we last spoke, they had conceded the term but not the price. What did you mean to ask them next?",
    crit: {
      attempted: "The opening of Thursday’s negotiation, said aloud.",
      held: "You named your number first and stopped talking.",
      rest: "What they want that they have not said.",
    },
  },
  {
    persona: "artist",
    stage: "apprentice",
    lit: true,
    lastSession: "two days ago",
    question:
      "The painting that stopped you at the Orangerie: what did you see in the water first?",
    crit: {
      attempted: "Three studies of the canal at the same hour.",
      held: "The second study. You looked longer than you painted.",
      rest: "Why the first light on the water keeps escaping you.",
    },
  },
];

export function findFloor(
  key: string,
): (MockFloor & { info: (typeof PERSONAS)[PersonaKey] }) | null {
  const floor = MOCK_FLOORS.find((candidate) => candidate.persona === key);
  return floor ? { ...floor, info: PERSONAS[floor.persona] } : null;
}
