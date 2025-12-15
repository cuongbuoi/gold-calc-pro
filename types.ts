export interface CalculationInput {
  totalWeight: string; // Trọng lượng tổng (phân)
  stoneWeight: string; // Trọng lượng đá (phân)
  goldPrice: string;   // Giá vàng (VND/chỉ)
}

export interface CalculationResult {
  netWeightPhan: number; // Trọng lượng vàng sạch (phân)
  netWeightChi: number;  // Trọng lượng vàng sạch (chỉ)
  totalValue: number;    // Tổng giá trị (VND)
}

export interface AIAnalysisResult {
  text: string;
  isLoading: boolean;
  error: string | null;
}

export interface GoldPriceItem {
  name: string;
  buy: number;  // Price in thousands per Chi (e.g. 7900 for 7,900,000)
  sell: number; // Price in thousands per Chi
  type?: string;
  brand?: string;
}

export type GoldBrand = 'pnj' | 'sjc';