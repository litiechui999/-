import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, 
  Sparkles, 
  BarChart3, 
  FileText, 
  RefreshCcw,
  AlertCircle
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import StrategyChart from './components/StrategyChart';
import MetricsPanel from './components/MetricsPanel';
import { analyzeStrategyImage } from './services/geminiService';
import { ChartDataPoint, AnalysisStatus, StrategyMetrics } from './types';

// Mock Data simulating a Golden Cross trend
const MOCK_DATA: ChartDataPoint[] = Array.from({ length: 40 }, (_, i) => {
  const x = i;
  // Simulating a trend where price starts low, crosses up, then stabilizes
  const price = 100 + (x > 15 ? (x - 15) * 3 : Math.sin(x) * 2) + Math.random() * 5; 
  // MA20 is faster
  const ma20 = 100 + (x > 18 ? (x - 18) * 2.5 : 0); 
  // MA50 is slower
  const ma50 = 102 + (x > 25 ? (x - 25) * 1.5 : -1); 

  return {
    day: `Day ${i + 1}`,
    price: parseFloat(price.toFixed(2)),
    ma20: parseFloat(ma20.toFixed(2)),
    ma50: parseFloat(ma50.toFixed(2)),
  };
});

const DEFAULT_METRICS: StrategyMetrics = {
  maPeriod: "MA20 / MA50",
  riskReward: "1:3",
  holdingPeriod: "7-30 Days",
  winRate: "62%"
};

const DEFAULT_ANALYSIS = `
### 趋势跟踪策略 (Trend Following Strategy)

**核心逻辑 (Core Logic)**
该策略基于“顺势而为”的理念。通过观察短期均线（MA20）与中期均线（MA50）的关系来判断市场趋势。当短期成本超过中期成本时，意味着近期买入力量增强，趋势可能向上。

**入场信号 (Entry Signal)**
*   **黄金交叉 (Golden Cross)**: 当 MA20（橙色线）由下向上穿过 MA50（黑色线）时，确认为上升趋势启动，这是标准的买入信号。

**离场与风控 (Exit & Risk)**
*   **止损 (Stop Loss)**: 设置在交叉点下方的最近一个支撑位或 swing low。
*   **止盈 (Take Profit)**: 采用趋势跟随止盈，即当价格跌破 MA20 或出现“死亡交叉”时离场。
*   **风险收益比**: 目标维持在 1:3 以上，确保即使胜率只有 40-50% 也能长期获利。

**总结**
这是一个经典的趋势跟踪系统，适合波段操作。关键在于耐心等待“确认”信号，并严格执行止损以保护本金。
`;

export default function App() {
  const [activeTab, setActiveTab] = useState<'demo' | 'analyze'>('demo');
  const [analysisText, setAnalysisText] = useState<string>(DEFAULT_ANALYSIS);
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-switch to analyze tab if user selects a file
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setActiveTab('analyze');
    setStatus(AnalysisStatus.ANALYZING);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        // Strip the data URL prefix (e.g., "data:image/png;base64,")
        const base64Data = base64String.split(',')[1];
        const mimeType = file.type;

        try {
          const result = await analyzeStrategyImage(base64Data, mimeType);
          setAnalysisText(result);
          setStatus(AnalysisStatus.COMPLETED);
        } catch (error) {
          console.error(error);
          setStatus(AnalysisStatus.ERROR);
          setAnalysisText("Sorry, I encountered an error analyzing the strategy image. Please ensure your API key is valid and try again.");
        }
      };
      reader.readAsDataURL(file);
    } catch (e) {
      setStatus(AnalysisStatus.ERROR);
    }
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-blue-500">
              TrendStrategy AI
            </h1>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => setActiveTab('demo')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${activeTab === 'demo' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100'}`}
            >
              Overview & Demo
            </button>
            <button 
              onClick={() => setActiveTab('analyze')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${activeTab === 'analyze' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100'}`}
            >
              AI Analysis
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        
        {/* Intro Section */}
        <div className="mb-8 text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-900 mb-3">
            {activeTab === 'demo' ? 'Trend Following System' : 'Analyze Your Strategy'}
          </h2>
          <p className="text-slate-500 text-lg">
            {activeTab === 'demo' 
              ? 'A data-driven investment path: Identify, Follow, and Profit.'
              : 'Upload a chart image to generate a professional natural language description.'}
          </p>
        </div>

        {/* Metrics Panel (Always visible for context, or dynamic based on analysis could be cool, but static for now matching the prompt) */}
        <MetricsPanel metrics={DEFAULT_METRICS} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Visuals */}
          <div className="lg:col-span-7 space-y-6">
             {activeTab === 'demo' ? (
                <StrategyChart data={MOCK_DATA} />
             ) : (
               <div 
                 onClick={triggerUpload}
                 className={`w-full h-[400px] border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all group
                  ${status === AnalysisStatus.ANALYZING ? 'border-blue-400 bg-blue-50' : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'}
                 `}
               >
                 <input 
                   type="file" 
                   ref={fileInputRef} 
                   onChange={handleFileUpload} 
                   className="hidden" 
                   accept="image/*"
                 />
                 
                 {status === AnalysisStatus.ANALYZING ? (
                   <div className="flex flex-col items-center animate-pulse">
                     <RefreshCcw className="w-10 h-10 text-blue-500 animate-spin mb-4" />
                     <p className="text-blue-600 font-medium">Analyzing Strategy Pattern...</p>
                   </div>
                 ) : (
                   <div className="flex flex-col items-center text-slate-400 group-hover:text-blue-500 transition-colors">
                      <div className="bg-white p-4 rounded-full shadow-sm mb-4">
                        <Upload className="w-8 h-8" />
                      </div>
                      <p className="font-semibold text-lg text-slate-700">Click to Upload Chart</p>
                      <p className="text-sm mt-2">Supports JPG, PNG (Max 5MB)</p>
                   </div>
                 )}
               </div>
             )}

             {/* Legend / Info Box */}
             <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
                <h4 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-slate-400" />
                  Key Strategy Concepts
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center shrink-0">
                      <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                    </div>
                    <div>
                      <span className="block font-medium text-slate-700">Entry (Long)</span>
                      <span className="text-slate-500">MA20 crosses above MA50. Trend confirmation.</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center shrink-0">
                      <div className="w-2 h-2 bg-red-600 rounded-full"></div>
                    </div>
                    <div>
                      <span className="block font-medium text-slate-700">Stop Loss</span>
                      <span className="text-slate-500">Below the recent swing low or crossover candle.</span>
                    </div>
                  </div>
                </div>
             </div>
          </div>

          {/* Right Column: Natural Language Description */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-xl shadow-lg border border-slate-100 h-full flex flex-col overflow-hidden">
              <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  <h3 className="font-bold text-slate-800">Strategy Description</h3>
                </div>
                {activeTab === 'analyze' && status === AnalysisStatus.COMPLETED && (
                  <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full font-medium">
                    AI Generated
                  </span>
                )}
              </div>
              
              <div className="p-6 flex-1 overflow-y-auto custom-scrollbar">
                <div className="prose prose-slate prose-sm max-w-none">
                  <ReactMarkdown
                    components={{
                      h3: ({node, ...props}) => <h3 className="text-lg font-bold text-slate-800 mt-4 mb-2" {...props} />,
                      strong: ({node, ...props}) => <strong className="font-semibold text-blue-700" {...props} />,
                      ul: ({node, ...props}) => <ul className="list-disc pl-4 space-y-2 my-2 text-slate-600" {...props} />,
                      li: ({node, ...props}) => <li className="" {...props} />,
                      p: ({node, ...props}) => <p className="leading-relaxed text-slate-600 mb-4" {...props} />
                    }}
                  >
                    {analysisText}
                  </ReactMarkdown>
                </div>
              </div>

              <div className="p-4 border-t border-slate-100 bg-slate-50">
                 <button 
                  onClick={() => {
                     // In a real app, this would likely copy to clipboard or save to PDF
                     navigator.clipboard.writeText(analysisText);
                     alert("Strategy description copied to clipboard!");
                  }}
                  className="w-full py-2.5 rounded-lg border border-slate-200 text-slate-600 font-medium hover:bg-white hover:text-slate-900 hover:shadow-sm transition-all flex items-center justify-center gap-2"
                 >
                   <FileText className="w-4 h-4" />
                   Copy Description
                 </button>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}