import {
  useMutation,
  type UseMutationOptions,
  type DefaultError,
} from "@tanstack/react-query";

export function useAppMutation<
  TData = unknown,
  TError = DefaultError,
  TVariables = void,
  TContext = unknown,
>(options: UseMutationOptions<TData, TError, TVariables, TContext>) {
  return useMutation(options);
}
