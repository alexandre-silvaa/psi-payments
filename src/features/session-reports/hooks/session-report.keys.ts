export const sessionReportKeys = {
  all: ["session-reports"] as const,
  byCustomer: (customerId: string) => [...sessionReportKeys.all, "customer", customerId] as const,
  reports: (customerId: string) => [...sessionReportKeys.byCustomer(customerId), "list"] as const,
  detail: (customerId: string, id: string) =>
    [...sessionReportKeys.byCustomer(customerId), "detail", id] as const,
  messages: (customerId: string) => [...sessionReportKeys.byCustomer(customerId), "messages"] as const,
};
