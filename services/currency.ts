const BASE_URL = 'https://api.exchangerate-api.com/v4/latest';

export interface ExchangeRates {
  base: string;
  date: string;
  rates: Record<string, number>;
}

export async function fetchExchangeRates(base: string = 'USD'): Promise<ExchangeRates> {
  const response = await fetch(`${BASE_URL}/${base}`);
  if (!response.ok) throw new Error('Failed to fetch exchange rates');
  return response.json();
}

export function convertCurrency(
  amount: number,
  fromRate: number,
  toRate: number
): number {
  return (amount / fromRate) * toRate;
}
