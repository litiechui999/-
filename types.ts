export interface ChartDataPoint {
  day: string;
  price: number;
  ma20: number;
  ma50: number;
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface StrategyMetrics {
  riskReward: string;
  winRate: string;
  holdingPeriod: string;
  maPeriod: string;
}