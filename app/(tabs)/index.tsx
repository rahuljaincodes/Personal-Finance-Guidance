import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import React, { useCallback, useEffect, useState } from 'react';
import {
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

interface DashboardData {
  totalAssets: number;
  totalDebts: number;
  netWorth: number;
  assetsByCategory: Record<string, number>;
  assetsByCountry: Record<string, number>;
}

export default function DashboardScreen() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData>({
    totalAssets: 0,
    totalDebts: 0,
    netWorth: 0,
    assetsByCategory: {},
    assetsByCountry: {},
  });
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboard = useCallback(async () => {
    if (!user) return;

    const [assetsRes, debtsRes] = await Promise.all([
      supabase.from('assets').select('*').eq('user_id', user.id),
      supabase.from('debts').select('*').eq('user_id', user.id),
    ]);

    const assets = assetsRes.data ?? [];
    const debts = debtsRes.data ?? [];

    const totalAssets = assets.reduce(
      (sum, a) => sum + a.quantity * (a.current_price ?? a.purchase_price ?? 0),
      0
    );
    const totalDebts = debts.reduce((sum, d) => sum + d.outstanding_balance, 0);

    const assetsByCategory: Record<string, number> = {};
    const assetsByCountry: Record<string, number> = {};
    for (const a of assets) {
      const value = a.quantity * (a.current_price ?? a.purchase_price ?? 0);
      assetsByCategory[a.category] = (assetsByCategory[a.category] ?? 0) + value;
      assetsByCountry[a.country_code] = (assetsByCountry[a.country_code] ?? 0) + value;
    }

    setData({
      totalAssets,
      totalDebts,
      netWorth: totalAssets - totalDebts,
      assetsByCategory,
      assetsByCountry,
    });
  }, [user]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboard();
    setRefreshing(false);
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
      {/* Net Worth Card */}
      <View style={styles.netWorthCard}>
        <Text style={styles.netWorthLabel}>Net Worth</Text>
        <Text style={styles.netWorthValue}>{formatCurrency(data.netWorth)}</Text>
      </View>

      {/* Summary Cards */}
      <View style={styles.row}>
        <View style={[styles.card, styles.assetCard]}>
          <Text style={styles.cardLabel}>Total Assets</Text>
          <Text style={styles.cardValue}>{formatCurrency(data.totalAssets)}</Text>
        </View>
        <View style={[styles.card, styles.debtCard]}>
          <Text style={styles.cardLabel}>Total Debts</Text>
          <Text style={styles.cardValue}>{formatCurrency(data.totalDebts)}</Text>
        </View>
      </View>

      {/* Asset Breakdown by Category */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>By Category</Text>
        {Object.entries(data.assetsByCategory).length === 0 ? (
          <Text style={styles.emptyText}>No assets yet. Add your first asset!</Text>
        ) : (
          Object.entries(data.assetsByCategory).map(([category, value]) => (
            <View key={category} style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>{category.replace('_', ' ')}</Text>
              <Text style={styles.breakdownValue}>{formatCurrency(value)}</Text>
            </View>
          ))
        )}
      </View>

      {/* Asset Breakdown by Country */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>By Country</Text>
        {Object.entries(data.assetsByCountry).length === 0 ? (
          <Text style={styles.emptyText}>No assets yet.</Text>
        ) : (
          Object.entries(data.assetsByCountry).map(([country, value]) => (
            <View key={country} style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>{country}</Text>
              <Text style={styles.breakdownValue}>{formatCurrency(value)}</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  netWorthCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  netWorthLabel: {
    color: '#aaa',
    fontSize: 14,
    marginBottom: 4,
  },
  netWorthValue: {
    color: '#fff',
    fontSize: 36,
    fontWeight: 'bold',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  card: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
  },
  assetCard: {
    backgroundColor: '#e8f5e9',
  },
  debtCard: {
    backgroundColor: '#fce4ec',
  },
  cardLabel: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  cardValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  breakdownLabel: {
    fontSize: 15,
    color: '#555',
    textTransform: 'capitalize',
  },
  breakdownValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  emptyText: {
    color: '#999',
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 16,
  },
});
