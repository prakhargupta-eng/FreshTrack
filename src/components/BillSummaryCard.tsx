import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BillScanResult } from '../types/bill';

interface BillSummaryCardProps {
  bill: BillScanResult;
}

export const BillSummaryCard: React.FC<BillSummaryCardProps> = ({ bill }) => {
  const warningCount = bill.items.filter(i => i.expiryStatus === 'warning').length;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.storeName}>{bill.storeName}</Text>
          <Text style={styles.date}>{bill.date} • {bill.itemCount} Items Detected</Text>
        </View>
        <View style={styles.totalBox}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalAmount}>${bill.totalAmount.toFixed(2)}</Text>
        </View>
      </View>

      {warningCount > 0 && (
        <View style={styles.alertBox}>
          <Text style={styles.alertText}>
            ⚠️ {warningCount} item(s) expiring within 5 days! Check expiry dates below.
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 14,
    marginTop: 12,
    marginBottom: 6,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  storeName: {
    color: '#1F2937',
    fontSize: 18,
    fontWeight: 'bold',
  },
  date: {
    color: '#6B7280',
    fontSize: 12,
    marginTop: 2,
  },
  totalBox: {
    alignItems: 'flex-end',
  },
  totalLabel: {
    color: '#6B7280',
    fontSize: 11,
    textTransform: 'uppercase',
  },
  totalAmount: {
    color: '#2E9E5B',
    fontSize: 22,
    fontWeight: '800',
  },
  alertBox: {
    marginTop: 12,
    backgroundColor: '#FFFBEB',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  alertText: {
    color: '#B45309',
    fontSize: 12,
    fontWeight: '600',
  },
});
