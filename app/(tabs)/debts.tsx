import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import type { DebtCategory } from '@/types/database';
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

const DEBT_CATEGORIES: { label: string; value: DebtCategory }[] = [
  { label: 'Credit Card', value: 'credit_card' },
  { label: 'Mortgage', value: 'mortgage' },
  { label: 'Auto Loan', value: 'auto_loan' },
  { label: 'Student Loan', value: 'student_loan' },
  { label: 'Personal Loan', value: 'personal_loan' },
  { label: 'Other', value: 'other' },
];

const COUNTRIES = [
  { label: 'United States', code: 'US', currency: 'USD' },
  { label: 'India', code: 'IN', currency: 'INR' },
  { label: 'United Kingdom', code: 'GB', currency: 'GBP' },
  { label: 'Canada', code: 'CA', currency: 'CAD' },
  { label: 'Australia', code: 'AU', currency: 'AUD' },
];

interface Debt {
  id: string;
  name: string;
  category: string;
  principal: number;
  outstanding_balance: number;
  interest_rate: number;
  currency_code: string;
  country_code: string;
  due_date: string | null;
  notes: string | null;
}

export default function DebtsScreen() {
  const { user } = useAuth();
  const [debts, setDebts] = useState<Debt[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<DebtCategory>('credit_card');
  const [principal, setPrincipal] = useState('');
  const [balance, setBalance] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [countryIdx, setCountryIdx] = useState(0);
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');

  const fetchDebts = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('debts')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    setDebts(data ?? []);
  }, [user]);

  useEffect(() => {
    fetchDebts();
  }, [fetchDebts]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDebts();
    setRefreshing(false);
  };

  const resetForm = () => {
    setName('');
    setCategory('credit_card');
    setPrincipal('');
    setBalance('');
    setInterestRate('');
    setCountryIdx(0);
    setDueDate('');
    setNotes('');
  };

  const handleAdd = async () => {
    if (!user || !name || !balance) {
      Alert.alert('Error', 'Name and outstanding balance are required');
      return;
    }
    const country = COUNTRIES[countryIdx];
    const { error } = await supabase.from('debts').insert({
      user_id: user.id,
      name,
      category,
      principal: principal ? parseFloat(principal) : parseFloat(balance),
      outstanding_balance: parseFloat(balance),
      interest_rate: interestRate ? parseFloat(interestRate) : 0,
      currency_code: country.currency,
      country_code: country.code,
      due_date: dueDate || null,
      notes: notes || null,
    });
    if (error) {
      Alert.alert('Error', error.message);
    } else {
      resetForm();
      setModalVisible(false);
      fetchDebts();
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Debt', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await supabase.from('debts').delete().eq('id', id);
          fetchDebts();
        },
      },
    ]);
  };

  const formatCurrency = (amount: number, currency: string) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);

  const totalDebt = debts.reduce((sum, d) => sum + d.outstanding_balance, 0);

  const renderItem = ({ item }: { item: Debt }) => (
    <TouchableOpacity style={styles.item} onLongPress={() => handleDelete(item.id)}>
      <View style={styles.itemHeader}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemValue}>
          {formatCurrency(item.outstanding_balance, item.currency_code)}
        </Text>
      </View>
      <View style={styles.itemMeta}>
        <Text style={styles.metaText}>
          {item.category.replace('_', ' ')} · {item.country_code}
        </Text>
        <Text style={styles.metaText}>{item.interest_rate}% APR</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Total Outstanding Debt</Text>
        <Text style={styles.totalValue}>{formatCurrency(totalDebt, 'USD')}</Text>
      </View>

      <FlatList
        data={debts}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No debts recorded. Tap + to add one.</Text>
        }
        contentContainerStyle={debts.length === 0 ? styles.emptyContainer : undefined}
      />

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <ScrollView style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Add Debt</Text>

          <Text style={styles.label}>Name *</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g. Chase Sapphire" />

          <Text style={styles.label}>Category</Text>
          <View style={styles.chipRow}>
            {DEBT_CATEGORIES.map((c) => (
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

          <Text style={styles.label}>Outstanding Balance *</Text>
          <TextInput style={styles.input} value={balance} onChangeText={setBalance} placeholder="e.g. 5000" keyboardType="decimal-pad" />

          <Text style={styles.label}>Original Principal</Text>
          <TextInput style={styles.input} value={principal} onChangeText={setPrincipal} placeholder="e.g. 10000" keyboardType="decimal-pad" />

          <Text style={styles.label}>Interest Rate (%)</Text>
          <TextInput style={styles.input} value={interestRate} onChangeText={setInterestRate} placeholder="e.g. 18.99" keyboardType="decimal-pad" />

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

          <Text style={styles.label}>Due Date (YYYY-MM-DD)</Text>
          <TextInput style={styles.input} value={dueDate} onChangeText={setDueDate} placeholder="e.g. 2026-12-01" />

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
  totalCard: { backgroundColor: '#c62828', margin: 16, borderRadius: 16, padding: 20, alignItems: 'center' },
  totalLabel: { color: '#ffcdd2', fontSize: 14, marginBottom: 4 },
  totalValue: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
  item: { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 12, borderRadius: 12, padding: 16 },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  itemName: { fontSize: 16, fontWeight: '600', color: '#333' },
  itemValue: { fontSize: 16, fontWeight: '700', color: '#c62828' },
  itemMeta: { flexDirection: 'row', justifyContent: 'space-between' },
  metaText: { fontSize: 13, color: '#888', textTransform: 'capitalize' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 },
  emptyText: { color: '#999', fontSize: 16, textAlign: 'center' },
  fab: { position: 'absolute', right: 24, bottom: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: '#c62828', justifyContent: 'center', alignItems: 'center', elevation: 4 },
  fabText: { color: '#fff', fontSize: 28, fontWeight: '300', marginTop: -2 },
  modalContainer: { flex: 1, padding: 24, backgroundColor: '#f5f5f5' },
  modalTitle: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 20, marginTop: 12 },
  label: { fontSize: 14, fontWeight: '600', color: '#555', marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: '#fff', borderRadius: 10, padding: 14, fontSize: 16, borderWidth: 1, borderColor: '#e0e0e0', color: '#333' },
  textArea: { height: 80, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#e8e8e8' },
  chipActive: { backgroundColor: '#c62828' },
  chipText: { fontSize: 13, color: '#555' },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  modalButtons: { flexDirection: 'row', gap: 12, marginTop: 24, marginBottom: 40 },
  cancelBtn: { flex: 1, padding: 16, borderRadius: 12, backgroundColor: '#e0e0e0', alignItems: 'center' },
  cancelBtnText: { fontSize: 16, color: '#555', fontWeight: '600' },
  saveBtn: { flex: 1, padding: 16, borderRadius: 12, backgroundColor: '#c62828', alignItems: 'center' },
  saveBtnText: { fontSize: 16, color: '#fff', fontWeight: '600' },
});
