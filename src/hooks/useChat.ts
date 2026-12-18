import { useState, useCallback } from 'react';
import { ChatMessage, AIModelStatus } from '../types/chat';
import { aiService } from '../services/aiService';
import { dictionaryService } from '../services/dictionaryService';

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      text: 'Hello! I am your Offline AI Assistant. I can answer questions and look up terms using my built-in rich dictionary without internet access.',
      sender: 'bot',
      timestamp: Date.now(),
      matchedSource: 'dictionary',
    },
  ]);
  const [modelStatus, setModelStatus] = useState<AIModelStatus>('ready');

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      text: text.trim(),
      sender: 'user',
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setModelStatus('thinking');

    try {
      const response = await aiService.generateResponse(text);

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        text: response.text,
        sender: 'bot',
        timestamp: Date.now(),
        dictionaryCard: response.dictionaryCard,
        matchedSource: response.matchedSource,
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error('Failed to generate offline response:', error);
    } finally {
      setModelStatus('ready');
    }
  }, []);

  const suggestions = dictionaryService.getSuggestions();

  return {
    messages,
    sendMessage,
    modelStatus,
    suggestions,
  };
}
