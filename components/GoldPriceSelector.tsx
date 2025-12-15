import React, { useState, useEffect } from 'react';
import { RefreshCw, ArrowDownToLine, Clock, TrendingUp, TrendingDown } from 'lucide-react';
import { fetchGoldPrices, getBrandName } from '../services/goldPriceService';
import { GoldPriceItem, GoldBrand } from '../types';

interface GoldPriceSelectorProps {
  onSelectPrice: (price: number) => void;
}

const BRANDS: GoldBrand[] = ['sjc', 'pnj'];

export const GoldPriceSelector: React.FC<GoldPriceSelectorProps> = ({ onSelectPrice }) => {
  const [selectedBrand, setSelectedBrand] = useState<GoldBrand>('sjc');
  const [prices, setPrices] = useState<GoldPriceItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const loadPrices = async (brand: GoldBrand) => {
    setLoading(true);
    try {
      const data = await fetchGoldPrices(brand);
      setPrices(data);
      setLastUpdated(new Date());
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPrices(selectedBrand);
  }, [selectedBrand]);

  const handleApplyPrice = (priceInThousands: number) => {
    // API returns price in thousands (e.g., 7900), calculator expects VND (e.g., 7900000)
    onSelectPrice(priceInThousands * 1000);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm mb-6 flex flex-col h-full max-h-[600px]">
      {/* Header */}
      <div className="bg-slate-50 px-3 py-3 sm:px-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <h3 className="font-semibold text-slate-700 flex items-center gap-2 text-sm sm:text-base">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
          </span>
          Giá Vàng Trực Tuyến
        </h3>
        
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 no-scrollbar touch-pan-x">
          {BRANDS.map((brand) => (
            <button
              key={brand}
              onClick={() => setSelectedBrand(brand)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-all active:scale-95 ${
                selectedBrand === brand
                  ? 'bg-gold-500 text-white shadow-md shadow-gold-200'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {getBrandName(brand)}
            </button>
          ))}
        </div>
      </div>

      {/* Content - Cards Grid */}
      <div className="overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent bg-slate-50/50 p-3">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-40 text-slate-400 gap-3">
            <RefreshCw className="w-6 h-6 animate-spin text-gold-500" />
            <span className="text-sm font-medium">Đang cập nhật giá...</span>
          </div>
        ) : prices.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">
            Không tải được dữ liệu giá từ {getBrandName(selectedBrand)}.
            <br />
            Vui lòng kiểm tra kết nối mạng.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {prices.map((item, index) => (
              <div 
                key={index} 
                className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-gold-300 transition-all duration-200 flex flex-col"
              >
                {/* Card Header: Name */}
                <div className="p-3 border-b border-slate-50 grow flex items-start min-h-[50px]">
                  <span className="font-medium text-slate-700 text-sm leading-snug">
                    {item.name}
                  </span>
                </div>

                {/* Card Body: Prices */}
                <div className="p-3 grid grid-cols-2 gap-3 bg-slate-50/30 rounded-b-xl">
                  {/* Buy Price Column */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-bold text-green-600 uppercase tracking-wider flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" /> Mua vào
                    </span>
                    <PriceButton 
                      price={item.buy} 
                      type="buy" 
                      onClick={() => handleApplyPrice(item.buy)} 
                    />
                  </div>
                  
                  {/* Sell Price Column */}
                  <div className="flex flex-col gap-1 items-end">
                    <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider flex items-center gap-1">
                      <TrendingDown className="w-3 h-3" /> Bán ra
                    </span>
                    <PriceButton 
                      price={item.sell} 
                      type="sell" 
                      onClick={() => handleApplyPrice(item.sell)} 
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Footer */}
      {lastUpdated && !loading && (
        <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 text-[10px] text-slate-400 flex justify-between items-center shrink-0">
          <span>Đơn vị: Nghìn đồng/chỉ</span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {lastUpdated.toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}
          </span>
        </div>
      )}
    </div>
  );
};

// Sub-component for Price Button
const PriceButton: React.FC<{
  price: number;
  type: 'buy' | 'sell';
  onClick: () => void;
}> = ({ price, type, onClick }) => {
  const isBuy = type === 'buy';
  const colorClass = isBuy ? 'text-green-700' : 'text-red-700';
  const bgClass = isBuy ? 'bg-green-50 border-green-100 hover:bg-green-100' : 'bg-red-50 border-red-100 hover:bg-red-100';
  const iconColor = isBuy ? 'text-green-600' : 'text-red-600';

  return (
    <button
      onClick={onClick}
      className={`relative flex items-center justify-between w-full px-2 py-2 rounded-lg border transition-all duration-200 group active:scale-95 ${bgClass}`}
      title="Nhấn để áp dụng"
    >
      <span className={`font-mono font-bold text-sm ${colorClass}`}>
        {price.toLocaleString('vi-VN')}
      </span>
      {/* Fixed width container for icon */}
      <div className="w-4 h-4 flex items-center justify-center">
        <ArrowDownToLine 
          className={`w-3.5 h-3.5 ${iconColor} opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200`} 
        />
      </div>
    </button>
  );
};
