import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AIModelStatus } from '../types/chat';

interface HeaderProps {
  status: AIModelStatus;
}

export const Header: React.FC<HeaderProps> = ({ status }) => {
  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>Offline AI Bot</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>OFFLINE</Text>
        </View>
      </View>
      <View style={styles.statusRow}>
        <View
          style={[
            styles.statusDot,
            status === 'thinking' ? styles.dotThinking : styles.dotReady,
          ]}
        />
        <Text style={styles.statusText}>
          {status === 'thinking'
            ? 'Thinking locally...'
            : 'Ready (Device AI & Dictionary)'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#1E1E2E',
    borderBottomWidth: 1,
    borderBottomColor: '#2E2E3E',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  badge: {
    backgroundColor: '#27C93F',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: {
    color: '#000000',
    fontSize: 10,
    fontWeight: '800',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  dotReady: {
    backgroundColor: '#30D158',
  },
  dotThinking: {
    backgroundColor: '#FFD60A',
  },
  statusText: {
    fontSize: 12,
    color: '#A0A0B0',
  },
});
