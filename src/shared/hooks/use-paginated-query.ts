import { useState } from "react";

import {
  keepPreviousData,
  type QueryKey,
  useQuery,
} from "@tanstack/react-query";

import type {
  PaginatedResponse,
  PaginationParams,
} from "../@types/pagination.types";

type UsePaginatedQueryParams<TData, TFilters> = {
  queryKey: QueryKey;

  queryFn: (
    params: PaginationParams<TFilters>,
  ) => Promise<PaginatedResponse<TData>>;

  initialFilters: TFilters;

  initialPage?: number;
  initialPageSize?: number;

  enabled?: boolean;
};

export function usePaginatedQuery<TData, TFilters>({
  queryKey,
  queryFn,
  initialFilters,
  initialPage = 1,
  initialPageSize = 10,
  enabled = true,
}: UsePaginatedQueryParams<TData, TFilters>) {
  const [page, setPage] = useState(initialPage);
  const [pageSize, setPageSizeState] = useState(initialPageSize);

  const [filters, setFiltersState] = useState<TFilters>(initialFilters);

  const query = useQuery({
    queryKey: [
      ...queryKey,
      {
        page,
        pageSize,
        filters,
      },
    ],

    queryFn: () =>
      queryFn({
        page,
        pageSize,
        filters,
      }),

    enabled,

    placeholderData: keepPreviousData,
  });

  const total = query.data?.pagination.total ?? 0;

  const totalPages = query.data?.pagination.totalPages ?? 0;

  const hasNextPage = totalPages > 0 && page < totalPages;

  const hasPreviousPage = page > 1;

  function nextPage() {
    if (!hasNextPage) {
      return;
    }

    setPage((current) => current + 1);
  }

  function previousPage() {
    if (!hasPreviousPage) {
      return;
    }

    setPage((current) => current - 1);
  }

  function setPageSize(value: number) {
    setPageSizeState(value);
    setPage(1);
  }

  function setFilters(value: TFilters) {
    setFiltersState(value);
    setPage(1);
  }

  function resetFilters() {
    setFiltersState(initialFilters);
    setPage(1);
  }

  function updateFilters(value: Partial<TFilters>) {
    setFiltersState((current) => ({
      ...current,
      ...value,
    }));

    setPage(1);
  }

  return {
    // Dados
    data: query.data?.data ?? [],

    // Paginação
    page,
    pageSize,
    total,
    totalPages,
    hasNextPage,
    hasPreviousPage,

    // Filtros
    filters,

    // Estados TanStack
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isRefetching: query.isRefetching,
    error: query.error,

    // Paginação
    setPage,
    setPageSize,
    nextPage,
    previousPage,

    // Filtros
    setFilters,
    resetFilters,
    updateFilters,

    // Query
    refetch: query.refetch,
  };
}
