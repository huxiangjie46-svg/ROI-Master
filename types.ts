
export interface ROIProject {
  id: string;
  name: string;
  roi: number;
  netProfit: number;
  date: string;
  initialCost: number;
  monthlyCost: number;
  duration: number;
  revenue: number;
  icon?: string;
  color?: string;
}

export interface ComparisonData {
  projectA: ROIProject;
  projectB: ROIProject;
}

export enum PageType {
  HOME = 'home',
  ANALYSIS = 'analysis',
  HISTORY = 'history',
  ABOUT = 'about'
}
