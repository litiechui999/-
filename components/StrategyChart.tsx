import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceDot,
  ReferenceArea
} from 'recharts';
import { ChartDataPoint } from '../types';

interface StrategyChartProps {
  data: ChartDataPoint[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border border-slate-200 shadow-lg rounded-lg text-xs">
        <p className="font-bold text-slate-700 mb-1">{label}</p>
        <p className="text-blue-600">Price: {payload[0].value}</p>
        <p className="text-orange-500">MA20: {payload[1].value}</p>
        <p className="text-slate-500">MA50: {payload[2].value}</p>
      </div>
    );
  }
  return null;
};

const StrategyChart: React.FC<StrategyChartProps> = ({ data }) => {
  return (
    <div className="w-full h-[400px] bg-white rounded-xl shadow-sm border border-slate-100 p-4">
      <h3 className="text-sm font-semibold text-slate-500 mb-4 uppercase tracking-wider">Strategy Simulation: MA Crossover</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis 
            dataKey="day" 
            tick={{ fontSize: 10, fill: '#64748b' }} 
            axisLine={false}
            tickLine={false}
          />
          <YAxis 
            domain={['auto', 'auto']} 
            tick={{ fontSize: 10, fill: '#64748b' }} 
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
          
          <Line 
            type="monotone" 
            dataKey="price" 
            stroke="#2563eb" 
            strokeWidth={2} 
            dot={false} 
            name="Price (价格)"
          />
          <Line 
            type="monotone" 
            dataKey="ma20" 
            stroke="#f97316" 
            strokeWidth={2} 
            dot={false} 
            name="MA20 (Short)" 
          />
          <Line 
            type="monotone" 
            dataKey="ma50" 
            stroke="#0f172a" 
            strokeWidth={2} 
            strokeDasharray="5 5"
            dot={false} 
            name="MA50 (Mid)" 
          />

          {/* Golden Cross Annotation */}
          <ReferenceDot x="Day 15" y={108} r={6} fill="#22c55e" stroke="none" />
          <ReferenceArea x1="Day 15" x2="Day 18" y1={100} y2={140} stroke="none" fill="#22c55e" fillOpacity={0.1} />
        </LineChart>
      </ResponsiveContainer>
      <div className="mt-2 flex items-center justify-center gap-6 text-xs text-slate-500">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <span>Buy Signal (Golden Cross)</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <span>Sell Signal (Death Cross)</span>
        </div>
      </div>
    </div>
  );
};

export default StrategyChart;