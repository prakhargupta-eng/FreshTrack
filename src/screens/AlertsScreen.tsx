import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { BillScanResult, ScannedItem } from '../types/bill';
import { COLORS } from '../theme/theme';
import { billScannerService } from '../services/billScannerService';

interface AlertsScreenProps {
  bill: BillScanResult | null;
}

export const AlertsScreen: React.FC<AlertsScreenProps> = ({ bill }) => {
  const sortedItems: ScannedItem[] = [...(bill?.items || [])].sort(
    (a, b) => a.estimatedShelfLifeDays - b.estimatedShelfLifeDays,
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Expiry Alerts</Text>
        <Text style={styles.headerSubtitle}>Sorted by days remaining</Text>
      </View>

      {sortedItems.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No Expiry Alerts</Text>
          <Text style={styles.emptySubtitle}>
            Scan a bill to track product expiry dates and receive reminders.
          </Text>
        </View>
      ) : (
        <FlatList
          data={sortedItems}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const statusColor = billScannerService.getExpiryColor(item.expiryStatus);
            return (
              <View style={styles.alertCard}>
                <View style={[styles.statusStripe, { backgroundColor: statusColor }]} />
                <View style={styles.cardBody}>
                  <View style={styles.topRow}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={[styles.daysLeft, { color: statusColor }]}>
                      {item.estimatedShelfLifeDays}d left
                    </Text>
                  </View>
                  <Text style={styles.metaText}>
                    {item.category} • Expires {item.expiryDate}
                  </Text>
                  {item.storageTip && (
                    <Text style={styles.tipText}>{item.storageTip}</Text>
                  )}
                </View>
              </View>
            );
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  listContent: {
    padding: 14,
  },
  alertCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  statusStripe: {
    width: 5,
  },
  cardBody: {
    flex: 1,
    padding: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    flex: 1,
    paddingRight: 8,
  },
  daysLeft: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  tipText: {
    fontSize: 11,
    color: COLORS.primaryDark,
    marginTop: 6,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
