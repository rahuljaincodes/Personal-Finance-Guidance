export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string;
          email: string;
          display_name: string | null;
          default_currency: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          display_name?: string | null;
          default_currency?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          display_name?: string | null;
          default_currency?: string;
          updated_at?: string;
        };
      };
      countries: {
        Row: {
          id: string;
          name: string;
          code: string;
          currency_code: string;
        };
        Insert: {
          id?: string;
          name: string;
          code: string;
          currency_code: string;
        };
        Update: {
          name?: string;
          code?: string;
          currency_code?: string;
        };
      };
      currencies: {
        Row: {
          code: string;
          name: string;
          symbol: string;
          rate_to_usd: number;
          last_updated: string;
        };
        Insert: {
          code: string;
          name: string;
          symbol: string;
          rate_to_usd?: number;
          last_updated?: string;
        };
        Update: {
          name?: string;
          symbol?: string;
          rate_to_usd?: number;
          last_updated?: string;
        };
      };
      accounts: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          institution: string | null;
          country_code: string;
          account_type: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          institution?: string | null;
          country_code: string;
          account_type: string;
          created_at?: string;
        };
        Update: {
          name?: string;
          institution?: string | null;
          country_code?: string;
          account_type?: string;
        };
      };
      assets: {
        Row: {
          id: string;
          user_id: string;
          account_id: string | null;
          name: string;
          category: string;
          symbol: string | null;
          quantity: number;
          purchase_price: number | null;
          current_price: number | null;
          currency_code: string;
          country_code: string;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          account_id?: string | null;
          name: string;
          category: string;
          symbol?: string | null;
          quantity: number;
          purchase_price?: number | null;
          current_price?: number | null;
          currency_code: string;
          country_code: string;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          account_id?: string | null;
          name?: string;
          category?: string;
          symbol?: string | null;
          quantity?: number;
          purchase_price?: number | null;
          current_price?: number | null;
          currency_code?: string;
          country_code?: string;
          notes?: string | null;
          updated_at?: string;
        };
      };
      debts: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          category: string;
          principal: number;
          outstanding_balance: number;
          interest_rate: number;
          currency_code: string;
          country_code: string;
          due_date: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          category: string;
          principal: number;
          outstanding_balance: number;
          interest_rate?: number;
          currency_code: string;
          country_code: string;
          due_date?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          category?: string;
          principal?: number;
          outstanding_balance?: number;
          interest_rate?: number;
          currency_code?: string;
          country_code?: string;
          due_date?: string | null;
          notes?: string | null;
          updated_at?: string;
        };
      };
      income_sources: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          type: string;
          amount: number;
          frequency: string;
          currency_code: string;
          country_code: string;
          is_active: boolean;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          type: string;
          amount: number;
          frequency: string;
          currency_code: string;
          country_code: string;
          is_active?: boolean;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          type?: string;
          amount?: number;
          frequency?: string;
          currency_code?: string;
          country_code?: string;
          is_active?: boolean;
          notes?: string | null;
          updated_at?: string;
        };
      };
      price_snapshots: {
        Row: {
          id: string;
          symbol: string;
          category: string;
          price: number;
          currency_code: string;
          source: string;
          fetched_at: string;
        };
        Insert: {
          id?: string;
          symbol: string;
          category: string;
          price: number;
          currency_code: string;
          source: string;
          fetched_at?: string;
        };
        Update: {
          symbol?: string;
          category?: string;
          price?: number;
          currency_code?: string;
          source?: string;
          fetched_at?: string;
        };
      };
      dashboard_snapshots: {
        Row: {
          id: string;
          user_id: string;
          total_assets: number;
          total_debts: number;
          net_worth: number;
          currency_code: string;
          snapshot_date: string;
          breakdown: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          total_assets: number;
          total_debts: number;
          net_worth: number;
          currency_code: string;
          snapshot_date?: string;
          breakdown?: Json;
          created_at?: string;
        };
        Update: {
          total_assets?: number;
          total_debts?: number;
          net_worth?: number;
          currency_code?: string;
          breakdown?: Json;
        };
      };
    };
  };
}

export type AssetCategory =
  | 'stock'
  | 'etf'
  | 'mutual_fund'
  | 'crypto'
  | 'commodity'
  | 'fixed_deposit'
  | 'savings'
  | 'real_estate'
  | 'other';

export type DebtCategory =
  | 'credit_card'
  | 'mortgage'
  | 'auto_loan'
  | 'student_loan'
  | 'personal_loan'
  | 'other';

export type IncomeType =
  | 'salary'
  | 'freelance'
  | 'rental'
  | 'dividend'
  | 'interest'
  | 'business'
  | 'other';

export type IncomeFrequency =
  | 'monthly'
  | 'biweekly'
  | 'weekly'
  | 'quarterly'
  | 'annually'
  | 'one_time';
