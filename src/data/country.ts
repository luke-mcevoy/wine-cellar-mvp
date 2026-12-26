const REGION_COUNTRY: Record<string, string> = {
  barolo: "Italy",
  barbaresco: "Italy",
  chianti: "Italy",
  brunello: "Italy",
  tuscany: "Italy",
  piedmont: "Italy",
  burgundy: "France",
  bordeaux: "France",
  champagne: "France",
  rhone: "France",
  loire: "France",
  rioja: "Spain",
  ribera: "Spain",
  napa: "United States",
  sonoma: "United States",
  oregon: "United States",
  mendoza: "Argentina",
  mosel: "Germany",
  rheingau: "Germany",
};

export function countryFromRegion(region: string): string | null {
  const key = region.trim().toLowerCase();
  for (const [needle, country] of Object.entries(REGION_COUNTRY)) {
    if (key.includes(needle)) return country;
  }
  return null;
}
