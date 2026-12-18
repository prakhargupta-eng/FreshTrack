import React from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Header } from '../components/Header';
import { ChatBubble } from '../components/ChatBubble';
import { ChatInput } from '../components/ChatInput';
import { useChat } from '../hooks/useChat';

export const ChatScreen: React.FC = () => {
  const { messages, sendMessage, modelStatus, suggestions } = useChat();

  return (
    <View style={styles.container}>
      <Header status={modelStatus} />
      <FlatList
        data={messages}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <ChatBubble message={item} />}
        contentContainerStyle={styles.listContent}
      />
      <ChatInput
        onSend={sendMessage}
        suggestions={suggestions}
        disabled={modelStatus === 'thinking'}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#12121C',
  },
  listContent: {
    paddingVertical: 12,
  },
});
