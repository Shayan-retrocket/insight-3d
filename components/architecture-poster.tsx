type ArchitecturePosterProps = {
  compact?: boolean;
  palette?: [string, string, string];
  label?: string;
};

export function ArchitecturePoster({
  compact = false,
  palette = ["#d9cfbd", "#789b94", "#131917"],
  label,
}: ArchitecturePosterProps) {
  return (
    <div
      className={`architecture-poster ${compact ? "is-compact" : ""}`}
      style={
        {
          "--poster-stone": palette[0],
          "--poster-sky": palette[1],
          "--poster-ink": palette[2],
        } as React.CSSProperties
      }
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <div className="poster-sun" />
      <div className="poster-land poster-land-back" />
      <div className="poster-building">
        <span className="poster-slab poster-slab-one" />
        <span className="poster-slab poster-slab-two" />
        <span className="poster-core" />
        <span className="poster-glass" />
        <span className="poster-light" />
      </div>
      <div className="poster-water" />
      <div className="poster-grid" />
      <div className="poster-grain" />
    </div>
  );
}
