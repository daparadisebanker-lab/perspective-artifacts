/**
 * Marks a screen as a wireframe with mock data, so nobody mistakes it for the
 * product. Inherits ink: muted text fails contrast on a persona tint.
 */
export function WireframeNote({ children }: { children: React.ReactNode }) {
  return <p className="label border-stone border-t pt-3">Wireframe · mock data · {children}</p>;
}
