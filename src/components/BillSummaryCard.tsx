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
    backgroundColor: '#1E1E2E',
    marginHorizontal: 14,
    marginTop: 12,
    marginBottom: 6,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#3E3E52',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  storeName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  date: {
    color: '#A0A0B0',
    fontSize: 12,
    marginTop: 2,
  },
  totalBox: {
    alignItems: 'flex-end',
  },
  totalLabel: {
    color: '#A0A0B0',
    fontSize: 11,
    textTransform: 'uppercase',
  },
  totalAmount: {
    color: '#2ECC71',
    fontSize: 22,
    fontWeight: '800',
  },
  alertBox: {
    marginTop: 12,
    backgroundColor: '#3D2A10',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#F1C40F',
  },
  alertText: {
    color: '#F1C40F',
    fontSize: 12,
    fontWeight: '600',
  },
});
