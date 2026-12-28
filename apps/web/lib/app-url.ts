/**
 * The public address of this copy of Coral. Vercel gives the address of the
 * live site, so it only has to be set for other hosts or a different domain.
 */
export function getAppUrl(): string {
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return (
    process.env.NEXT_PUBLIC_APP_URL ||
    (vercelHost ? `https://${vercelHost}` : "http://localhost:3000")
  );
}
