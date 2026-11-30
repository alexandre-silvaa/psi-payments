export const paymentKeys = {
  all: ["payments"] as const,
  lists: () => [...paymentKeys.all, "list"] as const,
  customerList: (customerId: string) =>
    [...paymentKeys.lists(), "customer", customerId] as const,
  openByDueDate: (overdue: boolean, limit: number) =>
    [...paymentKeys.all, "open-by-due-date", { overdue, limit }] as const,
  summary: (from: string, to: string) =>
    [...paymentKeys.all, "summary", { from, to }] as const,
};
