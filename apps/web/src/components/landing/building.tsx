import { FLOORS, PAGE_PERSONA } from "./content";

/** A contents page, not a dashboard. The floor in use takes its tint. */
export function Building() {
  return (
    <ol className="bg-ivory border-stone font-display flex flex-col border text-lg">
      {FLOORS.map((floor) => {
        const lit = floor.numeral === PAGE_PERSONA.numeral;
        return (
          <li
            key={floor.numeral}
            className={`border-stone flex justify-between border-b px-3 py-2.5 last:border-b-0 ${
              lit ? `${PAGE_PERSONA.tint} italic` : ""
            }`}
          >
            <span>
              {floor.name}
              {lit ? <span className="sr-only"> (in use)</span> : null}
            </span>
            <span className={`font-mono text-xs ${lit ? "text-ink" : "text-muted"}`}>
              {floor.numeral}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
