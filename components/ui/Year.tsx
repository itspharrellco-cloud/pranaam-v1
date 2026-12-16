import { cacheLife } from "next/cache";

/** Current year, cached and refreshed daily (Cache Components safe). */
export async function Year() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
