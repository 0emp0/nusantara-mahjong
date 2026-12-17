/** Build-time year for the footer (the site is a static export). */
export function Year() {
  return <>{new Date().getFullYear()}</>;
}
