import React from 'react';
import { TrendingUp, Clock, Scale, Percent } from 'lucide-react';
import { StrategyMetrics } from '../types';

interface MetricsPanelProps {
  metrics: StrategyMetrics;
}

const MetricCard = ({ icon: Icon, label, value, colorClass }: { icon: any, label: string, value: string, colorClass: string }) => (
  <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center transition-all hover:shadow-md">
    <div className={`p-2 rounded-full ${colorClass} bg-opacity-10 mb-2`}>
      <Icon className={`w-5 h-5 ${colorClass.replace('bg-', 'text-')}`} />
    </div>
    <span className="text-xs text-slate-500 font-medium uppercase tracking-wide">{label}</span>
    <span className="text-lg font-bold text-slate-800 mt-1">{value}</span>
  </div>
);

const MetricsPanel: React.FC<MetricsPanelProps> = ({ metrics }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <MetricCard 
        icon={TrendingUp} 
        label="MA Period" 
        value={metrics.maPeriod} 
        colorClass="bg-blue-600 text-blue-600" 
      />
      <MetricCard 
        icon={Scale} 
        label="Risk/Reward" 
        value={metrics.riskReward} 
        colorClass="bg-orange-500 text-orange-500" 
      />
      <MetricCard 
        icon={Clock} 
        label="Holding Period" 
        value={metrics.holdingPeriod} 
        colorClass="bg-purple-500 text-purple-500" 
      />
      <MetricCard 
        icon={Percent} 
        label="Success Rate" 
        value={metrics.winRate} 
        colorClass="bg-green-600 text-green-600" 
      />
    </div>
  );
};

export default MetricsPanel;