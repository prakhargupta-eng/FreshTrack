import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ChatMessage } from '../types/chat';

interface ChatBubbleProps {
  message: ChatMessage;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isUser = message.sender === 'user';
  const card = message.dictionaryCard;

  return (
    <View
      style={[
        styles.container,
        isUser ? styles.userContainer : styles.botContainer,
      ]}
    >
      <View
        style={[
          styles.bubble,
          isUser ? styles.userBubble : styles.botBubble,
        ]}
      >
        <Text style={[styles.text, isUser ? styles.userText : styles.botText]}>
          {message.text}
        </Text>

        {card && (
          <View style={styles.cardContainer}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardWord}>{card.word}</Text>
              {card.partOfSpeech && (
                <Text style={styles.cardPos}>({card.partOfSpeech})</Text>
              )}
            </View>

            <Text style={styles.cardDefinition}>{card.definition}</Text>

            {card.examples && card.examples.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Examples:</Text>
                {card.examples.map((ex, idx) => (
                  <Text key={idx} style={styles.exampleText}>
                    • "{ex}"
                  </Text>
                ))}
              </View>
            )}

            {card.synonyms && card.synonyms.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Synonyms:</Text>
                <Text style={styles.synonymText}>
                  {card.synonyms.join(', ')}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
    marginHorizontal: 12,
    flexDirection: 'row',
  },
  userContainer: {
    justifyContent: 'flex-end',
  },
  botContainer: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '85%',
    padding: 12,
    borderRadius: 16,
  },
  userBubble: {
    backgroundColor: '#6C5CE7',
    borderBottomRightRadius: 4,
  },
  botBubble: {
    backgroundColor: '#2A2A3C',
    borderBottomLeftRadius: 4,
  },
  text: {
    fontSize: 15,
    lineHeight: 20,
  },
  userText: {
    color: '#FFFFFF',
  },
  botText: {
    color: '#E0E0E0',
  },
  cardContainer: {
    marginTop: 10,
    backgroundColor: '#1E1E2A',
    padding: 10,
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#00CEC9',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginBottom: 4,
  },
  cardWord: {
    color: '#00CEC9',
    fontWeight: 'bold',
    fontSize: 16,
  },
  cardPos: {
    color: '#A0A0B0',
    fontSize: 12,
    fontStyle: 'italic',
  },
  cardDefinition: {
    color: '#D0D0E0',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 6,
  },
  section: {
    marginTop: 4,
  },
  sectionLabel: {
    color: '#FF7675',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  exampleText: {
    color: '#B0B0C0',
    fontSize: 12,
    fontStyle: 'italic',
  },
  synonymText: {
    color: '#74B9FF',
    fontSize: 12,
  },
});
