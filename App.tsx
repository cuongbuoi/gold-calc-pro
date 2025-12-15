import React from 'react';
import Calculator from './components/Calculator';

function App() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-gold-200 selection:text-gold-900">
      
      {/* Simple Navbar */}
      <nav className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gold-500 rounded-lg flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-lg">G</span>
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">GoldCalc <span className="text-gold-600">Pro</span></h1>
          </div>
          <div className="text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
            v1.0.0
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-8 md:py-12">
        <div className="flex flex-col items-center justify-center space-y-4 mb-10 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900">
            Công Cụ Quy Đổi & Định Giá Vàng
          </h2>
          <p className="text-slate-600 max-w-2xl text-lg">
            Nhập trọng lượng tổng và trọng lượng đá để tính toán giá trị vàng sạch nhanh chóng và chính xác.
          </p>
        </div>

        <Calculator />
      </main>
      
      <footer className="py-8 text-center text-slate-400 text-sm">
        &copy; {new Date().getFullYear()} GoldCalc Pro. All rights reserved.
      </footer>
    </div>
  );
}

export default App;
