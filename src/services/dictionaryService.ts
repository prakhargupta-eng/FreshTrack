import { OFFLINE_DICTIONARY, OFFLINE_QA_PAIRS } from '../data/dictionaryData';
import { SearchResult } from '../types/dictionary';

class DictionaryService {
  /**
   * Search dictionary entries and Q&A pairs for matching query terms
   */
  public search(query: string): SearchResult | null {
    const cleanQuery = query.trim().toLowerCase();
    if (!cleanQuery) return null;

    // 1. Direct word match
    const exactWordMatch = OFFLINE_DICTIONARY.find(
      item => item.word.toLowerCase() === cleanQuery
    );
    if (exactWordMatch) {
      return { entry: exactWordMatch, matchScore: 1.0, type: 'word' };
    }

    // 2. Partial word or keyword match in dictionary
    const partialWordMatch = OFFLINE_DICTIONARY.find(
      item =>
        cleanQuery.includes(item.word.toLowerCase()) ||
        item.word.toLowerCase().includes(cleanQuery) ||
        item.synonyms.some(s => s.toLowerCase() === cleanQuery)
    );
    if (partialWordMatch) {
      return { entry: partialWordMatch, matchScore: 0.85, type: 'word' };
    }

    // 3. Search Q&A pairs
    const qaMatch = OFFLINE_QA_PAIRS.find(qa =>
      qa.keywords.some(kw => cleanQuery.includes(kw))
    );
    if (qaMatch) {
      return { qa: qaMatch, matchScore: 0.9, type: 'qa' };
    }

    return null;
  }

  /**
   * Get formatted context string for RAG (Retrieval-Augmented Generation)
   */
  public getRAGContext(query: string): string {
    const result = this.search(query);
    if (!result) return '';

    if (result.type === 'word' && result.entry) {
      const e = result.entry;
      return `[DICTIONARY CONTEXT: "${e.word}" (${e.partOfSpeech}) - ${e.definition}. Synonyms: ${e.synonyms.join(', ')}]`;
    }

    if (result.type === 'qa' && result.qa) {
      return `[KNOWLEDGE BASE CONTEXT: Q: "${result.qa.question}" A: "${result.qa.answer}"]`;
    }

    return '';
  }

  /**
   * Get sample dictionary suggestions / quick reply chips
   */
  public getSuggestions(): string[] {
    return [
      'What is Artificial Intelligence?',
      'How does offline model work?',
      'Explain Natural Language Processing',
      'What is Quantization?',
      'Is my chat data private?'
    ];
  }
}

export const dictionaryService = new DictionaryService();
