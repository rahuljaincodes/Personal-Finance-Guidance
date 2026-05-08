# Personal Finance Guidance

A cross-platform (iOS & Android) personal finance tracker built with React Native, Expo, and Supabase. Track assets, debts, and income across multiple countries with free-tier market data.

## Tech Stack

| Layer | Tool | Cost |
|-------|------|------|
| Mobile App | React Native + Expo | Free/open-source |
| Backend | Supabase Free Plan | Free tier |
| Database | PostgreSQL (Supabase) | Free tier |
| Auth | Supabase Auth | Free tier |
| Crypto | CoinGecko API | Free tier |
| Currency | ExchangeRate-API | Free tier |
| Stocks | Alpha Vantage Free | Free tier |
| Mutual Funds | AMFI India NAV feed | Free/public |
| Metals | MetalpriceAPI | Free tier |

## Project Structure

```
├── app/
│   ├── (auth)/           # Login & signup screens
│   ├── (tabs)/           # Main tab screens
│   │   ├── index.tsx     # Dashboard (net worth, breakdowns)
│   │   ├── assets.tsx    # Asset management
│   │   ├── debts.tsx     # Debt tracking
│   │   ├── income.tsx    # Income sources
│   │   └── settings.tsx  # Profile & preferences
│   └── _layout.tsx       # Root layout with auth guard
├── contexts/
│   └── AuthContext.tsx    # Auth state management
├── lib/
│   └── supabase.ts       # Supabase client config
├── services/
│   ├── crypto.ts         # CoinGecko API
│   ├── currency.ts       # ExchangeRate API
│   ├── metals.ts         # MetalpriceAPI
│   ├── mutual-funds.ts   # AMFI NAV feed
│   └── stocks.ts         # Alpha Vantage API
├── supabase/
│   └── schema.sql        # Database schema + RLS policies
└── types/
    └── database.ts       # TypeScript types for Supabase
```

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create Supabase project

1. Go to [supabase.com](https://supabase.com) and create a free project.
2. Go to **SQL Editor** and run the contents of `supabase/schema.sql`.
3. Copy your **Project URL** and **anon key** from Settings > API.

### 3. Configure environment

```bash
cp .env.example .env
```

Edit `.env` with your Supabase credentials:

```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Run the app

```bash
npx expo start
```

- Press `a` for Android (Expo Go)
- Press `i` for iOS (Expo Go, macOS only)
- Press `w` for web

## MVP Features

- Email/password authentication
- Manual asset entry (stocks, ETFs, crypto, mutual funds, real estate, etc.)
- Manual debt tracking (credit cards, mortgages, loans)
- Income source management with frequency-based calculations
- Net worth dashboard with category and country breakdowns
- Multi-country support (US, India, UK, Canada, Australia)
- Pull-to-refresh on all screens
- Long-press to delete entries

## Market Data APIs (Free Tier)

| Data | Source | Refresh |
|------|--------|---------|
| Crypto | CoinGecko | 30-60 min |
| Currency | ExchangeRate-API | Daily |
| Stocks/ETFs | Alpha Vantage | Manual / few hours |
| Mutual Funds | AMFI NAV | Daily |
| Gold/Silver | MetalpriceAPI | Daily |

## Security

- Supabase Row Level Security (RLS) on all user tables
- API keys stored as environment variables, not in source code
- Users can only access their own financial data
- Auth state managed via secure session tokens
