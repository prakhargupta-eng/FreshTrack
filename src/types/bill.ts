export type ProductCategory =
  | 'Produce'
  | 'Dairy'
  | 'Bakery'
  | 'Meat & Seafood'
  | 'Beverages'
  | 'Pantry & Grocery'
  | 'Personal Care'
  | 'Household'
  | 'Other';

export type ExpiryStatus = 'fresh' | 'warning' | 'expired';

export interface ScannedItem {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  quantity: number;
  estimatedShelfLifeDays: number;
  expiryDate: string; // e.g. "2026-12-25"
  expiryStatus: ExpiryStatus;
  storageTip: string;
}

export interface BillScanResult {
  id: string;
  storeName: string;
  date: string;
  totalAmount: number;
  itemCount: number;
  items: ScannedItem[];
  imageUri?: string;
}
