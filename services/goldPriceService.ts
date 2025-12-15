import { GoldPriceItem, GoldBrand } from '../types';

const PNJ_API_URL = 'https://edge-api.pnj.io/ecom-frontend/v3/get-gold-price';
const SJC_API_URL = 'https://sjc.com.vn/GoldPrice/Services/PriceService.ashx';

// Helper specific for PNJ new format: "154.800" -> 15480 (Thousands/Chi)
const convertPNJPrice = (val: string | undefined): number => {
  if (!val) return 0;
  const clean = val.toString().replace(/[^0-9]/g, '');
  const num = parseFloat(clean);
  if (isNaN(num)) return 0;
  return num / 10;
};

const fetchPNJ = async (): Promise<GoldPriceItem[]> => {
  try {
    const response = await fetch(PNJ_API_URL);
    if (!response.ok) {
      throw new Error(`Failed to fetch PNJ prices: ${response.status}`);
    }
    const data = await response.json();
    const items: GoldPriceItem[] = [];

    if (!data.locations) return [];

    // Helper to add items
    const addItem = (name: string, buy: string, sell: string) => {
      items.push({
        name: name,
        buy: convertPNJPrice(buy),
        sell: convertPNJPrice(sell),
        brand: 'pnj'
      });
    };

    // 1. Get PNJ standard price from TPHCM
    const tphcm = data.locations.find((l: any) => l.name === 'TPHCM');
    if (tphcm && tphcm.gold_type) {
      const pnjItem = tphcm.gold_type.find((g: any) => g.name === 'PNJ');
      if (pnjItem) {
        addItem('Vàng miếng PNJ (TPHCM)', pnjItem.gia_mua, pnjItem.gia_ban);
      }
    }

    // 2. Get Jewelry prices
    const jewelry = data.locations.find((l: any) => l.name === 'Giá vàng nữ trang');
    if (jewelry && jewelry.gold_type) {
      jewelry.gold_type.forEach((g: any) => {
        addItem(g.name, g.gia_mua, g.gia_ban);
      });
    }

    return items;
  } catch (error) {
    console.error("Error parsing PNJ data:", error);
    throw error;
  }
};

const fetchSJC = async (): Promise<GoldPriceItem[]> => {
  try {
    const response = await fetch(SJC_API_URL);
    if (!response.ok) {
      throw new Error(`Failed to fetch SJC prices: ${response.status}`);
    }
    const json = await response.json();
    
    if (!json.success || !json.data) return [];

    // Filter for Ho Chi Minh branch as standard reference
    const hcmItems = json.data.filter((item: any) => item.BranchName === 'Hồ Chí Minh');
    
    return hcmItems.map((item: any) => ({
      name: item.TypeName,
      // API values are in VND/Lượng (e.g., 155200000)
      // App expects Thousands/Chỉ
      // Conversion: Value / 10 (Lượng to Chỉ) / 1000 (VND to Thousands) = Value / 10000
      buy: item.BuyValue / 10000,
      sell: item.SellValue / 10000,
      brand: 'sjc'
    }));
  } catch (error) {
    console.error("Error fetching SJC:", error);
    return [];
  }
};

export const fetchGoldPrices = async (brand: GoldBrand): Promise<GoldPriceItem[]> => {
  switch (brand) {
    case 'pnj':
      return fetchPNJ();
    case 'sjc':
      return fetchSJC();
    default:
      console.warn(`Unknown brand: ${brand}`);
      return [];
  }
};

export const getBrandName = (brand: GoldBrand): string => {
  switch (brand) {
    case 'pnj': return 'PNJ';
    case 'sjc': return 'SJC';
    default: return (brand as string).toUpperCase();
  }
};