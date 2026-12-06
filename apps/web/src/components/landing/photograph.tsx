/**
 * Where a photograph goes. Wireframe only: the brand book forbids stock
 * photography and glossy renders, so these hold the place for atelier
 * photography of the real objects (BRAND-BOOK §7) and block launch.
 */
export function Photograph({ subject, className = "" }: { subject: string; className?: string }) {
  return (
    <figure
      role="img"
      aria-label={`Photograph to come: ${subject}`}
      className={`bg-nylon lattice-strong border-stone text-muted flex items-end border p-4 ${className}`}
    >
      <figcaption className="label">Photograph · {subject}</figcaption>
    </figure>
  );
}
