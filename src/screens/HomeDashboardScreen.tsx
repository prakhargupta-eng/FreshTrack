import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { BillScanResult, ScannedItem } from '../types/bill';
import { COLORS, APP_IDENTITY } from '../theme/theme';
import { billScannerService } from '../services/billScannerService';

interface HomeDashboardScreenProps {
  bill: BillScanResult | null;
  onNavigateToScan: () => void;
  onNavigateToAlerts: () => void;
}

export const HomeDashboardScreen: React.FC<HomeDashboardScreenProps> = ({
  bill,
  onNavigateToScan,
  onNavigateToAlerts,
}) => {
  const items: ScannedItem[] = bill?.items || [];
  const expiringSoon = [...items]
    .filter(item => item.estimatedShelfLifeDays <= 7)
    .sort((a, b) => a.estimatedShelfLifeDays - b.estimatedShelfLifeDays);

  const urgentCount = items.filter(item => item.estimatedShelfLifeDays <= 3).length;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Brand Header */}
      <View style={styles.header}>
        <Text style={styles.brandTitle}>{APP_IDENTITY.name}</Text>
        <Text style={styles.brandTagline}>{APP_IDENTITY.tagline}</Text>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{items.length}</Text>
          <Text style={styles.statLabel}>Total Items</Text>
        </View>
        <View style={[styles.statCard, urgentCount > 0 && styles.statCardWarning]}>
          <Text style={[styles.statValue, urgentCount > 0 && styles.statValueWarning]}>
            {urgentCount}
          </Text>
          <Text style={styles.statLabel}>Expiring ≤ 3d</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>${(bill?.totalAmount || 0).toFixed(2)}</Text>
          <Text style={styles.statLabel}>Total Value</Text>
        </View>
      </View>

      {/* Quick Scan CTA */}
      <TouchableOpacity style={styles.scanCta} onPress={onNavigateToScan}>
        <Text style={styles.scanCtaText}>📷 Scan New Bill</Text>
      </TouchableOpacity>

      {/* Expiring This Week */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Expiring This Week</Text>
        {expiringSoon.length > 0 && (
          <TouchableOpacity onPress={onNavigateToAlerts}>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        )}
      </View>

      {expiringSoon.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>All Clear!</Text>
          <Text style={styles.emptySubtitle}>
            No items expiring within 7 days. Scan a grocery bill to start tracking.
          </Text>
        </View>
      ) : (
        expiringSoon.slice(0, 5).map(item => {
          const badgeColor = billScannerService.getExpiryColor(item.expiryStatus);
          return (
            <View key={item.id} style={styles.itemRow}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemMeta}>
                  {item.category} • Expires {item.expiryDate}
                </Text>
              </View>
              <View style={[styles.daysBadge, { backgroundColor: badgeColor + '20' }]}>
                <Text style={[styles.daysBadgeText, { color: badgeColor }]}>
                  {item.estimatedShelfLifeDays}d left
                </Text>
              </View>
            </View>
          );
        })
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 16,
  },
  brandTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  brandTagline: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statCardWarning: {
    borderColor: COLORS.expiry.warning,
    backgroundColor: '#FFFBEB',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  statValueWarning: {
    color: COLORS.expiry.warning,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  scanCta: {
    backgroundColor: COLORS.accent,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  scanCtaText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  itemInfo: {
    flex: 1,
    paddingRight: 8,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  itemMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  daysBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  daysBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
});
