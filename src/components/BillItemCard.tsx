import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Pencil, Trash2 } from 'lucide-react-native';
import { ScannedItem } from '../types/bill';
import { billScannerService } from '../services/billScannerService';
import { CategoryIcon } from './CategoryIcon';

interface BillItemCardProps {
  item: ScannedItem;
  onPress?: (item: ScannedItem) => void;
  onEdit?: (item: ScannedItem) => void;
  onDelete?: (itemId: string) => void;
}

export const BillItemCard: React.FC<BillItemCardProps> = ({ item, onPress, onEdit, onDelete }) => {
  const categoryColor = billScannerService.getCategoryColor(item.category);
  const expiryColor = billScannerService.getExpiryColor(item.expiryStatus);

  return (
    <TouchableOpacity
      activeOpacity={onPress ? 0.8 : 1}
      onPress={() => onPress?.(item)}
      style={styles.card}
    >
      <View style={styles.topRow}>
        <CategoryIcon category={item.category} />
        <View style={styles.nameContainer}>
          <Text style={styles.name}>{item.name}</Text>
          <View style={[styles.categoryBadge, { backgroundColor: categoryColor + '20', borderColor: categoryColor }]}>
            <Text style={[styles.categoryText, { color: categoryColor }]}>{item.category}</Text>
          </View>
        </View>
        <Text style={styles.price}>${(item.price * item.quantity).toFixed(2)}</Text>
      </View>

      <View style={styles.middleRow}>
        <View style={styles.expiryBadge}>
          <View style={[styles.dot, { backgroundColor: expiryColor }]} />
          <Text style={styles.expiryText}>
            {item.expiryDate === 'No Expiry'
              ? 'No Expiry'
              : `Expires: ${item.expiryDate} (${item.estimatedShelfLifeDays} days left)`}
          </Text>
        </View>
      </View>

      {item.storageTip && (
        <View style={styles.tipBox}>
          <Text style={styles.tipLabel}>💡 Storage Tip:</Text>
          <Text style={styles.tipText}>{item.storageTip}</Text>
        </View>
      )}

      {(onEdit || onDelete) && (
        <View style={styles.actionsRow}>
          {onEdit && (
            <TouchableOpacity style={styles.editBtn} onPress={() => onEdit(item)}>
              <Pencil size={13} color="#4B5563" />
              <Text style={styles.editBtnText}>Edit</Text>
            </TouchableOpacity>
          )}
          {onDelete && (
            <TouchableOpacity style={styles.deleteBtn} onPress={() => onDelete(item.id)}>
              <Trash2 size={13} color="#EF4444" />
              <Text style={styles.deleteBtnText}>Delete</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginVertical: 6,
    marginHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  nameContainer: {
    flex: 1,
    marginRight: 6,
  },
  name: {
    color: '#1F2937',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '700',
  },
  price: {
    color: '#2E9E5B',
    fontSize: 18,
    fontWeight: 'bold',
  },
  middleRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  expiryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 6,
  },
  expiryText: {
    color: '#374151',
    fontSize: 12,
    fontWeight: '500',
  },
  tipBox: {
    marginTop: 10,
    backgroundColor: '#ECFDF5',
    padding: 8,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#2E9E5B',
  },
  tipLabel: {
    color: '#1F7A44',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 2,
  },
  tipText: {
    color: '#374151',
    fontSize: 12,
    lineHeight: 16,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 10,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  editBtnText: {
    color: '#1F2937',
    fontSize: 12,
    fontWeight: '600',
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  deleteBtnText: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: '600',
  },
});
