export type DashboardMetric = {
  title: string;
  value: string;
  description: string;
  trend?: string;
  trendPositive?: boolean | null;
};

export type DashboardRecentPayment = {
  id: string;
  patientName: string;
  type: "monthly" | "package" | "single";
  amount: number;
  status: "paid" | "pending" | "overdue";
  dueDate: string;
};

export type DashboardSummary = {
  receivedThisMonth: number;
  receivedCount: number;
  pendingTotal: number;
  pendingCount: number;
  overdueTotal: number;
  overdueCount: number;
  activePatientsCount: number;
  recentPayments: DashboardRecentPayment[];
};
