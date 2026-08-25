import { type QueryKey, useQuery } from "@tanstack/react-query";

type AppQueryOptions<TData> = {
  queryKey: QueryKey;
  queryFn: () => Promise<TData>;
  enabled?: boolean;
};

export function useAppQuery<TData>({
  queryKey,
  queryFn,
  enabled = true,
}: AppQueryOptions<TData>) {
  return useQuery({
    queryKey,
    queryFn,
    enabled,
    staleTime: 60_000,
    retry: 1,
  });
}
