export type MessageSender = 'user' | 'bot' | 'system';

export interface DictionaryCardInfo {
  word: string;
  definition: string;
  partOfSpeech?: string;
  examples?: string[];
  synonyms?: string[];
  category?: string;
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: MessageSender;
  timestamp: number;
  dictionaryCard?: DictionaryCardInfo;
  matchedSource?: 'dictionary' | 'ai' | 'hybrid';
}

export type AIModelStatus = 'idle' | 'loading' | 'ready' | 'thinking' | 'error';
