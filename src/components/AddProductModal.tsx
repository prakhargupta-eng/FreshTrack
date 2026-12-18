import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScannedItem, ProductCategory } from '../types/bill';
import { ocrLlmService } from '../services/ocrLlmService';

interface AddProductModalProps {
  visible: boolean;
  onClose: () => void;
  onAddProduct: (item: ScannedItem) => void;
  editingItem?: ScannedItem | null;
}

export const AddProductModal: React.FC<AddProductModalProps> = ({
  visible,
  onClose,
  onAddProduct,
  editingItem,
}) => {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<'manual' | 'barcode' | 'priceArray'>('manual');

  // Manual inputs
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Produce');

  // Barcode input
  const [barcode, setBarcode] = useState('');
  const [isBarcodeScanning, setIsBarcodeScanning] = useState(false);

  // Price array input
  const [priceArrayText, setPriceArrayText] = useState('2.99, 4.50, 1.99, 8.20');

  useEffect(() => {
    if (editingItem) {
      setActiveTab('manual');
      setName(editingItem.name);
      setPrice(String(editingItem.price));
      setCategory(editingItem.category);
    } else {
      setName('');
      setPrice('');
    }
  }, [editingItem, visible]);

  const categories: ProductCategory[] = [
    'Produce',
    'Dairy',
    'Bakery',
    'Meat & Seafood',
    'Beverages',
    'Pantry & Grocery',
    'Personal Care',
    'Household',
  ];

  const handleAddManual = () => {
    if (!name.trim()) return;

    const parsedPrice = parseFloat(price) || 0;
    const aiPrediction = ocrLlmService.categorizeAndPredictExpiry(name);

    const newItem: ScannedItem = {
      id: `manual-${Date.now()}`,
      name: name.trim(),
      category: category || aiPrediction.category || 'Pantry & Grocery',
      price: parsedPrice,
      quantity: 1,
      estimatedShelfLifeDays: aiPrediction.estimatedShelfLifeDays || 7,
      expiryDate: aiPrediction.expiryDate || new Date().toISOString().split('T')[0],
      expiryStatus: aiPrediction.expiryStatus || 'fresh',
      storageTip: aiPrediction.storageTip || 'Keep in cool storage.',
    };

    onAddProduct(newItem);
    resetAndClose();
  };

  const handleScanBarcode = async () => {
    if (!barcode.trim()) return;
    setIsBarcodeScanning(true);
    const item = await ocrLlmService.lookupBarcode(barcode);
    setIsBarcodeScanning(false);
    onAddProduct(item);
    resetAndClose();
  };

  const handleAddPriceArray = () => {
    const prices = priceArrayText
      .split(',')
      .map(p => parseFloat(p.trim()))
      .filter(p => !isNaN(p) && p > 0);

    prices.forEach((p, idx) => {
      const item: ScannedItem = {
        id: `array-${Date.now()}-${idx}`,
        name: `Item #${idx + 1} (Scan)`,
        category: 'Pantry & Grocery',
        price: p,
        quantity: 1,
        estimatedShelfLifeDays: 14,
        expiryDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
        expiryStatus: 'fresh',
        storageTip: 'Store in pantry.',
      };
      onAddProduct(item);
    });

    resetAndClose();
  };

  const resetAndClose = () => {
    setName('');
    setPrice('');
    setBarcode('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 20) }]}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>➕ Add Product Manually</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Mode Switcher */}
          <View style={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'manual' && styles.tabActive]}
              onPress={() => setActiveTab('manual')}
            >
              <Text style={[styles.tabText, activeTab === 'manual' && styles.tabTextActive]}>
                📝 Manual Form
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'barcode' && styles.tabActive]}
              onPress={() => setActiveTab('barcode')}
            >
              <Text style={[styles.tabText, activeTab === 'barcode' && styles.tabTextActive]}>
                📷 Barcode
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'priceArray' && styles.tabActive]}
              onPress={() => setActiveTab('priceArray')}
            >
              <Text style={[styles.tabText, activeTab === 'priceArray' && styles.tabTextActive]}>
                💲 Price Array
              </Text>
            </TouchableOpacity>
          </View>

          {/* Form 1: Manual */}
          {activeTab === 'manual' && (
            <ScrollView style={styles.formContainer}>
              <Text style={styles.label}>Product Name:</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Fresh Milk 1L, Organic Apples..."
                placeholderTextColor="#6E6E80"
                value={name}
                onChangeText={setName}
              />

              <Text style={styles.label}>Price ($):</Text>
              <TextInput
                style={styles.input}
                placeholder="0.00"
                placeholderTextColor="#6E6E80"
                keyboardType="decimal-pad"
                value={price}
                onChangeText={setPrice}
              />

              <Text style={styles.label}>Select Category:</Text>
              <View style={styles.categoryGrid}>
                {categories.map((cat, i) => (
                  <TouchableOpacity
                    key={i}
                    style={[
                      styles.categoryChip,
                      category === cat && styles.categoryChipActive,
                    ]}
                    onPress={() => setCategory(cat)}
                  >
                    <Text
                      style={[
                        styles.categoryChipText,
                        category === cat && styles.categoryChipTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity style={styles.submitButton} onPress={handleAddManual}>
                <Text style={styles.submitButtonText}>Add Product to Bill</Text>
              </TouchableOpacity>
            </ScrollView>
          )}

          {/* Form 2: Barcode */}
          {activeTab === 'barcode' && (
            <View style={styles.formContainer}>
              <Text style={styles.label}>Scan or Enter Barcode Number:</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 890123456789"
                placeholderTextColor="#6E6E80"
                keyboardType="number-pad"
                value={barcode}
                onChangeText={setBarcode}
              />

              <TouchableOpacity style={styles.submitButton} onPress={handleScanBarcode}>
                <Text style={styles.submitButtonText}>
                  {isBarcodeScanning ? 'Scanning...' : '📷 Simulate Barcode Scan'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Form 3: Price Array */}
          {activeTab === 'priceArray' && (
            <View style={styles.formContainer}>
              <Text style={styles.label}>Comma-Separated Price Array:</Text>
              <TextInput
                style={[styles.input, styles.multilineInput]}
                multiline
                placeholder="e.g. 3.99, 1.49, 5.20"
                placeholderTextColor="#6E6E80"
                value={priceArrayText}
                onChangeText={setPriceArrayText}
              />
              <Text style={styles.hint}>
                Parses multiple prices from receipt lines and categorizes them automatically.
              </Text>

              <TouchableOpacity style={styles.submitButton} onPress={handleAddPriceArray}>
                <Text style={styles.submitButtonText}>Import Price Array</Text>
              </TouchableOpacity>
            </View>
          )}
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
  container: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    color: '#1F2937',
    fontSize: 18,
    fontWeight: 'bold',
  },
  closeButton: {
    color: '#6B7280',
    fontSize: 22,
    paddingHorizontal: 8,
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    padding: 4,
    marginBottom: 14,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: '#2E9E5B',
  },
  tabText: {
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  formContainer: {
    paddingVertical: 4,
  },
  label: {
    color: '#374151',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    color: '#1F2937',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  multilineInput: {
    height: 70,
    textAlignVertical: 'top',
  },
  hint: {
    color: '#6B7280',
    fontSize: 12,
    marginTop: 4,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginVertical: 8,
  },
  categoryChip: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  categoryChipActive: {
    backgroundColor: '#2E9E5B',
    borderColor: '#2E9E5B',
  },
  categoryChipText: {
    color: '#4B5563',
    fontSize: 11,
  },
  categoryChipTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: '#2E9E5B',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 12,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
