import { PAGE_PERSONA } from "./content";

const ROWS = [
  ["Material", "PA-11 bio-nylon"],
  ["Finish", "Vapor-smoothed"],
  ["Printed", "On demand · 1 of 1"],
] as const;

/** The shell tag: the object's spec, in mono, never overstated. */
export function ShellTag() {
  return (
    <div className="bg-ink text-ivory flex flex-col gap-5 p-8">
      <span className="label text-ivory-muted">Object · shell tag</span>
      <dl className="bg-ivory text-ink label flex flex-col gap-2 p-5">
        <div className="border-ink mb-1 flex justify-between border-b pb-2">
          <dt className="font-medium">Nº 03 · {PAGE_PERSONA.name}</dt>
          <dd>{PAGE_PERSONA.numeral}</dd>
        </div>
        {ROWS.slice(0, 2).map(([term, value]) => (
          <div key={term} className="flex justify-between gap-4">
            <dt className="text-muted">{term}</dt>
            <dd className="text-right">{value}</dd>
          </div>
        ))}
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted">Lens</dt>
          <dd className="flex items-center gap-2">
            <span aria-hidden="true" className={`h-3 w-3 rounded-full ${PAGE_PERSONA.tint}`} />
            {PAGE_PERSONA.tintName}
          </dd>
        </div>
        {ROWS.slice(2).map(([term, value]) => (
          <div key={term} className="flex justify-between gap-4">
            <dt className="text-muted">{term}</dt>
            <dd className="text-right">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="font-display text-ivory italic">One intelligent core, many selves.</p>
    </div>
  );
}
