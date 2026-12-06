/**
 * The personas that carry a tint, in the order of the building's floors.
 * A tint belongs to one mind; it is the lens, the lit floor and the key, never text.
 */
export const PERSONAS = {
  artist: { number: "01", name: "The artist", numeral: "I", tint: "bg-tint-rose" },
  businessman: { number: "02", name: "The businessman", numeral: "II", tint: "bg-tint-slate" },
  writer: { number: "03", name: "The writer", numeral: "III", tint: "bg-tint-amber" },
  botanist: { number: "05", name: "The botanist", numeral: "V", tint: "bg-tint-sage" },
} as const;

export type PersonaKey = keyof typeof PERSONAS;
export type Persona = (typeof PERSONAS)[PersonaKey];
