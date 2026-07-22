export interface OverviewFilters {
  period: string;
  region: string;
  topic: string;
}

export interface DashboardMetric {
  label: string;
  value: string;
  unit?: string;
  trend: string;
  status: 'danger' | 'primary' | 'success' | 'warning';
}

export interface MonthlyTrendItem {
  capitalMedian: number;
  month: string;
  newCount: number;
  riskIndex: number;
  revokedCount: number;
}

export interface AuthorityComparison {
  avgDays: number;
  dataQuality: number;
  name: string;
  rejectRate: number;
  status: 'abnormal' | 'normal' | 'watch';
}

export interface TopicPanel {
  description: string;
  name: string;
  problemRate: number;
  sampleSize: number;
  suggestion: string;
}

export interface ClusterRisk {
  density: number;
  id: string;
  members: number;
  name: string;
}

export interface RuleHealth {
  alertPerReviewer: number;
  avgCloseDays: number;
  falsePositiveRate: number;
  gapTodo: number;
  name: string;
  status: 'healthy' | 'review' | 'tune';
}

export interface OverviewDashboard {
  authorities: AuthorityComparison[];
  clusters: ClusterRisk[];
  filters: OverviewFilters;
  generatedAt: string;
  metrics: DashboardMetric[];
  ruleHealth: RuleHealth[];
  topics: TopicPanel[];
  trends: MonthlyTrendItem[];
}
