const AMFI_NAV_URL = 'https://www.amfiindia.com/spages/NAVAll.txt';

export interface MutualFundNAV {
  schemeCode: string;
  schemeName: string;
  nav: number;
  date: string;
}

export async function fetchAllMutualFundNAVs(): Promise<MutualFundNAV[]> {
  const response = await fetch(AMFI_NAV_URL);
  if (!response.ok) throw new Error('Failed to fetch AMFI NAV data');
  const text = await response.text();
  const lines = text.split('\n');
  const results: MutualFundNAV[] = [];

  for (const line of lines) {
    const parts = line.split(';');
    if (parts.length >= 5 && !isNaN(parseFloat(parts[4]))) {
      results.push({
        schemeCode: parts[0].trim(),
        schemeName: parts[3].trim(),
        nav: parseFloat(parts[4].trim()),
        date: parts[5]?.trim() ?? '',
      });
    }
  }

  return results;
}

export async function fetchMutualFundNAV(schemeCode: string): Promise<MutualFundNAV | null> {
  const all = await fetchAllMutualFundNAVs();
  return all.find((f) => f.schemeCode === schemeCode) ?? null;
}
