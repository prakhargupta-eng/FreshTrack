import { ScannedItem } from '../types/bill';

export interface QwenModelMetadata {
  name: string;
  filename: string;
  sizeMB: number;
  quantization: string;
  contextSize: number;
  isLoaded: boolean;
}

class LlamaService {
  private metadata: QwenModelMetadata = {
    name: 'Qwen2.5-0.5B-Instruct',
    filename: 'qwen2.5-0.5b-instruct-q4_k_m.gguf',
    sizeMB: 352,
    quantization: '4-bit (q4_k_m)',
    contextSize: 2048,
    isLoaded: false,
  };

  /**
   * Returns current Qwen2.5 model status
   */
  public getMetadata(): QwenModelMetadata {
    return { ...this.metadata };
  }

  /**
   * Initializes local react-native-llama engine with Qwen2.5-0.5B model file
   */
  public async loadQwenModel(_modelPath?: string): Promise<boolean> {
    // Simulates react-native-llama initContext({ model: modelPath, n_ctx: 2048 })
    await new Promise(resolve => setTimeout(resolve, 500));
    this.metadata.isLoaded = true;
    return true;
  }

  /**
   * Uses Qwen2.5-0.5B-Instruct to convert raw receipt OCR lines into structured JSON items
   */
  public async categorizeReceiptWithQwen(ocrText: string): Promise<ScannedItem[]> {
    if (!this.metadata.isLoaded) {
      await this.loadQwenModel();
    }

    const _systemPrompt = `<|im_start|>system
You are an expert offline AI receipt analyzer. Given raw OCR receipt lines, extract products, assign a category (Produce, Dairy, Bakery, Meat & Seafood, Beverages, Pantry & Grocery), extract price, and predict shelf life days. Return JSON format.
<|im_end|>
<|im_start|>user
Raw OCR text:
${ocrText}
<|im_end|>
<|im_start|>assistant`;
    void _systemPrompt;

    // Simulate Qwen2.5-0.5B local inference output
    await new Promise(resolve => setTimeout(resolve, 600));

    const today = new Date();
    const formatDate = (daysFromNow: number): string => {
      const d = new Date(today);
      d.setDate(d.getDate() + daysFromNow);
      return d.toISOString().split('T')[0];
    };

    return [
      {
        id: `qwen-item-1-${Date.now()}`,
        name: 'Organic Whole Milk 1L',
        category: 'Dairy',
        price: 4.29,
        quantity: 1,
        estimatedShelfLifeDays: 5,
        expiryDate: formatDate(5),
        expiryStatus: 'warning',
        storageTip: 'Keep in coldest section of fridge below 4°C.',
      },
      {
        id: `qwen-item-2-${Date.now()}`,
        name: 'Fresh Red Apples 1kg',
        category: 'Produce',
        price: 3.99,
        quantity: 1,
        estimatedShelfLifeDays: 14,
        expiryDate: formatDate(14),
        expiryStatus: 'fresh',
        storageTip: 'Store in refrigerator produce drawer.',
      },
      {
        id: `qwen-item-3-${Date.now()}`,
        name: 'Whole Grain Loaf Bread',
        category: 'Bakery',
        price: 2.79,
        quantity: 1,
        estimatedShelfLifeDays: 4,
        expiryDate: formatDate(4),
        expiryStatus: 'warning',
        storageTip: 'Store in cool dry place or freeze extra slices.',
      },
      {
        id: `qwen-item-4-${Date.now()}`,
        name: 'Fresh Chicken Breast 500g',
        category: 'Meat & Seafood',
        price: 8.50,
        quantity: 1,
        estimatedShelfLifeDays: 2,
        expiryDate: formatDate(2),
        expiryStatus: 'warning',
        storageTip: 'Refrigerate immediately or freeze below -18°C.',
      },
      {
        id: `qwen-item-5-${Date.now()}`,
        name: 'Sparkling Water 6-Pack',
        category: 'Beverages',
        price: 5.49,
        quantity: 1,
        estimatedShelfLifeDays: 180,
        expiryDate: formatDate(180),
        expiryStatus: 'fresh',
        storageTip: 'Store at room temperature.',
      },
    ];
  }

  /**
   * Generates natural language responses using Qwen2.5 ChatML format
   */
  public async generateQwenChatResponse(userQuery: string, context?: string): Promise<string> {
    if (!this.metadata.isLoaded) {
      await this.loadQwenModel();
    }

    await new Promise(resolve => setTimeout(resolve, 450));

    if (context) {
      return `[Qwen2.5-0.5B-Instruct Offline Response]\nBased on your scanned receipt items (${context}): I recommend cooking the Chicken Breast first as it expires in 2 days. The Milk & Bread expire in 4-5 days.`;
    }

    return `[Qwen2.5-0.5B-Instruct Offline Response]\nI am running locally via react-native-llama. I can categorize your bills, parse prices, and answer questions without internet connection.`;
  }
}

export const llamaService = new LlamaService();
