/**
 * The wordmark (kit A). Stacked is the primary: Newsreader 400 over 300
 * italic, leading 1.0, both lines left-aligned, never centred. Horizontal is
 * for navigation and footers, at least 120 px wide. Ink on light, ivory on
 * dark, ink on any tint; never in a tint colour, never outlined or shadowed.
 * Clear space: the height of the "P" on every side.
 */
export function Wordmark({
  variant = "stacked",
  className = "",
}: {
  variant?: "stacked" | "horizontal";
  className?: string;
}) {
  if (variant === "horizontal") {
    return (
      <span className={`font-display leading-none font-normal whitespace-nowrap ${className}`}>
        Perspective <span className="font-light italic">Artifacts</span>
      </span>
    );
  }
  return (
    <span className={`font-display flex flex-col gap-[0.08em] leading-none ${className}`}>
      <span className="font-normal">Perspective</span>
      <span className="font-light italic">Artifacts</span>
    </span>
  );
}
