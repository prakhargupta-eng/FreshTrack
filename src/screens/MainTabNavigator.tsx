import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChatScreen } from './ChatScreen';
import { BillScannerScreen } from './BillScannerScreen';
import { BillScanResult } from '../types/bill';

export const MainTabNavigator: React.FC = () => {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<'chat' | 'bill'>('bill');
  const [_scannedBillContext, setScannedBillContext] = useState<BillScanResult | null>(null);

  const handleAskAIAboutBill = (bill: BillScanResult) => {
    setScannedBillContext(bill);
    setActiveTab('chat');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.content}>
        {activeTab === 'chat' ? (
          <ChatScreen />
        ) : (
          <BillScannerScreen onAskAI={handleAskAIAboutBill} />
        )}
      </View>

      {/* Custom Bottom Tab Bar with Inset Padding */}
      <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <TouchableOpacity
          style={[styles.tabItem, activeTab === 'bill' && styles.tabItemActive]}
          onPress={() => setActiveTab('bill')}
        >
          <Text style={styles.tabIcon}>🧾</Text>
          <Text style={[styles.tabLabel, activeTab === 'bill' && styles.tabLabelActive]}>
            Bill Scanner
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabItem, activeTab === 'chat' && styles.tabItemActive]}
          onPress={() => setActiveTab('chat')}
        >
          <Text style={styles.tabIcon}>💬</Text>
          <Text style={[styles.tabLabel, activeTab === 'chat' && styles.tabLabelActive]}>
            AI Chatbot
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E1E2E',
  },
  content: {
    flex: 1,
    backgroundColor: '#12121C',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#1E1E2E',
    borderTopWidth: 1,
    borderTopColor: '#2E2E3E',
    paddingTop: 8,
    paddingHorizontal: 16,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: 12,
  },
  tabItemActive: {
    backgroundColor: '#2A2A3E',
  },
  tabIcon: {
    fontSize: 20,
    marginBottom: 2,
  },
  tabLabel: {
    color: '#A0A0B0',
    fontSize: 12,
    fontWeight: '600',
  },
  tabLabelActive: {
    color: '#6C5CE7',
    fontWeight: 'bold',
  },
});
