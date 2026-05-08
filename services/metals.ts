const METALS_BASE = 'https://api.metalpriceapi.com/v1/latest';

// Store your key in EXPO_PUBLIC_METALS_API_KEY env var
const API_KEY = process.env.EXPO_PUBLIC_METALS_API_KEY ?? '';

export interface MetalPrices {
  gold: number;
  silver: number;
  currency: string;
  timestamp: number;
}

export async function fetchMetalPrices(currency: string = 'USD'): Promise<MetalPrices> {
  if (!API_KEY) {
    // Fallback: return 0s if no API key configured
    return { gold: 0, silver: 0, currency, timestamp: Date.now() };
  }
  const url = `${METALS_BASE}?api_key=${API_KEY}&base=${currency}&currencies=XAU,XAG`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to fetch metal prices');
  const data = await response.json();
  return {
    gold: data.rates?.XAU ? 1 / data.rates.XAU : 0,
    silver: data.rates?.XAG ? 1 / data.rates.XAG : 0,
    currency,
    timestamp: data.timestamp ?? Date.now(),
  };
}
