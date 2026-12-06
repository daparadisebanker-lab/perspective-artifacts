/** The mono stamp (kit A): "PA" in DM Mono on an ink square. The core, the app icon, the favicon. */
export function Stamp({ size = 48 }: { size?: 24 | 48 | 96 }) {
  const fontSize = { 24: 9, 48: 16, 96: 30 }[size];
  return (
    <span
      aria-hidden="true"
      className="bg-ink text-ivory inline-flex shrink-0 items-center justify-center font-mono"
      style={{ width: size, height: size, fontSize }}
    >
      PA
    </span>
  );
}
