import { dictionaryService } from './dictionaryService';
import { llamaService } from './llamaService';
import { AIModelStatus } from '../types/chat';

export interface AIResponse {
  text: string;
  matchedSource: 'dictionary' | 'ai' | 'hybrid';
  dictionaryCard?: {
    word: string;
    definition: string;
    partOfSpeech?: string;
    examples?: string[];
    synonyms?: string[];
    category?: string;
  };
}

class AIService {
  private status: AIModelStatus = 'ready';

  public getStatus(): AIModelStatus {
    return this.status;
  }

  /**
   * Generates an offline response combining dictionary lookup with Qwen2.5-0.5B-Instruct local model execution
   */
  public async generateResponse(userQuery: string): Promise<AIResponse> {
    this.status = 'thinking';

    const searchResult = dictionaryService.search(userQuery);

    if (searchResult) {
      if (searchResult.type === 'word' && searchResult.entry) {
        const entry = searchResult.entry;
        this.status = 'ready';
        return {
          text: `Here is the definition for **${entry.word}** from the offline dictionary:`,
          matchedSource: 'dictionary',
          dictionaryCard: {
            word: entry.word,
            definition: entry.definition,
            partOfSpeech: entry.partOfSpeech,
            examples: entry.examples,
            synonyms: entry.synonyms,
            category: entry.category,
          },
        };
      }

      if (searchResult.type === 'qa' && searchResult.qa) {
        this.status = 'ready';
        return {
          text: searchResult.qa.answer,
          matchedSource: 'dictionary',
        };
      }
    }

    // Call Qwen2.5-0.5B-Instruct local LLM engine
    const ragContext = dictionaryService.getRAGContext(userQuery);
    const qwenText = await llamaService.generateQwenChatResponse(userQuery, ragContext);

    this.status = 'ready';
    return {
      text: qwenText,
      matchedSource: 'ai',
    };
  }
}

export const aiService = new AIService();
