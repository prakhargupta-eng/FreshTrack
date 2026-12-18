import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Camera, User, CheckCircle2 } from 'lucide-react-native';
import { BillScanResult, ScannedItem } from '../types/bill';
import { COLORS, APP_IDENTITY } from '../theme/theme';
import { billScannerService } from '../services/billScannerService';
import { CategoryIcon } from '../components/CategoryIcon';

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
    .filter(item => item.expiryDate !== 'No Expiry' && item.estimatedShelfLifeDays <= 7)
    .sort((a, b) => a.estimatedShelfLifeDays - b.estimatedShelfLifeDays);

  const urgentCount = items.filter(
    item => item.expiryDate !== 'No Expiry' && item.estimatedShelfLifeDays <= 3,
  ).length;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Brand Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.brandTitle}>{APP_IDENTITY.name}</Text>
          <Text style={styles.brandTagline}>{APP_IDENTITY.tagline}</Text>
        </View>
        <View style={styles.avatarCircle}>
          <User size={18} color={COLORS.primary} />
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Total Items</Text>
          <Text style={styles.statValue}>{items.length}</Text>
        </View>
        <View style={[styles.statCard, urgentCount > 0 && styles.statCardWarning]}>
          <Text style={styles.statLabel}>Expiring ≤ 3d</Text>
          <Text style={[styles.statValue, urgentCount > 0 && styles.statValueWarning]}>
            {urgentCount}
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Total Value</Text>
          <Text style={styles.statValue}>${(bill?.totalAmount || 0).toFixed(2)}</Text>
        </View>
      </View>

      {/* Quick Scan CTA */}
      <TouchableOpacity style={styles.scanCta} onPress={onNavigateToScan}>
        <Camera size={18} color="#FFFFFF" />
        <Text style={styles.scanCtaText}>Scan New Bill</Text>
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
          <CheckCircle2 size={28} color={COLORS.primary} />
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
              <CategoryIcon category={item.category} />
              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.name}
                </Text>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  brandTagline: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  avatarCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1FAE5',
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
    marginTop: 4,
  },
  statValueWarning: {
    color: COLORS.expiry.warning,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  scanCta: {
    flexDirection: 'row',
    backgroundColor: COLORS.accent,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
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
    gap: 6,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  emptySubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  itemInfo: {
    flex: 1,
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
