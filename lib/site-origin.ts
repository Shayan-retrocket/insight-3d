const DEFAULT_SITE_ORIGIN = "https://insight-homes.vercel.app";

export function getSiteOrigin() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.SITE_URL ??
    DEFAULT_SITE_ORIGIN
  ).replace(/\/+$/, "");
}
