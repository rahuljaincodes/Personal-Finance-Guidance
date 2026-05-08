import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import type { AssetCategory } from '@/types/database';
import React, { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    FlatList,
    Modal,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const ASSET_CATEGORIES: { label: string; value: AssetCategory }[] = [
  { label: 'Stock', value: 'stock' },
  { label: 'ETF', value: 'etf' },
  { label: 'Mutual Fund', value: 'mutual_fund' },
  { label: 'Crypto', value: 'crypto' },
  { label: 'Commodity (Gold/Silver)', value: 'commodity' },
  { label: 'Fixed Deposit', value: 'fixed_deposit' },
  { label: 'Savings Account', value: 'savings' },
  { label: 'Real Estate', value: 'real_estate' },
  { label: 'Other', value: 'other' },
];

const COUNTRIES = [
  { label: 'United States', code: 'US', currency: 'USD' },
  { label: 'India', code: 'IN', currency: 'INR' },
  { label: 'United Kingdom', code: 'GB', currency: 'GBP' },
  { label: 'Canada', code: 'CA', currency: 'CAD' },
  { label: 'Australia', code: 'AU', currency: 'AUD' },
];

interface Asset {
  id: string;
  name: string;
  category: string;
  symbol: string | null;
  quantity: number;
  purchase_price: number | null;
  current_price: number | null;
  currency_code: string;
  country_code: string;
  notes: string | null;
}

export default function AssetsScreen() {
  const { user } = useAuth();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState<AssetCategory>('stock');
  const [symbol, setSymbol] = useState('');
  const [quantity, setQuantity] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [countryIdx, setCountryIdx] = useState(0);
  const [notes, setNotes] = useState('');

  const fetchAssets = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('assets')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    setAssets(data ?? []);
  }, [user]);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAssets();
    setRefreshing(false);
  };

  const resetForm = () => {
    setName('');
    setCategory('stock');
    setSymbol('');
    setQuantity('');
    setPurchasePrice('');
    setCountryIdx(0);
    setNotes('');
  };

  const handleAdd = async () => {
    if (!user || !name || !quantity) {
      Alert.alert('Error', 'Name and quantity are required');
      return;
    }
    const country = COUNTRIES[countryIdx];
    const { error } = await supabase.from('assets').insert({
      user_id: user.id,
      name,
      category,
      symbol: symbol || null,
      quantity: parseFloat(quantity),
      purchase_price: purchasePrice ? parseFloat(purchasePrice) : null,
      current_price: purchasePrice ? parseFloat(purchasePrice) : null,
      currency_code: country.currency,
      country_code: country.code,
      notes: notes || null,
    });
    if (error) {
      Alert.alert('Error', error.message);
    } else {
      resetForm();
      setModalVisible(false);
      fetchAssets();
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Asset', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await supabase.from('assets').delete().eq('id', id);
          fetchAssets();
        },
      },
    ]);
  };

  const formatCurrency = (amount: number, currency: string) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);

  const renderItem = ({ item }: { item: Asset }) => {
    const value = item.quantity * (item.current_price ?? item.purchase_price ?? 0);
    return (
      <TouchableOpacity style={styles.item} onLongPress={() => handleDelete(item.id)}>
        <View style={styles.itemHeader}>
          <Text style={styles.itemName}>{item.name}</Text>
          <Text style={styles.itemValue}>
            {formatCurrency(value, item.currency_code)}
          </Text>
        </View>
        <View style={styles.itemMeta}>
          <Text style={styles.metaText}>
            {item.category.replace('_', ' ')} · {item.country_code}
          </Text>
          <Text style={styles.metaText}>
            {item.quantity} units @ {formatCurrency(item.current_price ?? 0, item.currency_code)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={assets}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No assets yet. Tap + to add one.</Text>
        }
        contentContainerStyle={assets.length === 0 ? styles.emptyContainer : undefined}
      />

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <ScrollView style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Add Asset</Text>

          <Text style={styles.label}>Name *</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g. Apple Inc" />

          <Text style={styles.label}>Category</Text>
          <View style={styles.chipRow}>
            {ASSET_CATEGORIES.map((c) => (
              <TouchableOpacity
                key={c.value}
                style={[styles.chip, category === c.value && styles.chipActive]}
                onPress={() => setCategory(c.value)}>
                <Text style={[styles.chipText, category === c.value && styles.chipTextActive]}>
                  {c.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Symbol / Ticker</Text>
          <TextInput style={styles.input} value={symbol} onChangeText={setSymbol} placeholder="e.g. AAPL" autoCapitalize="characters" />

          <Text style={styles.label}>Quantity *</Text>
          <TextInput style={styles.input} value={quantity} onChangeText={setQuantity} placeholder="e.g. 10" keyboardType="decimal-pad" />

          <Text style={styles.label}>Purchase Price per Unit</Text>
          <TextInput style={styles.input} value={purchasePrice} onChangeText={setPurchasePrice} placeholder="e.g. 150.00" keyboardType="decimal-pad" />

          <Text style={styles.label}>Country</Text>
          <View style={styles.chipRow}>
            {COUNTRIES.map((c, i) => (
              <TouchableOpacity
                key={c.code}
                style={[styles.chip, countryIdx === i && styles.chipActive]}
                onPress={() => setCountryIdx(i)}>
                <Text style={[styles.chipText, countryIdx === i && styles.chipTextActive]}>
                  {c.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Notes</Text>
          <TextInput style={[styles.input, styles.textArea]} value={notes} onChangeText={setNotes} placeholder="Optional notes" multiline numberOfLines={3} />

          <View style={styles.modalButtons}>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => { resetForm(); setModalVisible(false); }}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={handleAdd}>
              <Text style={styles.saveBtnText}>Save</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  item: { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 12, borderRadius: 12, padding: 16 },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  itemName: { fontSize: 16, fontWeight: '600', color: '#333' },
  itemValue: { fontSize: 16, fontWeight: '700', color: '#1a1a2e' },
  itemMeta: { flexDirection: 'row', justifyContent: 'space-between' },
  metaText: { fontSize: 13, color: '#888', textTransform: 'capitalize' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#999', fontSize: 16, textAlign: 'center' },
  fab: { position: 'absolute', right: 24, bottom: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: '#0a7ea4', justifyContent: 'center', alignItems: 'center', elevation: 4 },
  fabText: { color: '#fff', fontSize: 28, fontWeight: '300', marginTop: -2 },
  modalContainer: { flex: 1, padding: 24, backgroundColor: '#f5f5f5' },
  modalTitle: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 20, marginTop: 12 },
  label: { fontSize: 14, fontWeight: '600', color: '#555', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: '#fff', borderRadius: 10, padding: 14, fontSize: 16, borderWidth: 1, borderColor: '#e0e0e0', color: '#333' },
  textArea: { height: 80, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#e8e8e8' },
  chipActive: { backgroundColor: '#0a7ea4' },
  chipText: { fontSize: 13, color: '#555' },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  modalButtons: { flexDirection: 'row', gap: 12, marginTop: 24, marginBottom: 40 },
  cancelBtn: { flex: 1, padding: 16, borderRadius: 12, backgroundColor: '#e0e0e0', alignItems: 'center' },
  cancelBtnText: { fontSize: 16, color: '#555', fontWeight: '600' },
  saveBtn: { flex: 1, padding: 16, borderRadius: 12, backgroundColor: '#0a7ea4', alignItems: 'center' },
  saveBtnText: { fontSize: 16, color: '#fff', fontWeight: '600' },
});
