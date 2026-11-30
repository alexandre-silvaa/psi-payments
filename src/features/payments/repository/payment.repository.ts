import type {
  PaginatedResponse,
  PaginationParams,
} from "@/shared/@types/pagination.types";
import { supabase } from "@/shared/infrastructure/supabase/supabase.client";
import { PaymentStatus } from "@/shared/types/domain.enums";
import {
  getPaymentDisplayStatus,
  todayISODate,
} from "../constants/payment.labels";
import type {
  MarkAsPaidDTO,
  Payment,
  PaymentFilters,
  PaymentRow,
  PaymentSummary,
  SavePaymentDTO,
} from "../types/payment.types";

type PaymentWithCustomerRow = PaymentRow & {
  customer: { id: string; name: string } | null;
};

function toPayment(row: PaymentWithCustomerRow, today: string): Payment {
  return { ...row, displayStatus: getPaymentDisplayStatus(row, today) };
}

/** Remove caracteres especiais da sintaxe de filtros do PostgREST. */
function sanitizeSearch(value: string) {
  return value.replace(/[,()\\%*]/g, " ").trim();
}

/** Data escolhida pelo usuário → timestamptz ao meio-dia local, evitando troca de dia por fuso. */
function toPaidAtTimestamp(date: string) {
  return new Date(`${date}T12:00:00`).toISOString();
}

async function getCurrentUserId() {
  const { data, error } = await supabase.auth.getSession();
  const userId = data.session?.user.id;

  if (error || !userId) {
    throw new Error("Usuário não autenticado.");
  }

  return userId;
}

const PAYMENT_SELECT = "*, customer:customers(id, name)";
const PAYMENT_SELECT_INNER_CUSTOMER = "*, customer:customers!inner(id, name)";

export const paymentRepository = {
  async list(
    params: PaginationParams<PaymentFilters>,
  ): Promise<PaginatedResponse<Payment>> {
    const { page, pageSize, filters } = params;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    const today = todayISODate();
    const search = filters?.search ? sanitizeSearch(filters.search) : "";

    // Busca por nome do paciente exige embed !inner para filtrar os pagamentos.
    let query = search
      ? supabase
          .from("payments")
          .select(PAYMENT_SELECT_INNER_CUSTOMER, { count: "exact" })
          .ilike("customer.name", `%${search}%`)
      : supabase.from("payments").select(PAYMENT_SELECT, { count: "exact" });

    if (filters?.customerId) {
      query = query.eq("customer_id", filters.customerId);
    }

    switch (filters?.status) {
      case "PAID":
        query = query.eq("status", PaymentStatus.PAID);
        break;
      case "CANCELED":
        query = query.eq("status", PaymentStatus.CANCELED);
        break;
      case "PENDING":
        query = query.eq("status", PaymentStatus.PENDING).gte("due_date", today);
        break;
      case "OVERDUE":
        query = query.eq("status", PaymentStatus.PENDING).lt("due_date", today);
        break;
    }

    if (filters?.dueFrom) {
      query = query.gte("due_date", filters.dueFrom);
    }

    if (filters?.dueTo) {
      query = query.lte("due_date", filters.dueTo);
    }

    const { data, count, error } = await query
      .order("due_date", { ascending: false })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      throw error;
    }

    const total = count ?? 0;

    return {
      data: (data ?? []).map((row) => toPayment(row, today)),
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  },

  /**
   * Cobranças pendentes ordenadas pelo vencimento mais próximo.
   * `overdue: true` → já vencidas; `false` → a vencer (a partir de hoje).
   */
  async listOpenByDueDate({
    overdue,
    limit,
  }: {
    overdue: boolean;
    limit: number;
  }): Promise<{ data: Payment[]; total: number }> {
    const today = todayISODate();
    const base = supabase
      .from("payments")
      .select(PAYMENT_SELECT, { count: "exact" })
      .eq("status", PaymentStatus.PENDING);

    const { data, count, error } = await (overdue
      ? base.lt("due_date", today)
      : base.gte("due_date", today))
      .order("due_date", { ascending: true })
      .limit(limit);

    if (error) {
      throw error;
    }

    return {
      data: (data ?? []).map((row) => toPayment(row, today)),
      total: count ?? 0,
    };
  },

  /**
   * Gera as cobranças do mês a partir dos planos ativos (regra no banco:
   * `generate_month_payments` / `generate_plan_payments`). Idempotente:
   * retorna apenas a quantidade de cobranças novas.
   */
  async generateForMonth(month: string, planId?: string): Promise<number> {
    const { data, error } = planId
      ? await supabase.rpc("generate_plan_payments", { p_plan_id: planId, p_month: month })
      : await supabase.rpc("generate_month_payments", { p_month: month });

    if (error) {
      throw error;
    }

    return data;
  },

  async getSummary(range: { from: string; to: string }): Promise<PaymentSummary> {
    const { data, error } = await supabase
      .rpc("get_payment_summary", {
        p_today: todayISODate(),
        p_from: range.from,
        p_to: range.to,
      })
      .single();

    if (error) {
      throw error;
    }

    return {
      receivedTotal: Number(data.received_total),
      receivedCount: Number(data.received_count),
      pendingTotal: Number(data.pending_total),
      pendingCount: Number(data.pending_count),
      overdueTotal: Number(data.overdue_total),
      overdueCount: Number(data.overdue_count),
    };
  },

  async create(data: SavePaymentDTO): Promise<PaymentRow> {
    const ownerId = await getCurrentUserId();

    const { data: payment, error } = await supabase
      .from("payments")
      .insert({
        owner_id: ownerId,
        customer_id: data.customerId,
        billing_plan_id: data.billingPlanId,
        amount: data.amount,
        due_date: data.dueDate,
        payment_method: data.method,
        notes: data.notes,
        status: PaymentStatus.PENDING,
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return payment;
  },

  async update(id: string, data: SavePaymentDTO): Promise<PaymentRow> {
    const { data: payment, error } = await supabase
      .from("payments")
      .update({
        customer_id: data.customerId,
        billing_plan_id: data.billingPlanId,
        amount: data.amount,
        due_date: data.dueDate,
        payment_method: data.method,
        notes: data.notes,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return payment;
  },

  async markAsPaid(id: string, data: MarkAsPaidDTO): Promise<PaymentRow> {
    const { data: payment, error } = await supabase
      .from("payments")
      .update({
        status: PaymentStatus.PAID,
        paid_at: toPaidAtTimestamp(data.paidOn),
        payment_method: data.method,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return payment;
  },

  /** Cancelamento lógico: pagamentos não são excluídos (histórico financeiro). */
  async cancel(id: string): Promise<PaymentRow> {
    const { data: payment, error } = await supabase
      .from("payments")
      .update({ status: PaymentStatus.CANCELED, paid_at: null })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return payment;
  },

  /** Volta para pendente (desfaz pagamento ou cancelamento). */
  async reopen(id: string): Promise<PaymentRow> {
    const { data: payment, error } = await supabase
      .from("payments")
      .update({ status: PaymentStatus.PENDING, paid_at: null })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return payment;
  },
};
