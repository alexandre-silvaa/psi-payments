import type {
  PaginatedResponse,
  PaginationParams,
} from "@/shared/@types/pagination.types";
import type {
  Payment,
  PaymentFilters,
  CreatePaymentDTO,
  UpdatePaymentDTO,
  MarkAsPaidDTO,
} from "../types/payment.types";

export const paymentRepository = {
  async list(
    _params: PaginationParams<PaymentFilters>
  ): Promise<PaginatedResponse<Payment>> {
    // Implementação via Supabase preparada para o usuário integrar
    throw new Error("Método não implementado. Conecte com o Supabase.");
  },

  async getById(_id: string): Promise<Payment> {
    // Implementação via Supabase preparada para o usuário integrar
    throw new Error("Método não implementado. Conecte com o Supabase.");
  },

  async create(_data: CreatePaymentDTO): Promise<Payment> {
    // Implementação via Supabase preparada para o usuário integrar
    throw new Error("Método não implementado. Conecte com o Supabase.");
  },

  async update(_id: string, _data: UpdatePaymentDTO): Promise<Payment> {
    // Implementação via Supabase preparada para o usuário integrar
    throw new Error("Método não implementado. Conecte com o Supabase.");
  },

  async markAsPaid(_data: MarkAsPaidDTO): Promise<Payment> {
    // Implementação via Supabase preparada para o usuário integrar
    throw new Error("Método não implementado. Conecte com o Supabase.");
  },

  async delete(_id: string): Promise<void> {
    // Implementação via Supabase preparada para o usuário integrar
    throw new Error("Método não implementado. Conecte com o Supabase.");
  },
};
