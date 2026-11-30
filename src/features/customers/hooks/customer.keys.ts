export const customerKeys = {
  all: ["customers"] as const,
  lists: () => [...customerKeys.all, "list"] as const,
  options: () => [...customerKeys.all, "options"] as const,
  activeCount: () => [...customerKeys.all, "active-count"] as const,
  detail: (id: string) => [...customerKeys.all, "detail", id] as const,
};
