import {
  type QueryKey,
  useQuery,
  type UseQueryOptions,
} from "@tanstack/react-query";

type AppQueryOptions<TData, TError = Error> = {
  queryKey: QueryKey;
  queryFn: () => Promise<TData>;
  enabled?: boolean;
} & Omit<UseQueryOptions<TData, TError, TData, QueryKey>, "queryKey" | "queryFn">;

export function useAppQuery<TData, TError = Error>({
  queryKey,
  queryFn,
  enabled = true,
  ...options
}: AppQueryOptions<TData, TError>) {
  return useQuery({
    queryKey,
    queryFn,
    enabled,
    ...options,
  });
}
