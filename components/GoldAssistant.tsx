import React, { useState } from 'react';
import { Sparkles, Loader2, AlertCircle } from 'lucide-react';
import { CalculationInput, CalculationResult } from '../types';
import { analyzeGoldTransaction } from '../services/geminiService';

interface GoldAssistantProps {
  input: CalculationInput;
  result: CalculationResult | null;
}

export const GoldAssistant: React.FC<GoldAssistantProps> = ({ input, result }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!result) return;
    
    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const text = await analyzeGoldTransaction(input, result);
      setAnalysis(text);
    } catch (err) {
      setError("Không thể lấy phân tích lúc này. Vui lòng thử lại sau.");
    } finally {
      setLoading(false);
    }
  };

  if (!result) return null;

  return (
    <div className="mt-6 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-6 border border-indigo-100 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-indigo-900 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-600" />
          Trợ Lý Thẩm Định AI
        </h3>
        {!analysis && !loading && (
          <button
            onClick={handleAnalyze}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors shadow-md flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Phân tích giao dịch
          </button>
        )}
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-8 text-indigo-600">
          <Loader2 className="w-8 h-8 animate-spin mb-2" />
          <p className="text-sm font-medium">Đang tham khảo ý kiến chuyên gia...</p>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 text-red-600 bg-red-50 p-3 rounded-lg text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {analysis && (
        <div className="prose prose-sm prose-indigo max-w-none bg-white/60 p-4 rounded-lg border border-indigo-100/50">
          <div className="whitespace-pre-line text-slate-700 leading-relaxed">
            {analysis}
          </div>
          <button 
            onClick={() => setAnalysis(null)}
            className="mt-4 text-xs text-indigo-600 hover:text-indigo-800 font-medium underline"
          >
            Phân tích lại
          </button>
        </div>
      )}
    </div>
  );
};
