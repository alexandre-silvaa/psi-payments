export type PaginationParams<TFilters> = {
  page: number;
  pageSize: number;
  filters: TFilters;
};

export type PaginatedResponse<T> = {
  data: T[];

  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
};
