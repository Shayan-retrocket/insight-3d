import Image from "next/image";

type ArchitecturePosterProps = {
  compact?: boolean;
  palette?: [string, string, string];
  label?: string;
  imageSrc?: string;
  eager?: boolean;
};

export function ArchitecturePoster({
  compact = false,
  palette = ["#d9cfbd", "#789b94", "#131917"],
  label,
  imageSrc = "/properties/aster-house.webp",
  eager = false,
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
      <Image
        className="poster-photo"
        src={imageSrc}
        alt=""
        fill
        sizes={compact ? "(max-width: 720px) 100vw, 50vw" : "100vw"}
        priority={eager}
        unoptimized
      />
      <div className="poster-photo-depth" />
      <div className="poster-grid" />
      <div className="poster-grain" />
    </div>
  );
}
