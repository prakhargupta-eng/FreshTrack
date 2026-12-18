import React, { useState, useEffect } from 'react';
import { StatusBar, StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BillScannerScreen } from './src/screens/BillScannerScreen';
import { HomeDashboardScreen } from './src/screens/HomeDashboardScreen';
import { AlertsScreen } from './src/screens/AlertsScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { SplashScreen } from './src/screens/SplashScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { storageService } from './src/services/storageService';
import { BillScanResult } from './src/types/bill';
import { COLORS } from './src/theme/theme';

type TabKey = 'home' | 'items' | 'scan' | 'alerts' | 'settings';

function AppContent() {
  const insets = useSafeAreaInsets();
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(
    () => !storageService.hasCompletedOnboarding(),
  );
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [savedBill, setSavedBill] = useState<BillScanResult | null>(null);

  useEffect(() => {
    setSavedBill(storageService.loadBill());
  }, [activeTab]);

  const handleCompleteOnboarding = () => {
    storageService.setOnboardingCompleted();
    setShowOnboarding(false);
  };

  const handleClearAllData = () => {
    storageService.saveBill(null);
    setSavedBill(null);
  };

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  if (showOnboarding) {
    return (
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <OnboardingScreen onComplete={handleCompleteOnboarding} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.content}>
        {activeTab === 'home' && (
          <HomeDashboardScreen
            bill={savedBill}
            onNavigateToScan={() => setActiveTab('scan')}
            onNavigateToAlerts={() => setActiveTab('alerts')}
          />
        )}
        {activeTab === 'scan' && <BillScannerScreen mode="scan" />}
        {activeTab === 'items' && <BillScannerScreen mode="items" />}
        {activeTab === 'alerts' && <AlertsScreen bill={savedBill} />}
        {activeTab === 'settings' && <SettingsScreen onClearAllData={handleClearAllData} />}
      </View>

      {/* 5-Tab Bottom Navigation */}
      <View style={styles.tabBar}>
        <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('home')}>
          <Text style={[styles.tabLabel, activeTab === 'home' && styles.tabLabelActive]}>
            Home
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('items')}>
          <Text style={[styles.tabLabel, activeTab === 'items' && styles.tabLabelActive]}>
            Items
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.scanTabButton} onPress={() => setActiveTab('scan')}>
          <Text style={styles.scanTabLabel}>Scan</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('alerts')}>
          <Text style={[styles.tabLabel, activeTab === 'alerts' && styles.tabLabelActive]}>
            Alerts
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('settings')}>
          <Text style={[styles.tabLabel, activeTab === 'settings' && styles.tabLabelActive]}>
            Settings
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <AppContent />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabLabelActive: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  scanTabButton: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginHorizontal: 4,
  },
  scanTabLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default App;
