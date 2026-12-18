import { createMMKV } from 'react-native-mmkv';
import { BillScanResult, ProductCategory } from '../types/bill';

export interface AppSettings {
  reminderHour: string;
  notifyDaysBefore: number;
  categoryExpiryDays: Record<ProductCategory, number>;
}

export const DEFAULT_SETTINGS: AppSettings = {
  reminderHour: '9:00 AM',
  notifyDaysBefore: 2,
  categoryExpiryDays: {
    Produce: 4,
    Dairy: 7,
    Bakery: 4,
    'Meat & Seafood': 2,
    Beverages: 60,
    'Pantry & Grocery': 45,
    'Personal Care': 180,
    Household: 0,
    Other: 0,
  },
};

const storage = createMMKV({ id: 'offline-bot-storage' });
const MAIN_BILL_KEY = 'main_scanned_bill';
const ONBOARDING_KEY = 'has_completed_onboarding';
const SETTINGS_KEY = 'app_settings';

class StorageService {
  public hasCompletedOnboarding(): boolean {
    try {
      return storage.getBoolean(ONBOARDING_KEY) === true;
    } catch {
      return false;
    }
  }

  public setOnboardingCompleted(): void {
    try {
      storage.set(ONBOARDING_KEY, true);
    } catch (error) {
      console.warn('Failed to save onboarding state:', error);
    }
  }
  public loadBill(): BillScanResult | null {
    try {
      const raw = storage.getString(MAIN_BILL_KEY);
      if (!raw) {
        return null;
      }
      return JSON.parse(raw) as BillScanResult;
    } catch (error) {
      console.warn('Failed to load bill from MMKV:', error);
      return null;
    }
  }

  public saveBill(bill: BillScanResult | null): void {
    try {
      if (!bill || bill.items.length === 0) {
        storage.remove(MAIN_BILL_KEY);
        return;
      }
      storage.set(MAIN_BILL_KEY, JSON.stringify(bill));
    } catch (error) {
      console.warn('Failed to save bill to MMKV:', error);
    }
  }

  public loadSettings(): AppSettings {
    try {
      const raw = storage.getString(SETTINGS_KEY);
      if (!raw) {
        return DEFAULT_SETTINGS;
      }
      const parsed = JSON.parse(raw) as Partial<AppSettings>;
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        categoryExpiryDays: {
          ...DEFAULT_SETTINGS.categoryExpiryDays,
          ...(parsed.categoryExpiryDays || {}),
        },
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  public saveSettings(settings: AppSettings): void {
    try {
      storage.set(SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      console.warn('Failed to save settings to MMKV:', error);
    }
  }
}

export const storageService = new StorageService();
