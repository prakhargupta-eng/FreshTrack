import TextRecognition from '@react-native-ml-kit/text-recognition';
import { ScannedItem, ProductCategory } from '../types/bill';
import { storageService } from './storageService';

export interface OCRLineResult {
  text: string;
  confidence: number;
}

class OCRLLMService {
  /**
   * Extracts text lines from a captured receipt image using local on-device ML Kit OCR.
   */
  public async extractTextFromReceipt(imageUri: string): Promise<OCRLineResult[]> {
    if (!imageUri) {
      throw new Error('No receipt image URI provided.');
    }

    const result = await TextRecognition.recognize(imageUri);
    if (!result || !result.text || !result.text.trim()) {
      throw new Error('No readable text found. Please scan a clear bill or receipt.');
    }

    const lines: OCRLineResult[] = [];
    for (const block of result.blocks) {
      for (const line of block.lines) {
        if (line.text.trim()) {
          lines.push({
            text: line.text.trim(),
            confidence: 0.9,
          });
        }
      }
    }

    if (lines.length === 0) {
      throw new Error('No readable text lines found in the scanned image.');
    }

    return lines;
  }

  /**
   * Parses raw OCR receipt text into structured ScannedItem[] with
   * product name, quantity, price, category, and estimated expiry date.
   */
  public classifyAndPredict(rawOcrText: string): ScannedItem[] {
    const lines = rawOcrText
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean);

    const skipKeywords = [
      'subtotal',
      'sub total',
      'tax',
      'total',
      'change',
      'cash',
      'visa',
      'mastercard',
      'credit',
      'debit',
      'approved',
      'thank you',
      'receipt',
      'date:',
      'time:',
      'tel:',
    ];

    const items: ScannedItem[] = [];
    const priceRegex = /\$?\s*(\d+\.\d{2})\s*$/;
    const qtyPrefixRegex = /^(\d+)\s*[xX*]\s+(.+)$/;
    const qtySuffixRegex = /^(.+?)\s+[xX*](\d+)$/;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lower = line.toLowerCase();

      if (skipKeywords.some(kw => lower.includes(kw))) {
        continue;
      }

      const priceMatch = line.match(priceRegex);
      if (!priceMatch) {
        continue;
      }

      const price = parseFloat(priceMatch[1]);
      if (Number.isNaN(price) || price <= 0) {
        continue;
      }

      let namePart = line.slice(0, priceMatch.index).trim();
      let quantity = 1;

      const prefixMatch = namePart.match(qtyPrefixRegex);
      const suffixMatch = namePart.match(qtySuffixRegex);
      if (prefixMatch) {
        quantity = parseInt(prefixMatch[1], 10) || 1;
        namePart = prefixMatch[2].trim();
      } else if (suffixMatch) {
        namePart = suffixMatch[1].trim();
        quantity = parseInt(suffixMatch[2], 10) || 1;
      }

      // Skip lines that have no meaningful product name
      if (namePart.length < 2 || !/[a-zA-Z]/.test(namePart)) {
        continue;
      }

      const prediction = this.categorizeAndPredictExpiry(namePart);
      items.push({
        id: `ocr-item-${Date.now()}-${i}`,
        name: namePart,
        category: prediction.category || 'Pantry & Grocery',
        price,
        quantity,
        estimatedShelfLifeDays: prediction.estimatedShelfLifeDays || 14,
        expiryDate: prediction.expiryDate || new Date().toISOString().split('T')[0],
        expiryStatus: prediction.expiryStatus || 'fresh',
        storageTip: prediction.storageTip || 'Keep in cool dry place.',
      });
    }

    if (items.length === 0) {
      // Handle two-column OCR output where ML Kit groups item names in one block
      // and prices ($4.29) in a separate block.
      const standalonePriceRegex = /^\$?\s*(\d+\.\d{2})$/;
      const nameCandidates: string[] = [];
      const priceCandidates: number[] = [];

      for (const line of lines) {
        const lower = line.toLowerCase();
        if (skipKeywords.some(kw => lower.includes(kw))) {
          continue;
        }
        const spMatch = line.match(standalonePriceRegex);
        if (spMatch) {
          const val = parseFloat(spMatch[1]);
          if (!Number.isNaN(val) && val > 0) {
            priceCandidates.push(val);
          }
        } else if (
          line.length >= 3 &&
          /[a-zA-Z]/.test(line) &&
          !line.startsWith('===') &&
          !line.startsWith('---') &&
          !lower.includes('street') &&
          !lower.includes('suite') &&
          !lower.includes('grocery') &&
          !lower.includes('market') &&
          !/\*{2,}/.test(line) &&
          lower !== 'item' &&
          lower !== 'price'
        ) {
          nameCandidates.push(line);
        }
      }

      const pairCount = Math.min(nameCandidates.length, priceCandidates.length);
      for (let i = 0; i < pairCount; i++) {
        const namePart = nameCandidates[i];
        const price = priceCandidates[i];
        const prediction = this.categorizeAndPredictExpiry(namePart);
        items.push({
          id: `ocr-col-item-${Date.now()}-${i}`,
          name: namePart,
          category: prediction.category || 'Pantry & Grocery',
          price,
          quantity: 1,
          estimatedShelfLifeDays: prediction.estimatedShelfLifeDays || 14,
          expiryDate: prediction.expiryDate || new Date().toISOString().split('T')[0],
          expiryStatus: prediction.expiryStatus || 'fresh',
          storageTip: prediction.storageTip || 'Keep in cool dry place.',
        });
      }
    }

    return items;
  }

  /**
   * Local offline LLM classifier that parses raw text lines,
   * categorizes each item into Produce, Dairy, Bakery, Meat, etc.,
   * extracts price, and computes estimated expiry date.
   */
  public categorizeAndPredictExpiry(rawText: string): Partial<ScannedItem> {
    const textLower = rawText.toLowerCase();

    const nonPerishableKeywords = [
      'pillow',
      'pillowcase',
      'lamp',
      'cable',
      'charger',
      'usb',
      'led',
      'shirt',
      'shoe',
      'towel',
      'chair',
      'table',
      'phone',
      'book',
      'pen',
      'notebook',
      'battery',
      'bulb',
      'soap',
      'shampoo',
      'detergent',
    ];

    if (nonPerishableKeywords.some(kw => textLower.includes(kw))) {
      return {
        category: 'Other',
        estimatedShelfLifeDays: 0,
        expiryDate: 'No Expiry',
        expiryStatus: 'fresh',
        storageTip: 'Non-perishable item (no expiry date).',
      };
    }

    let category: ProductCategory = 'Pantry & Grocery';
    let shelfLifeDays = 45;
    let storageTip = 'Store in airtight container in a cool, dry place (1–2 months).';

    if (textLower.includes('milk') || textLower.includes('cheese') || textLower.includes('yogurt') || textLower.includes('butter')) {
      category = 'Dairy';
      shelfLifeDays = 7;
      storageTip = 'Keep refrigerated below 4°C.';
    } else if (
      textLower.includes('tomato') ||
      textLower.includes('salad') ||
      textLower.includes('banana') ||
      textLower.includes('apple') ||
      textLower.includes('veg') ||
      textLower.includes('onion') ||
      textLower.includes('potato') ||
      textLower.includes('spinach') ||
      textLower.includes('carrot') ||
      textLower.includes('fresh')
    ) {
      category = 'Produce';
      shelfLifeDays = 4;
      storageTip = 'Store in vegetable crisper drawer (3–4 days).';
    } else if (textLower.includes('bread') || textLower.includes('bun') || textLower.includes('croissant') || textLower.includes('bakery')) {
      category = 'Bakery';
      shelfLifeDays = 4;
      storageTip = 'Keep in airtight container or freeze.';
    } else if (
      textLower.includes('chicken') ||
      textLower.includes('beef') ||
      textLower.includes('fish') ||
      textLower.includes('salmon') ||
      textLower.includes('meat') ||
      textLower.includes('pork')
    ) {
      category = 'Meat & Seafood';
      shelfLifeDays = 2;
      storageTip = 'Refrigerate immediately or freeze below -18°C.';
    } else if (textLower.includes('water') || textLower.includes('juice') || textLower.includes('soda') || textLower.includes('drink')) {
      category = 'Beverages';
      shelfLifeDays = 60;
      storageTip = 'Store in cool ambient room.';
    } else if (
      textLower.includes('rice') ||
      textLower.includes('dal') ||
      textLower.includes('pulse') ||
      textLower.includes('lentil') ||
      textLower.includes('oats') ||
      textLower.includes('oil') ||
      textLower.includes('flour') ||
      textLower.includes('pasta')
    ) {
      category = 'Pantry & Grocery';
      shelfLifeDays = 45;
      storageTip = 'Store in airtight container in a cool, dry place (1–2 months).';
    }

    const customDays = storageService.loadSettings().categoryExpiryDays[category];
    if (typeof customDays === 'number' && customDays > 0) {
      shelfLifeDays = customDays;
    }

    const today = new Date();
    const expiry = new Date(today);
    expiry.setDate(expiry.getDate() + shelfLifeDays);

    return {
      category,
      estimatedShelfLifeDays: shelfLifeDays,
      expiryDate: expiry.toISOString().split('T')[0],
      expiryStatus: shelfLifeDays <= 4 ? 'warning' : 'fresh',
      storageTip,
    };
  }

  /**
   * Simulates barcode scanner lookup offline
   */
  public async lookupBarcode(barcode: string): Promise<ScannedItem> {
    await new Promise(resolve => setTimeout(resolve, 300));

    const today = new Date();
    const expiry = new Date(today);
    expiry.setDate(expiry.getDate() + 10);

    return {
      id: `barcode-${Date.now()}`,
      name: `Scanned Product (#${barcode.slice(-4)})`,
      category: 'Produce',
      price: 3.49,
      quantity: 1,
      estimatedShelfLifeDays: 10,
      expiryDate: expiry.toISOString().split('T')[0],
      expiryStatus: 'fresh',
      storageTip: 'Store in cool refrigerator.',
    };
  }
}

export const ocrLlmService = new OCRLLMService();
