export type CoverageStatus = "available" | "coming_soon" | "unavailable";
export type CoverageResult = CoverageStatus | "pending";

export type CoverageRegion = {
  id: string;
  state: string;
  city: string;
  neighborhood: string | null;
  status: CoverageStatus;
};

export type CoverageAddress = { state: string; city: string; neighborhood: string };

/** Compares place names ignoring accents, case and extra spaces. */
export function normalizePlace(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Coverage is only stated from regions the company registered. A neighbourhood entry
 * wins over a city-wide entry; with no matching entry the answer is "pending" and the
 * team confirms by hand.
 */
export function matchCoverage(
  regions: CoverageRegion[],
  address: CoverageAddress,
): { result: CoverageResult; regionId: string | null } {
  const state = normalizePlace(address.state);
  const city = normalizePlace(address.city);
  const neighborhood = normalizePlace(address.neighborhood);

  const inCity = regions.filter(
    (r) => normalizePlace(r.state) === state && normalizePlace(r.city) === city,
  );
  const exact = inCity.find(
    (r) => r.neighborhood !== null && normalizePlace(r.neighborhood) === neighborhood,
  );
  const cityWide = inCity.find((r) => r.neighborhood === null || r.neighborhood.trim() === "");
  const match = exact ?? cityWide;

  if (!match) return { result: "pending", regionId: null };
  return { result: match.status, regionId: match.id };
}
