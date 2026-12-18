import { BillScanResult, ScannedItem, ProductCategory } from '../types/bill';
import { ocrLlmService } from './ocrLlmService';
import { COLORS } from '../theme/theme';

class BillScannerService {
  /**
   * Processes a real captured receipt photo or image URI offline using ML Kit OCR
   * and local bill-line parsing. Throws if the document is not a valid bill/receipt.
   */
  public async scanBillImage(imageUri: string): Promise<BillScanResult> {
    if (!imageUri) {
      throw new Error('Please capture or select a receipt image first.');
    }

    // 1. Extract raw line items via on-device ML Kit OCR
    const ocrLines = await ocrLlmService.extractTextFromReceipt(imageUri);
    const rawOcrText = ocrLines.map(l => l.text).join('\n');

    // 2. Parse OCR lines into structured bill items (product, qty, price, category, expiry)
    const detectedItems: ScannedItem[] = ocrLlmService.classifyAndPredict(rawOcrText);

    // Fallback: if no valid product lines with prices were detected, reject as wrong document
    if (detectedItems.length === 0) {
      throw new Error(
        'Invalid document: No bill items with prices were detected. Please scan a valid receipt or bill.',
      );
    }

    const totalAmount = detectedItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

    return {
      id: `bill-${Date.now()}`,
      storeName: ocrLines[0]?.text || 'Scanned Receipt',
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      totalAmount: Number(totalAmount.toFixed(2)),
      itemCount: detectedItems.length,
      items: detectedItems,
      imageUri,
    };
  }

  public getCategoryColor(category: ProductCategory): string {
    return COLORS.category[category] || COLORS.category.Other;
  }

  public getExpiryColor(status: 'fresh' | 'warning' | 'expired'): string {
    return COLORS.expiry[status];
  }
}

export const billScannerService = new BillScannerService();
