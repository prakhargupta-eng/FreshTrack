import React from 'react';
import { View, Text, StyleSheet, FlatList, ScrollView } from 'react-native';
import { BellOff } from 'lucide-react-native';
import { BillScanResult, ScannedItem } from '../types/bill';
import { COLORS } from '../theme/theme';
import { billScannerService } from '../services/billScannerService';
import { CategoryIcon } from '../components/CategoryIcon';

interface AlertsScreenProps {
  bill: BillScanResult | null;
}

export const AlertsScreen: React.FC<AlertsScreenProps> = ({ bill }) => {
  const sortedItems: ScannedItem[] = [...(bill?.items || [])]
    .filter(item => item.expiryDate !== 'No Expiry')
    .sort((a, b) => a.estimatedShelfLifeDays - b.estimatedShelfLifeDays);

  const topUrgent = sortedItems.slice(0, 4);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Expiry Alerts</Text>
        <Text style={styles.headerSubtitle}>Sorted by days remaining</Text>
      </View>

      {sortedItems.length === 0 ? (
        <View style={styles.emptyState}>
          <BellOff size={36} color={COLORS.textSecondary} />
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
          ListHeaderComponent={
            topUrgent.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.urgentRow}
              >
                {topUrgent.map(item => {
                  const statusColor = billScannerService.getExpiryColor(item.expiryStatus);
                  return (
                    <View key={`top-${item.id}`} style={styles.urgentCard}>
                      <CategoryIcon category={item.category} size={18} />
                      <Text style={styles.urgentName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <View style={[styles.urgentPill, { backgroundColor: statusColor + '20' }]}>
                        <Text style={[styles.urgentPillText, { color: statusColor }]}>
                          {item.estimatedShelfLifeDays <= 0
                            ? 'Today'
                            : `${item.estimatedShelfLifeDays}d left`}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </ScrollView>
            ) : null
          }
          renderItem={({ item }) => {
            const statusColor = billScannerService.getExpiryColor(item.expiryStatus);
            return (
              <View style={styles.alertCard}>
                <CategoryIcon category={item.category} />
                <View style={styles.cardBody}>
                  <View style={styles.topRow}>
                    <Text style={styles.itemName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <View style={[styles.daysPill, { backgroundColor: statusColor + '20' }]}>
                      <Text style={[styles.daysLeft, { color: statusColor }]}>
                        {item.estimatedShelfLifeDays}d left
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.metaText}>
                    {item.category} • Expires {item.expiryDate}
                  </Text>
                  {item.storageTip && (
                    <Text style={styles.tipText} numberOfLines={1}>
                      {item.storageTip}
                    </Text>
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
  urgentRow: {
    gap: 10,
    paddingBottom: 14,
  },
  urgentCard: {
    width: 118,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    gap: 6,
  },
  urgentName: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  urgentPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  urgentPillText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginBottom: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  cardBody: {
    flex: 1,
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
  daysPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  daysLeft: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 3,
  },
  tipText: {
    fontSize: 11,
    color: COLORS.primaryDark,
    marginTop: 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
