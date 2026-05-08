import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import type { IncomeFrequency, IncomeType } from '@/types/database';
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

const INCOME_TYPES: { label: string; value: IncomeType }[] = [
  { label: 'Salary', value: 'salary' },
  { label: 'Freelance', value: 'freelance' },
  { label: 'Rental', value: 'rental' },
  { label: 'Dividend', value: 'dividend' },
  { label: 'Interest', value: 'interest' },
  { label: 'Business', value: 'business' },
  { label: 'Other', value: 'other' },
];

const FREQUENCIES: { label: string; value: IncomeFrequency }[] = [
  { label: 'Monthly', value: 'monthly' },
  { label: 'Bi-weekly', value: 'biweekly' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'Quarterly', value: 'quarterly' },
  { label: 'Annually', value: 'annually' },
  { label: 'One-time', value: 'one_time' },
];

const COUNTRIES = [
  { label: 'United States', code: 'US', currency: 'USD' },
  { label: 'India', code: 'IN', currency: 'INR' },
  { label: 'United Kingdom', code: 'GB', currency: 'GBP' },
  { label: 'Canada', code: 'CA', currency: 'CAD' },
  { label: 'Australia', code: 'AU', currency: 'AUD' },
];

interface IncomeSource {
  id: string;
  name: string;
  type: string;
  amount: number;
  frequency: string;
  currency_code: string;
  country_code: string;
  is_active: boolean;
  notes: string | null;
}

export default function IncomeScreen() {
  const { user } = useAuth();
  const [sources, setSources] = useState<IncomeSource[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [name, setName] = useState('');
  const [type, setType] = useState<IncomeType>('salary');
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState<IncomeFrequency>('monthly');
  const [countryIdx, setCountryIdx] = useState(0);
  const [notes, setNotes] = useState('');

  const fetchIncome = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('income_sources')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    setSources(data ?? []);
  }, [user]);

  useEffect(() => {
    fetchIncome();
  }, [fetchIncome]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchIncome();
    setRefreshing(false);
  };

  const resetForm = () => {
    setName('');
    setType('salary');
    setAmount('');
    setFrequency('monthly');
    setCountryIdx(0);
    setNotes('');
  };

  const handleAdd = async () => {
    if (!user || !name || !amount) {
      Alert.alert('Error', 'Name and amount are required');
      return;
    }
    const country = COUNTRIES[countryIdx];
    const { error } = await supabase.from('income_sources').insert({
      user_id: user.id,
      name,
      type,
      amount: parseFloat(amount),
      frequency,
      currency_code: country.currency,
      country_code: country.code,
      is_active: true,
      notes: notes || null,
    });
    if (error) {
      Alert.alert('Error', error.message);
    } else {
      resetForm();
      setModalVisible(false);
      fetchIncome();
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Income Source', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await supabase.from('income_sources').delete().eq('id', id);
          fetchIncome();
        },
      },
    ]);
  };

  const formatCurrency = (amt: number, currency: string) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amt);

  const totalMonthly = sources
    .filter((s) => s.is_active)
    .reduce((sum, s) => {
      switch (s.frequency) {
        case 'monthly': return sum + s.amount;
        case 'biweekly': return sum + s.amount * 26 / 12;
        case 'weekly': return sum + s.amount * 52 / 12;
        case 'quarterly': return sum + s.amount / 3;
        case 'annually': return sum + s.amount / 12;
        case 'one_time': return sum;
        default: return sum + s.amount;
      }
    }, 0);

  const renderItem = ({ item }: { item: IncomeSource }) => (
    <TouchableOpacity style={styles.item} onLongPress={() => handleDelete(item.id)}>
      <View style={styles.itemHeader}>
        <View>
          <Text style={styles.itemName}>{item.name}</Text>
          <Text style={styles.metaText}>
            {item.type} · {item.frequency} · {item.country_code}
          </Text>
        </View>
        <View style={styles.itemRight}>
          <Text style={styles.itemValue}>
            {formatCurrency(item.amount, item.currency_code)}
          </Text>
          <View style={[styles.badge, item.is_active ? styles.badgeActive : styles.badgeInactive]}>
            <Text style={styles.badgeText}>{item.is_active ? 'Active' : 'Inactive'}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Est. Monthly Income</Text>
        <Text style={styles.totalValue}>{formatCurrency(totalMonthly, 'USD')}</Text>
      </View>

      <FlatList
        data={sources}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No income sources. Tap + to add one.</Text>
        }
        contentContainerStyle={sources.length === 0 ? styles.emptyContainer : undefined}
      />

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <ScrollView style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Add Income Source</Text>

          <Text style={styles.label}>Name *</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g. Primary Job" />

          <Text style={styles.label}>Type</Text>
          <View style={styles.chipRow}>
            {INCOME_TYPES.map((t) => (
              <TouchableOpacity
                key={t.value}
                style={[styles.chip, type === t.value && styles.chipActive]}
                onPress={() => setType(t.value)}>
                <Text style={[styles.chipText, type === t.value && styles.chipTextActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Amount *</Text>
          <TextInput style={styles.input} value={amount} onChangeText={setAmount} placeholder="e.g. 5000" keyboardType="decimal-pad" />

          <Text style={styles.label}>Frequency</Text>
          <View style={styles.chipRow}>
            {FREQUENCIES.map((f) => (
              <TouchableOpacity
                key={f.value}
                style={[styles.chip, frequency === f.value && styles.chipActive]}
                onPress={() => setFrequency(f.value)}>
                <Text style={[styles.chipText, frequency === f.value && styles.chipTextActive]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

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
  totalCard: { backgroundColor: '#2e7d32', margin: 16, borderRadius: 16, padding: 20, alignItems: 'center' },
  totalLabel: { color: '#c8e6c9', fontSize: 14, marginBottom: 4 },
  totalValue: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
  item: { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 12, borderRadius: 12, padding: 16 },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemName: { fontSize: 16, fontWeight: '600', color: '#333' },
  itemRight: { alignItems: 'flex-end' },
  itemValue: { fontSize: 16, fontWeight: '700', color: '#2e7d32' },
  metaText: { fontSize: 13, color: '#888', textTransform: 'capitalize', marginTop: 4 },
  badge: { marginTop: 4, paddingHorizontal: 10, paddingVertical: 2, borderRadius: 10 },
  badgeActive: { backgroundColor: '#e8f5e9' },
  badgeInactive: { backgroundColor: '#fce4ec' },
  badgeText: { fontSize: 11, fontWeight: '600', color: '#555' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 },
  emptyText: { color: '#999', fontSize: 16, textAlign: 'center' },
  fab: { position: 'absolute', right: 24, bottom: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: '#2e7d32', justifyContent: 'center', alignItems: 'center', elevation: 4 },
  fabText: { color: '#fff', fontSize: 28, fontWeight: '300', marginTop: -2 },
  modalContainer: { flex: 1, padding: 24, backgroundColor: '#f5f5f5' },
  modalTitle: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 20, marginTop: 12 },
  label: { fontSize: 14, fontWeight: '600', color: '#555', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: '#fff', borderRadius: 10, padding: 14, fontSize: 16, borderWidth: 1, borderColor: '#e0e0e0', color: '#333' },
  textArea: { height: 80, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#e8e8e8' },
  chipActive: { backgroundColor: '#2e7d32' },
  chipText: { fontSize: 13, color: '#555' },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  modalButtons: { flexDirection: 'row', gap: 12, marginTop: 24, marginBottom: 40 },
  cancelBtn: { flex: 1, padding: 16, borderRadius: 12, backgroundColor: '#e0e0e0', alignItems: 'center' },
  cancelBtnText: { fontSize: 16, color: '#555', fontWeight: '600' },
  saveBtn: { flex: 1, padding: 16, borderRadius: 12, backgroundColor: '#2e7d32', alignItems: 'center' },
  saveBtnText: { fontSize: 16, color: '#fff', fontWeight: '600' },
});
