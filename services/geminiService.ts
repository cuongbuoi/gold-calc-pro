import { GoogleGenAI } from "@google/genai";
import { CalculationInput, CalculationResult } from '../types';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

export const analyzeGoldTransaction = async (
  input: CalculationInput,
  result: CalculationResult
): Promise<string> => {
  try {
    // Clean price string (remove dots/commas) to get raw number
    const cleanPrice = input.goldPrice.replace(/\D/g, '');
    const priceVal = parseInt(cleanPrice) || 0;

    const prompt = `
      Bạn là một chuyên gia thẩm định vàng bạc đá quý chuyên nghiệp tại Việt Nam.
      Hãy phân tích giao dịch bán vàng sau đây và đưa ra nhận xét ngắn gọn, hữu ích cho khách hàng:
      
      Thông tin đầu vào:
      - Trọng lượng tổng: ${input.totalWeight} phân
      - Trọng lượng đá (trừ đi): ${input.stoneWeight} phân
      - Giá vàng hiện tại: ${priceVal.toLocaleString('vi-VN')} VND/chỉ
      
      Kết quả tính toán:
      - Trọng lượng vàng sạch: ${result.netWeightPhan.toFixed(3)} phân
      - Quy đổi ra chỉ: ${result.netWeightChi.toFixed(4)} chỉ
      - Tổng giá trị ước tính: ${result.totalValue.toLocaleString('vi-VN')} VND

      Hãy nhận xét về tỷ lệ đá so với tổng trọng lượng (có cao không?), và xác nhận lại phép tính này có hợp lý theo quy chuẩn thị trường Việt Nam không.
      Giọng điệu: Chuyên nghiệp, tin cậy, ngắn gọn.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Không thể phân tích vào lúc này.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Có lỗi xảy ra khi kết nối với trợ lý AI.");
  }
};