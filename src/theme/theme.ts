export const COLORS = {
  primary: '#2E9E5B',
  primaryDark: '#1F7A44',
  accent: '#FF8A3D',
  background: '#F5F7FA',
  surface: '#FFFFFF',
  textPrimary: '#1F2937',
  textSecondary: '#6B7280',
  border: '#E5E7EB',
  expiry: {
    fresh: '#2E9E5B',
    warning: '#F59E0B',
    expired: '#EF4444',
  },
  category: {
    Dairy: '#60A5FA',
    Produce: '#4ADE80',
    Bakery: '#FBBF24',
    'Meat & Seafood': '#F87171',
    Beverages: '#22D3EE',
    'Pantry & Grocery': '#A78BFA',
    'Personal Care': '#EC4899',
    Other: '#9CA3AF',
  },
} as const;

export const APP_IDENTITY = {
  name: 'FreshTrack',
  tagline: 'Scan your bill. Never waste food.',
} as const;
