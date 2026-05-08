const ALPHA_VANTAGE_BASE = 'https://www.alphavantage.co/query';

// Store your key in EXPO_PUBLIC_ALPHA_VANTAGE_KEY env var
const API_KEY = process.env.EXPO_PUBLIC_ALPHA_VANTAGE_KEY ?? 'demo';

export interface StockQuote {
  symbol: string;
  price: number;
  change: number;
  changePercent: string;
  volume: number;
}

export async function fetchStockQuote(symbol: string): Promise<StockQuote> {
  const url = `${ALPHA_VANTAGE_BASE}?function=GLOBAL_QUOTE&symbol=${encodeURIComponent(symbol)}&apikey=${API_KEY}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to fetch stock quote');
  const data = await response.json();
  const quote = data['Global Quote'];
  if (!quote || !quote['05. price']) {
    throw new Error(`No quote data for ${symbol}`);
  }
  return {
    symbol: quote['01. symbol'],
    price: parseFloat(quote['05. price']),
    change: parseFloat(quote['09. change']),
    changePercent: quote['10. change percent'],
    volume: parseInt(quote['06. volume'], 10),
  };
}

export async function searchStocks(
  keywords: string
): Promise<{ symbol: string; name: string; type: string; region: string }[]> {
  const url = `${ALPHA_VANTAGE_BASE}?function=SYMBOL_SEARCH&keywords=${encodeURIComponent(keywords)}&apikey=${API_KEY}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to search stocks');
  const data = await response.json();
  return (data.bestMatches ?? []).map((m: Record<string, string>) => ({
    symbol: m['1. symbol'],
    name: m['2. name'],
    type: m['3. type'],
    region: m['4. region'],
  }));
}
