import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Calculator as CalcIcon, Scale, Gem, Coins, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import { CalculationInput, CalculationResult } from '../types';
import { GoldAssistant } from './GoldAssistant';
import { GoldPriceSelector } from './GoldPriceSelector';

const Calculator: React.FC = () => {
  const [input, setInput] = useState<CalculationInput>({
    totalWeight: '',
    stoneWeight: '',
    goldPrice: '',
  });

  const [result, setResult] = useState<CalculationResult | null>(null);
  const [showPriceSelector, setShowPriceSelector] = useState(false);
  const goldPriceInputRef = useRef<HTMLInputElement>(null);

  // Helper to parse localized numbers for weights (handling commas/dots as decimals)
  const parseWeight = (val: string): number => {
    const clean = val.replace(/[^0-9.,]/g, '');
    // Convert comma to dot for parsing decimals
    return parseFloat(clean.replace(',', '.'));
  };

  // Helper to parse currency string (removing thousand separators)
  const parseCurrency = (val: string): number => {
    const clean = val.replace(/\D/g, ''); // Remove all non-digits
    return parseFloat(clean);
  };

  const calculate = useCallback(() => {
    const total = parseWeight(input.totalWeight);
    const stone = parseWeight(input.stoneWeight);
    const price = parseCurrency(input.goldPrice);

    if (isNaN(total) || isNaN(stone) || isNaN(price)) {
      setResult(null);
      return;
    }

    // Formula: ((Total - Stone) / 10) * Price
    const netWeightPhan = total - stone;
    const netWeightChi = netWeightPhan / 10;
    const totalValue = netWeightChi * price;

    setResult({
      netWeightPhan,
      netWeightChi,
      totalValue
    });
  }, [input]);

  useEffect(() => {
    calculate();
  }, [calculate]);

  const handleChange = (field: keyof CalculationInput, value: string) => {
    setInput(prev => ({ ...prev, [field]: value }));
  };

  const handleGoldPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    // Remove non-digits
    const rawValue = val.replace(/\D/g, '');
    
    if (!rawValue) {
      handleChange('goldPrice', '');
      return;
    }

    // Format as VND (e.g., 1.000.000)
    const formatted = parseInt(rawValue).toLocaleString('vi-VN');
    handleChange('goldPrice', formatted);
  };

  const handlePriceSelect = (price: number) => {
    // Format the API price before setting state
    handleChange('goldPrice', price.toLocaleString('vi-VN'));
    
    // Scroll to the input field
    setTimeout(() => {
      if (goldPriceInputRef.current) {
        goldPriceInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  const reset = () => {
    setInput({
      totalWeight: '',
      stoneWeight: '',
      goldPrice: ''
    });
    setResult(null);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
        
        {/* Header */}
        <div className="bg-gold-500 p-6 text-white text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/diamond-upholstery.png')]"></div>
          <h2 className="text-2xl font-bold relative z-10 flex items-center justify-center gap-2">
            <CalcIcon className="w-6 h-6" />
            Tính Giá Trị Vàng
          </h2>
          <p className="text-gold-100 text-sm mt-1 relative z-10 opacity-90">
            Công thức: ((Tổng - Đá) / 10) × Giá
          </p>
        </div>

        <div className="p-6 md:p-8 space-y-6">
          
          {/* Price Selector Toggle */}
          <div className="space-y-2">
            <button 
              onClick={() => setShowPriceSelector(!showPriceSelector)}
              className="w-full flex items-center justify-between px-4 py-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl transition-all border border-indigo-100 group"
            >
              <span className="font-semibold flex items-center gap-2">
                <Coins className="w-5 h-5" />
                Tham khảo giá thị trường (API)
              </span>
              {showPriceSelector ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
            
            {showPriceSelector && (
              <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                <GoldPriceSelector onSelectPrice={handlePriceSelect} />
              </div>
            )}
          </div>

          {/* Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            
            {/* Total Weight */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Scale className="w-4 h-4 text-gold-600" />
                Tổng trọng lượng (phân)
              </label>
              <div className="relative">
                <input
                  type="number"
                  inputMode="decimal"
                  value={input.totalWeight}
                  onChange={(e) => handleChange('totalWeight', e.target.value)}
                  placeholder="VD: 40.311"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-gold-500 focus:border-gold-500 outline-none transition-all text-lg font-medium text-slate-900"
                />
              </div>
            </div>

            {/* Stone Weight */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Gem className="w-4 h-4 text-blue-500" />
                Trọng lượng đá (phân)
              </label>
              <div className="relative">
                <input
                  type="number"
                  inputMode="decimal"
                  value={input.stoneWeight}
                  onChange={(e) => handleChange('stoneWeight', e.target.value)}
                  placeholder="VD: 1.665"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-lg font-medium text-slate-900"
                />
              </div>
            </div>

            {/* Price */}
            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Coins className="w-4 h-4 text-green-600" />
                Giá vàng hiện tại (VND/chỉ)
              </label>
              <div className="relative">
                <input
                  ref={goldPriceInputRef}
                  type="text"
                  inputMode="numeric"
                  value={input.goldPrice}
                  onChange={handleGoldPriceChange}
                  placeholder="VD: 7.996.000"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all text-lg font-medium text-slate-900"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium pointer-events-none">
                  VND / chỉ
                </div>
              </div>
              <p className="text-xs text-slate-400 italic">
                * Tự động định dạng tiền tệ hoặc chọn từ bảng giá
              </p>
            </div>
          </div>

          {/* Results Display */}
          <div className="bg-slate-900 rounded-xl p-6 text-white shadow-lg relative overflow-hidden group">
            {/* Decorative background glow */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-gold-500 rounded-full blur-[60px] opacity-20 group-hover:opacity-30 transition-opacity duration-500"></div>

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                 <div>
                    <p className="text-slate-400 text-xs uppercase tracking-wider font-bold mb-1">Vàng sạch (Phân)</p>
                    <p className="text-2xl font-mono text-gold-300">
                      {result ? result.netWeightPhan.toLocaleString('vi-VN', { maximumFractionDigits: 3 }) : '---'}
                    </p>
                 </div>
                 <div>
                    <p className="text-slate-400 text-xs uppercase tracking-wider font-bold mb-1">Quy đổi (Chỉ)</p>
                    <p className="text-2xl font-mono text-gold-300">
                       {result ? result.netWeightChi.toLocaleString('vi-VN', { maximumFractionDigits: 4 }) : '---'}
                    </p>
                 </div>
              </div>

              <div className="border-t md:border-t-0 md:border-l border-slate-700 pt-6 md:pt-0 md:pl-8">
                <p className="text-slate-400 text-sm font-medium mb-1">Tổng Giá Trị Ước Tính</p>
                <div className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                  {result ? formatCurrency(result.totalValue) : '0 ₫'}
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end">
            <button 
              onClick={reset}
              className="flex items-center gap-2 text-slate-500 hover:text-slate-700 transition-colors text-sm font-medium px-4 py-2 rounded-lg hover:bg-slate-100"
            >
              <RotateCcw className="w-4 h-4" />
              Đặt lại
            </button>
          </div>
          
          <GoldAssistant input={input} result={result} />

        </div>
      </div>
      
      {/* Formula Explanation Footer */}
      <div className="mt-6 text-center text-slate-400 text-xs">
         <p>Công thức áp dụng: (Tổng lượng phân - Lượng đá phân) / 10 × Giá theo chỉ</p>
      </div>
    </div>
  );
};

export default Calculator;