import React, { StrictMode, Component, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { AlertTriangle, RefreshCw, Trash2 } from 'lucide-react';
import App from './App.tsx';
import './index.css';

class GlobalErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('Global Error Boundary caught an error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  handleClearCache = () => {
    localStorage.clear();
    sessionStorage.clear();
    this.handleReset();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0a0a0f] text-gray-100 flex items-center justify-center p-6 select-none font-['Tajawal']" dir="rtl">
          <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.05)_0%,transparent_70%)]" />
          </div>
          
          <div className="relative z-10 w-full max-w-lg bg-[#12131a]/80 border border-amber-500/20 rounded-2xl p-8 shadow-2xl backdrop-blur-xl text-center">
            <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-8 h-8 text-amber-500" />
            </div>
            
            <h2 className="text-2xl font-black text-white mb-2">عذراً، حدث خطأ غير متوقع في النظام</h2>
            <p className="text-sm text-gray-400 mb-6 leading-relaxed">
              فشل النظام في تحميل واجهة المستخدم بشكل صحيح. قد يكون السبب مشكلة في الاتصال بقاعدة البيانات أو في إعدادات التطبيق.
            </p>
            
            {this.state.error && (
              <details className="text-right bg-black/40 border border-white/5 rounded-xl p-4 mb-6 max-h-48 overflow-y-auto">
                <summary className="text-xs font-bold text-gray-500 cursor-pointer hover:text-white select-none">
                  تفاصيل الخطأ التقني (اضغط للتفاصيل)
                </summary>
                <p className="text-xs font-mono text-red-400 mt-2 whitespace-pre-wrap break-all">
                  {this.state.error.toString()}
                  {this.state.error.stack && `\n\n${this.state.error.stack}`}
                </p>
              </details>
            )}
            
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={this.handleReset}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 bg-amber-500 hover:bg-amber-600 text-black font-extrabold rounded-xl transition-all"
              >
                <RefreshCw className="w-4 h-4" />
                <span>إعادة تحميل الصفحة</span>
              </button>
              <button
                onClick={this.handleClearCache}
                className="flex items-center justify-center gap-2 px-5 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white font-bold rounded-xl transition-all"
              >
                <Trash2 className="w-4 h-4" />
                <span>مسح الكاش المؤقت</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GlobalErrorBoundary>
      <App />
    </GlobalErrorBoundary>
  </StrictMode>
);
