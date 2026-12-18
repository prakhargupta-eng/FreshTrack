import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  ScrollView,
  Image,
  Alert,
  PermissionsAndroid,
  Platform,
  TextInput,
} from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { Camera, Image as ImageIcon, ShoppingCart, Plus, Search, Check } from 'lucide-react-native';
import { BillScanResult, ScannedItem } from '../types/bill';
import { billScannerService } from '../services/billScannerService';
import { notificationService } from '../services/notificationService';
import { storageService } from '../services/storageService';
import { BillItemCard } from '../components/BillItemCard';
import { BillSummaryCard } from '../components/BillSummaryCard';
import { AddProductModal } from '../components/AddProductModal';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { CategoryIcon } from '../components/CategoryIcon';

interface BillScannerScreenProps {
  mode?: 'scan' | 'items';
}

export const BillScannerScreen: React.FC<BillScannerScreenProps> = ({ mode = 'scan' }) => {
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scannedBill, setScannedBill] = useState<BillScanResult | null>(null);
  const [pendingScan, setPendingScan] = useState<BillScanResult | null>(null);
  const [capturedImageUri, setCapturedImageUri] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<ScannedItem | null>(null);
  const [detailItem, setDetailItem] = useState<ScannedItem | null>(null);
  const [showAiInfo, setShowAiInfo] = useState<boolean>(false);

  useEffect(() => {
    const saved = storageService.loadBill();
    if (saved) {
      setScannedBill(saved);
    }
  }, []);

  useEffect(() => {
    storageService.saveBill(scannedBill);
  }, [scannedBill]);

  const categories: string[] = [
    'All',
    'Produce',
    'Dairy',
    'Bakery',
    'Meat & Seafood',
    'Beverages',
    'Pantry & Grocery',
  ];

  const processImageUri = async (uri: string) => {
    setCapturedImageUri(uri);
    setIsScanning(true);
    try {
      const result = await billScannerService.scanBillImage(uri);
      setPendingScan(result);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Could not read this document. Please scan a valid bill or receipt.';
      Alert.alert('Invalid Document / Scan Failed', message);
    } finally {
      setIsScanning(false);
    }
  };

  const handleScanSingleProduct = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission',
          message: 'FreshTrack needs camera access to scan products.',
          buttonPositive: 'Allow',
          buttonNegative: 'Cancel',
        },
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        Alert.alert('Permission Denied', 'Camera permission is required to scan products.');
        return;
      }
    }

    const response = await launchCamera({
      mediaType: 'photo',
      saveToPhotos: false,
      quality: 0.9,
    });

    if (response.didCancel || !response.assets?.[0]?.uri) {
      return;
    }

    const uri = response.assets[0].uri;
    setCapturedImageUri(uri);
    setIsScanning(true);

    try {
      const result = await billScannerService.scanBillImage(uri);
      const firstItem = result.items[0];
      if (!firstItem) {
        Alert.alert('No Product Found', 'Could not detect a product label or price.');
        return;
      }

      setPendingScan(prev => {
        const existingItems = prev ? [...prev.items] : [];
        const normalized = firstItem.name.trim().toLowerCase();
        const idx = existingItems.findIndex(i => i.name.trim().toLowerCase() === normalized);
        if (idx >= 0) {
          existingItems[idx] = {
            ...existingItems[idx],
            quantity: existingItems[idx].quantity + firstItem.quantity,
          };
        } else {
          existingItems.unshift(firstItem);
        }
        const total = existingItems.reduce((acc, i) => acc + i.price * i.quantity, 0);
        return {
          id: prev?.id || `cart-${Date.now()}`,
          storeName: '1-by-1 Checkout Scan',
          date: new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }),
          totalAmount: Number(total.toFixed(2)),
          itemCount: existingItems.length,
          items: existingItems,
          imageUri: uri,
        };
      });

      Alert.alert('Item Added to Cart', `Scanned "${firstItem.name}". Tap "Scan Next" to continue.`, [
        { text: 'Done', style: 'cancel' },
        { text: 'Scan Next', onPress: handleScanSingleProduct },
      ]);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not scan product. Try again.';
      Alert.alert('Scan Failed', message);
    } finally {
      setIsScanning(false);
    }
  };

  const handleCaptureCameraPhoto = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission',
          message: 'offlineBot needs camera access to scan your bills.',
          buttonPositive: 'Allow',
          buttonNegative: 'Cancel',
        },
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        Alert.alert('Permission Denied', 'Camera permission is required to scan bills.');
        return;
      }
    }

    const response = await launchCamera({
      mediaType: 'photo',
      saveToPhotos: false,
      quality: 0.9,
    });

    if (response.didCancel) {
      return;
    }
    if (response.errorCode) {
      Alert.alert('Camera Error', response.errorMessage || 'Unable to open camera.');
      return;
    }
    const uri = response.assets?.[0]?.uri;
    if (uri) {
      await processImageUri(uri);
    }
  };

  const handlePickGalleryPhoto = async () => {
    const response = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.9,
    });

    if (response.didCancel) {
      return;
    }
    if (response.errorCode) {
      Alert.alert('Gallery Error', response.errorMessage || 'Unable to pick photo.');
      return;
    }
    const uri = response.assets?.[0]?.uri;
    if (uri) {
      await processImageUri(uri);
    }
  };

  const handleConfirmAddToMainTable = async () => {
    if (!pendingScan) {
      return;
    }

    const existingNames = new Set(
      (scannedBill?.items || []).map(i => i.name.trim().toLowerCase()),
    );
    const duplicateNames = pendingScan.items
      .filter(i => existingNames.has(i.name.trim().toLowerCase()))
      .map(i => i.name);

    if (duplicateNames.length > 0) {
      Alert.alert(
        'Duplicate Item',
        `Already in Main Table: ${duplicateNames.slice(0, 3).join(', ')}${
          duplicateNames.length > 3 ? ` (+${duplicateNames.length - 3} more)` : ''
        }`,
      );
      return;
    }

    const mergedItems = [...pendingScan.items, ...(scannedBill?.items || [])];
    const newTotal = mergedItems.reduce((acc, i) => acc + i.price * i.quantity, 0);

    setScannedBill({
      id: scannedBill?.id || pendingScan.id,
      storeName: pendingScan.storeName,
      date: pendingScan.date,
      totalAmount: Number(newTotal.toFixed(2)),
      itemCount: mergedItems.length,
      items: mergedItems,
      imageUri: pendingScan.imageUri,
    });

    try {
      await notificationService.scheduleExpiryNotifications(pendingScan.items);
    } catch (err) {
      console.warn('Notification scheduling skipped:', err);
    }

    setPendingScan(null);
    Alert.alert('Added to Main Table', `${pendingScan.items.length} item(s) added. Local reminder scheduled.`);
  };

  const handleDiscardPendingScan = () => {
    setPendingScan(null);
  };

  const handleEditItem = (item: ScannedItem) => {
    setEditingItem(item);
    setIsAddModalOpen(true);
  };

  const handleDeleteItem = (itemId: string) => {
    if (!scannedBill) {
      return;
    }
    const targetItem = scannedBill.items.find(i => i.id === itemId);
    Alert.alert(
      'Delete Product',
      `Are you sure you want to delete "${targetItem?.name || 'this item'}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const updatedItems = scannedBill.items.filter(i => i.id !== itemId);
            if (updatedItems.length === 0) {
              setScannedBill(null);
              return;
            }
            const newTotal = updatedItems.reduce((acc, i) => acc + i.price * i.quantity, 0);
            setScannedBill({
              ...scannedBill,
              totalAmount: Number(newTotal.toFixed(2)),
              itemCount: updatedItems.length,
              items: updatedItems,
            });
          },
        },
      ],
    );
  };

  const handleAddProduct = (newItem: ScannedItem) => {
    if (editingItem && scannedBill) {
      const updatedItems = scannedBill.items.map(i =>
        i.id === editingItem.id ? { ...newItem, id: editingItem.id } : i,
      );
      const newTotal = updatedItems.reduce((acc, i) => acc + i.price * i.quantity, 0);
      setScannedBill({
        ...scannedBill,
        totalAmount: Number(newTotal.toFixed(2)),
        itemCount: updatedItems.length,
        items: updatedItems,
      });
      setEditingItem(null);
      return;
    }

    if (!scannedBill) {
      setScannedBill({
        id: `bill-${Date.now()}`,
        storeName: 'Manual Entry / Barcode Store',
        date: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        totalAmount: newItem.price * newItem.quantity,
        itemCount: 1,
        items: [newItem],
      });
    } else {
      const normalized = newItem.name.trim().toLowerCase();
      const isDuplicate = scannedBill.items.some(
        i => i.name.trim().toLowerCase() === normalized,
      );
      if (isDuplicate) {
        Alert.alert('Duplicate Item', `"${newItem.name}" is already in your Main Table.`);
        return;
      }
      const updatedItems = [newItem, ...scannedBill.items];
      const newTotal = updatedItems.reduce((acc, i) => acc + i.price * i.quantity, 0);
      setScannedBill({
        ...scannedBill,
        totalAmount: Number(newTotal.toFixed(2)),
        itemCount: updatedItems.length,
        items: updatedItems,
      });
    }
  };

  const filteredItems = scannedBill
    ? scannedBill.items.filter(item => {
        const matchesCategory =
          selectedCategory === 'All' || item.category === selectedCategory;
        const matchesSearch =
          !searchQuery.trim() ||
          item.name.toLowerCase().includes(searchQuery.trim().toLowerCase());
        return matchesCategory && matchesSearch;
      })
    : [];

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>
              {mode === 'scan' ? 'Scan Receipt' : 'My Items'}
            </Text>
            <Text style={styles.headerSubtitle}>FreshTrack • 100% Offline OCR</Text>
          </View>
          {mode === 'scan' ? (
            <TouchableOpacity style={styles.aiInfoBadge} onPress={() => setShowAiInfo(!showAiInfo)}>
              <Text style={styles.aiInfoBadgeText}>AI Models</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.aiInfoBadge} onPress={() => setIsAddModalOpen(true)}>
              <Text style={styles.aiInfoBadgeText}>+ Add Item</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* AI Model Architecture Info Drawer */}
      {mode === 'scan' && showAiInfo && (
        <View style={styles.aiInfoBox}>
          <Text style={styles.aiInfoTitle}>Recommended Local AI Models:</Text>
          <Text style={styles.aiInfoText}>
            • <Text style={styles.bold}>ML Kit Text Recognition (OCR):</Text> Extracts raw line items from camera images offline ({'<'}100ms).{'\n'}
            • <Text style={styles.bold}>Qwen2.5-0.5B-Instruct / Llama-3.2-1B:</Text> Categorizes products, parses prices & predicts shelf-life/expiry dates.{'\n'}
            • <Text style={styles.bold}>Google Gemini Nano (AICore):</Text> Runs on-device hardware accelerated on modern Android.
          </Text>
        </View>
      )}

      {/* Camera & Scan Action Segmented Bar (only on Scan tab) */}
      {mode === 'scan' && (
        <View style={styles.scanBanner}>
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.cameraButton, isScanning && styles.buttonDisabled]}
              onPress={handleCaptureCameraPhoto}
              disabled={isScanning}
            >
              <Camera size={14} color="#FFFFFF" />
              <Text style={styles.buttonText}>Camera</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.galleryButton, isScanning && styles.buttonDisabled]}
              onPress={handlePickGalleryPhoto}
              disabled={isScanning}
            >
              <ImageIcon size={14} color="#1F2937" />
              <Text style={styles.galleryButtonText}>Photo</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.oneByOneButton}
              onPress={handleScanSingleProduct}
              disabled={isScanning}
            >
              <ShoppingCart size={14} color="#FFFFFF" />
              <Text style={styles.buttonText}>1-by-1</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.galleryButton}
              onPress={() => setIsAddModalOpen(true)}
            >
              <Plus size={14} color="#1F2937" />
              <Text style={styles.galleryButtonText}>Manual</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Loading Overlay */}
      {isScanning && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6C5CE7" />
          <Text style={styles.loadingText}>
            Processing camera photo offline...{'\n'}Running ML Kit OCR & Qwen LLM categorization...
          </Text>
        </View>
      )}

      {/* Captured Image Thumbnail Banner */}
      {mode === 'scan' && !isScanning && capturedImageUri && (
        <View style={styles.imagePreviewBanner}>
          <Image source={{ uri: capturedImageUri }} style={styles.receiptThumbnail} />
          <View style={styles.previewInfo}>
            <Text style={styles.previewTitle}>Scanned Receipt Photo</Text>
            <Text style={styles.previewSubtitle}>OCR Text Extracted • 100% Offline</Text>
          </View>
        </View>
      )}

      {/* Staged Scanned Bill Table + Confirm to Add to Main Table */}
      {mode === 'scan' && !isScanning && pendingScan && (
        <View style={styles.pendingTableCard}>
          <Text style={styles.pendingTableTitle}>
            Scanned Bill ({pendingScan.items.length} items • ${pendingScan.totalAmount.toFixed(2)})
          </Text>
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.tableHeaderCell, styles.colProduct]}>Product</Text>
            <Text style={[styles.tableHeaderCell, styles.colExpiry]}>Expiry</Text>
            <Text style={[styles.tableHeaderCell, styles.colQty]}>Qty</Text>
            <Text style={[styles.tableHeaderCell, styles.colPrice]}>Price</Text>
          </View>
          <ScrollView style={styles.pendingTableScroll} nestedScrollEnabled>
            {Object.entries(
              pendingScan.items.reduce<Record<string, ScannedItem[]>>((acc, item) => {
                if (!acc[item.category]) {
                  acc[item.category] = [];
                }
                acc[item.category].push(item);
                return acc;
              }, {}),
            ).map(([categoryName, categoryItems]) => (
              <View key={categoryName} style={styles.categoryGroup}>
                <Text style={styles.categoryGroupHeader}>{categoryName}</Text>
                {categoryItems.map(item => (
                  <View key={item.id} style={styles.tableRow}>
                    <View style={[styles.colProductRow, styles.colProduct]}>
                      <CategoryIcon category={item.category} size={14} />
                      <Text style={styles.tableCell} numberOfLines={1}>
                        {item.name}
                      </Text>
                    </View>
                    <Text style={[styles.tableCell, styles.colExpiry]} numberOfLines={1}>
                      {item.expiryDate === 'No Expiry'
                        ? 'No Expiry'
                        : `${item.expiryDate} (${item.estimatedShelfLifeDays}d)`}
                    </Text>
                    <Text style={[styles.tableCell, styles.colQty]}>{item.quantity}</Text>
                    <Text style={[styles.tableCell, styles.colPrice]}>
                      ${(item.price * item.quantity).toFixed(2)}
                    </Text>
                  </View>
                ))}
              </View>
            ))}
          </ScrollView>
          <Text style={styles.pendingPromptText}>Add these items to your Main Table?</Text>
          <View style={styles.pendingActionsRow}>
            <TouchableOpacity style={styles.confirmTableButton} onPress={handleConfirmAddToMainTable}>
              <Check size={15} color="#FFFFFF" />
              <Text style={styles.confirmTableButtonText}>Add to Main Table</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.discardTableButton} onPress={handleDiscardPendingScan}>
              <Text style={styles.discardTableButtonText}>Discard</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Empty State */}
      {mode === 'scan' && !isScanning && !pendingScan && (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Camera size={36} color="#2E9E5B" />
          </View>
          <Text style={styles.emptyTitle}>Ready to Scan Receipt</Text>
          <Text style={styles.emptyText}>
            Tap "Camera" to snap a grocery bill, "Photo" from gallery, or "1-by-1" to scan products like a checkout counter.
          </Text>
        </View>
      )}

      {mode === 'items' && !isScanning && !scannedBill && (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <ShoppingCart size={36} color="#2E9E5B" />
          </View>
          <Text style={styles.emptyTitle}>No Items Tracked Yet</Text>
          <Text style={styles.emptyText}>
            Scan a grocery bill or tap "+ Add Item" to start tracking expiry dates.
          </Text>
        </View>
      )}

      {/* Scanned Results */}
      {mode === 'items' && !isScanning && scannedBill && (
        <View style={styles.resultsContainer}>
          <View style={styles.searchBarBox}>
            <Search size={16} color="#9CA3AF" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search food items..."
              placeholderTextColor="#9CA3AF"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          <BillSummaryCard bill={scannedBill} />

          {/* Category Filter Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterScroll}
            contentContainerStyle={styles.filterContent}
          >
            {categories.map((cat, idx) => (
              <TouchableOpacity
                key={idx}
                style={[
                  styles.filterChip,
                  selectedCategory === cat && styles.filterChipActive,
                ]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    selectedCategory === cat && styles.filterChipTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* List of Detected Items */}
          <FlatList
            data={filteredItems}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <BillItemCard
                item={item}
                onPress={setDetailItem}
                onEdit={handleEditItem}
                onDelete={handleDeleteItem}
              />
            )}
            contentContainerStyle={styles.listContent}
          />
        </View>
      )}

      {/* Add Product Modal */}
      <AddProductModal
        visible={isAddModalOpen}
        editingItem={editingItem}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingItem(null);
        }}
        onAddProduct={handleAddProduct}
      />

      <ProductDetailModal
        visible={Boolean(detailItem)}
        item={detailItem}
        purchaseDate={scannedBill?.date}
        onClose={() => setDetailItem(null)}
        onMarkUsed={itemId => {
          if (!scannedBill) {
            return;
          }
          const updatedItems = scannedBill.items.filter(i => i.id !== itemId);
          if (updatedItems.length === 0) {
            setScannedBill(null);
          } else {
            const newTotal = updatedItems.reduce((acc, i) => acc + i.price * i.quantity, 0);
            setScannedBill({
              ...scannedBill,
              totalAmount: Number(newTotal.toFixed(2)),
              itemCount: updatedItems.length,
              items: updatedItems,
            });
          }
          setDetailItem(null);
          Alert.alert('Marked as Used', 'Great job reducing food waste!');
        }}
        onMarkWasted={itemId => {
          if (!scannedBill) {
            return;
          }
          const updatedItems = scannedBill.items.filter(i => i.id !== itemId);
          if (updatedItems.length === 0) {
            setScannedBill(null);
          } else {
            const newTotal = updatedItems.reduce((acc, i) => acc + i.price * i.quantity, 0);
            setScannedBill({
              ...scannedBill,
              totalAmount: Number(newTotal.toFixed(2)),
              itemCount: updatedItems.length,
              items: updatedItems,
            });
          }
          setDetailItem(null);
          Alert.alert('Marked as Wasted', 'Item removed from active inventory.');
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#1F2937',
    fontSize: 19,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#6B7280',
    fontSize: 12,
    marginTop: 2,
  },
  aiInfoBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2E9E5B',
  },
  aiInfoBadgeText: {
    color: '#1F7A44',
    fontSize: 11,
    fontWeight: 'bold',
  },
  aiInfoBox: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    marginHorizontal: 12,
    marginTop: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  aiInfoTitle: {
    color: '#2E9E5B',
    fontWeight: 'bold',
    fontSize: 13,
    marginBottom: 4,
  },
  aiInfoText: {
    color: '#374151',
    fontSize: 12,
    lineHeight: 18,
  },
  bold: {
    fontWeight: 'bold',
    color: '#1F2937',
  },
  scanBanner: {
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
  },
  cameraButton: {
    flex: 1,
    flexDirection: 'row',
    gap: 5,
    backgroundColor: '#2E9E5B',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  galleryButton: {
    flex: 1,
    flexDirection: 'row',
    gap: 5,
    backgroundColor: '#F3F4F6',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  oneByOneButton: {
    flex: 1,
    flexDirection: 'row',
    gap: 5,
    backgroundColor: '#FF8A3D',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  galleryButtonText: {
    color: '#1F2937',
    fontSize: 11,
    fontWeight: 'bold',
  },
  addManualButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  imagePreviewBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 14,
    marginTop: 10,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  receiptThumbnail: {
    width: 44,
    height: 44,
    borderRadius: 8,
    marginRight: 10,
    backgroundColor: '#F3F4F6',
  },
  previewInfo: {
    flex: 1,
  },
  previewTitle: {
    color: '#1F2937',
    fontWeight: 'bold',
    fontSize: 14,
  },
  previewSubtitle: {
    color: '#2E9E5B',
    fontSize: 11,
    marginTop: 2,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    color: '#6B7280',
    fontSize: 14,
    marginTop: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyIconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    color: '#1F2937',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptyText: {
    color: '#6B7280',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  resultsContainer: {
    flex: 1,
  },
  searchBarBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 14,
    marginTop: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1F2937',
  },
  filterScroll: {
    flexGrow: 0,
    minHeight: 48,
    marginVertical: 6,
  },
  filterContent: {
    paddingHorizontal: 14,
    gap: 8,
    alignItems: 'center',
  },
  filterChip: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterChipActive: {
    backgroundColor: '#2E9E5B',
    borderColor: '#2E9E5B',
  },
  filterChipText: {
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  listContent: {
    paddingBottom: 24,
  },
  askAiContainer: {
    position: 'absolute',
    bottom: 12,
    left: 14,
    right: 14,
  },
  askAiButton: {
    backgroundColor: '#2E9E5B',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  askAiButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  pendingTableCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 14,
    marginTop: 10,
    marginBottom: 10,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  pendingTableTitle: {
    color: '#1F2937',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  pendingTableScroll: {
    flex: 1,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingBottom: 6,
    marginBottom: 4,
  },
  tableHeaderCell: {
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '700',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  colProductRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tableCell: {
    color: '#1F2937',
    fontSize: 12,
    flexShrink: 1,
  },
  colProduct: {
    flex: 1,
    paddingRight: 6,
  },
  colExpiry: {
    width: 102,
    color: '#D97706',
    fontSize: 11,
    textAlign: 'left',
  },
  categoryGroup: {
    marginTop: 8,
  },
  categoryGroupHeader: {
    color: '#2E9E5B',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  colQty: {
    width: 36,
    textAlign: 'center',
  },
  colPrice: {
    width: 64,
    textAlign: 'right',
    fontWeight: '600',
  },
  pendingPromptText: {
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 10,
    marginBottom: 8,
  },
  pendingActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  confirmTableButton: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    backgroundColor: '#2E9E5B',
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  confirmTableButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  discardTableButton: {
    backgroundColor: '#F3F4F6',
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  discardTableButtonText: {
    color: '#4B5563',
    fontWeight: '600',
    fontSize: 13,
  },
});
