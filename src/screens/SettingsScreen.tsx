import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { COLORS, APP_IDENTITY } from '../theme/theme';
import { storageService, AppSettings, DEFAULT_SETTINGS } from '../services/storageService';
import { ProductCategory } from '../types/bill';

interface SettingsScreenProps {
  onClearAllData: () => void;
}

const EDITABLE_CATEGORIES: ProductCategory[] = [
  'Produce',
  'Dairy',
  'Bakery',
  'Meat & Seafood',
  'Beverages',
  'Pantry & Grocery',
];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ onClearAllData }) => {
  const [settings, setSettings] = useState<AppSettings>(() => storageService.loadSettings());

  useEffect(() => {
    storageService.saveSettings(settings);
  }, [settings]);

  const adjustCategoryDays = (cat: ProductCategory, delta: number) => {
    const current = settings.categoryExpiryDays[cat] ?? DEFAULT_SETTINGS.categoryExpiryDays[cat];
    const next = Math.max(1, current + delta);
    setSettings(prev => ({
      ...prev,
      categoryExpiryDays: {
        ...prev.categoryExpiryDays,
        [cat]: next,
      },
    }));
  };

  const handleClear = () => {
    Alert.alert(
      'Clear All Data',
      'Are you sure you want to delete all saved bills and items?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            onClearAllData();
            Alert.alert('Cleared', 'All saved items have been removed.');
          },
        },
      ],
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
        <Text style={styles.headerSubtitle}>{APP_IDENTITY.name} Preferences</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Daily Reminder Time</Text>
          <TouchableOpacity
            style={styles.pill}
            onPress={() =>
              setSettings(prev => ({
                ...prev,
                reminderHour: prev.reminderHour === '9:00 AM' ? '6:00 PM' : '9:00 AM',
              }))
            }
          >
            <Text style={styles.pillText}>{settings.reminderHour}</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Notify Days Before Expiry</Text>
          <TouchableOpacity
            style={styles.pill}
            onPress={() =>
              setSettings(prev => ({
                ...prev,
                notifyDaysBefore:
                  prev.notifyDaysBefore === 2 ? 3 : prev.notifyDaysBefore === 3 ? 1 : 2,
              }))
            }
          >
            <Text style={styles.pillText}>{settings.notifyDaysBefore} day(s)</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Custom Category Expiry Rules</Text>
        {EDITABLE_CATEGORIES.map(cat => (
          <View key={cat} style={styles.row}>
            <Text style={styles.label}>{cat}</Text>
            <View style={styles.stepperRow}>
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => adjustCategoryDays(cat, -1)}
              >
                <Text style={styles.stepperText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.stepperValue}>{settings.categoryExpiryDays[cat]}d</Text>
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => adjustCategoryDays(cat, 1)}
              >
                <Text style={styles.stepperText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Data & Privacy</Text>
        <Text style={styles.aboutText}>
          100% Offline: All OCR scanning, expiry predictions, and MMKV storage stay on your device.
        </Text>
        <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
          <Text style={styles.clearButtonText}>Clear All Saved Data</Text>
        </TouchableOpacity>
      </View>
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
  },
  header: {
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  label: {
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  pill: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primaryDark,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepperBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  stepperText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  stepperValue: {
    minWidth: 36,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  aboutText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: 12,
  },
  clearButton: {
    backgroundColor: '#FEE2E2',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  clearButtonText: {
    color: COLORS.expiry.expired,
    fontWeight: 'bold',
    fontSize: 13,
  },
});
