import type {
  PaginatedResponse,
  PaginationParams,
} from "@/shared/@types/pagination.types";
import type {
  Customer,
  CustomerFilters,
  CreateCustomerDTO,
  UpdateCustomerDTO,
} from "../types/customer.types";

export const customerRepository = {
  async list(
    _params: PaginationParams<CustomerFilters>
  ): Promise<PaginatedResponse<Customer>> {
    // Implementação via Supabase preparada para o usuário integrar
    throw new Error("Método não implementado. Conecte com o Supabase.");
  },

  async getById(_id: string): Promise<Customer> {
    // Implementação via Supabase preparada para o usuário integrar
    throw new Error("Método não implementado. Conecte com o Supabase.");
  },

  async create(_data: CreateCustomerDTO): Promise<Customer> {
    // Implementação via Supabase preparada para o usuário integrar
    throw new Error("Método não implementado. Conecte com o Supabase.");
  },

  async update(_id: string, _data: UpdateCustomerDTO): Promise<Customer> {
    // Implementação via Supabase preparada para o usuário integrar
    throw new Error("Método não implementado. Conecte com o Supabase.");
  },

  async delete(_id: string): Promise<void> {
    // Implementação via Supabase preparada para o usuário integrar
    throw new Error("Método não implementado. Conecte com o Supabase.");
  },
};
