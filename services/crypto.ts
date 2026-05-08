const BASE_URL = 'https://api.coingecko.com/api/v3';

export interface CryptoPrice {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  price_change_percentage_24h: number;
  market_cap: number;
}

export async function fetchCryptoPrices(
  ids: string[] = ['bitcoin', 'ethereum'],
  currency: string = 'usd'
): Promise<CryptoPrice[]> {
  const idsParam = ids.join(',');
  const response = await fetch(
    `${BASE_URL}/coins/markets?vs_currency=${currency}&ids=${idsParam}&order=market_cap_desc&sparkline=false`
  );
  if (!response.ok) throw new Error('Failed to fetch crypto prices');
  return response.json();
}

export async function fetchCryptoPrice(
  id: string,
  currency: string = 'usd'
): Promise<number> {
  const response = await fetch(
    `${BASE_URL}/simple/price?ids=${id}&vs_currencies=${currency}`
  );
  if (!response.ok) throw new Error('Failed to fetch crypto price');
  const data = await response.json();
  return data[id]?.[currency] ?? 0;
}
