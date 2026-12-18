import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ScannedItem } from '../types/bill';
import { COLORS } from '../theme/theme';
import { billScannerService } from '../services/billScannerService';

interface ProductDetailModalProps {
  visible: boolean;
  item: ScannedItem | null;
  purchaseDate?: string;
  onClose: () => void;
  onMarkUsed: (itemId: string) => void;
  onMarkWasted: (itemId: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  visible,
  item,
  purchaseDate,
  onClose,
  onMarkUsed,
  onMarkWasted,
}) => {
  if (!item) {
    return null;
  }

  const categoryColor = billScannerService.getCategoryColor(item.category);
  const expiryColor = billScannerService.getExpiryColor(item.expiryStatus);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title} numberOfLines={2}>
              {item.name}
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.badge, { backgroundColor: categoryColor + '20' }]}>
            <Text style={[styles.badgeText, { color: categoryColor }]}>{item.category}</Text>
          </View>

          <View style={styles.infoGrid}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Purchase Date</Text>
              <Text style={styles.infoValue}>{purchaseDate || 'Today'}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Price × Qty</Text>
              <Text style={styles.infoValue}>
                ${item.price.toFixed(2)} × {item.quantity} = ${(item.price * item.quantity).toFixed(2)}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Expiry Date</Text>
              <Text style={[styles.infoValue, { color: expiryColor }]}>
                {item.expiryDate === 'No Expiry'
                  ? 'No Expiry'
                  : `${item.expiryDate} (${item.estimatedShelfLifeDays}d left)`}
              </Text>
            </View>
          </View>

          {item.storageTip && (
            <View style={styles.tipBox}>
              <Text style={styles.tipTitle}>Storage Tip</Text>
              <Text style={styles.tipText}>{item.storageTip}</Text>
            </View>
          )}

          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.usedButton}
              onPress={() => onMarkUsed(item.id)}
            >
              <Text style={styles.actionText}>Mark as Used</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.wastedButton}
              onPress={() => onMarkWasted(item.id)}
            >
              <Text style={styles.actionText}>Mark as Wasted</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    flex: 1,
    paddingRight: 12,
  },
  closeBtn: {
    padding: 4,
  },
  closeText: {
    fontSize: 18,
    color: COLORS.textSecondary,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 14,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  infoGrid: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 12,
    gap: 8,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  tipBox: {
    backgroundColor: '#FEF9C3',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  tipTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#92400E',
    marginBottom: 2,
  },
  tipText: {
    fontSize: 12,
    color: '#78350F',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  usedButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  wastedButton: {
    flex: 1,
    backgroundColor: COLORS.expiry.expired,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
