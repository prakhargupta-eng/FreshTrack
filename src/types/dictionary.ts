export interface DictionaryEntry {
  id: string;
  word: string;
  phonetic?: string;
  partOfSpeech: string;
  definition: string;
  examples: string[];
  synonyms: string[];
  category: string;
}

export interface QAPair {
  id: string;
  keywords: string[];
  question: string;
  answer: string;
  category: string;
}

export interface SearchResult {
  entry?: DictionaryEntry;
  qa?: QAPair;
  matchScore: number;
  type: 'word' | 'qa';
}
