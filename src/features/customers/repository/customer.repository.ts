import type {
  PaginatedResponse,
  PaginationParams,
} from "@/shared/@types/pagination.types";
import type {
  Customer,
  CustomerBillingPlan,
  CustomerFilters,
  CustomerOption,
  CustomerWithBillingPlan,
  SaveCustomerDTO,
} from "../types/customer.types";
import { supabase } from "@/shared/infrastructure/supabase/supabase.client";

type CustomerRow = Customer & {
  billing_plans: (CustomerBillingPlan & { created_at: string })[] | null;
};

/** Plano ativo mais recente (o embed já vem filtrado por is_active). */
function toCustomerWithBillingPlan(row: CustomerRow): CustomerWithBillingPlan {
  const { billing_plans, ...customer } = row;
  const plans = [...(billing_plans ?? [])].sort((a, b) =>
    b.created_at.localeCompare(a.created_at),
  );
  const latest = plans[0];

  return {
    ...customer,
    billingPlan: latest
      ? {
          id: latest.id,
          type: latest.type,
          amount: latest.amount,
          amount_mode: latest.amount_mode,
          occurrences_per_month: latest.occurrences_per_month,
          start_date: latest.start_date,
          is_active: latest.is_active,
        }
      : null,
  };
}

/** Remove caracteres que fazem parte da sintaxe do filtro `.or()` do PostgREST. */
function sanitizeSearch(value: string) {
  return value.replace(/[,()\\]/g, " ").trim();
}

export const customerRepository = {
  async list(
    params: PaginationParams<CustomerFilters>,
  ): Promise<PaginatedResponse<CustomerWithBillingPlan>> {
    const { page, pageSize, filters } = params;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    const billingType =
      filters?.billingType && filters.billingType !== "all"
        ? filters.billingType
        : null;

    // Com filtro de modalidade, o embed precisa ser !inner para restringir os pacientes.
    let query = billingType
      ? supabase
          .from("customers")
          .select(
            "*, billing_plans!inner(id, type, amount, amount_mode, occurrences_per_month, start_date, is_active, created_at)",
            { count: "exact" },
          )
          .eq("billing_plans.type", billingType)
      : supabase
          .from("customers")
          .select(
            "*, billing_plans(id, type, amount, amount_mode, occurrences_per_month, start_date, is_active, created_at)",
            { count: "exact" },
          );

    query = query.eq("billing_plans.is_active", true);

    const search = filters?.search ? sanitizeSearch(filters.search) : "";
    if (search) {
      const term = `%${search}%`;
      query = query.or(`name.ilike.${term},email.ilike.${term}`);
    }

    if (filters?.isActive !== undefined && filters.isActive !== "all") {
      query = query.eq("is_active", filters.isActive);
    }

    const { data, count, error } = await query
      .order("name", { ascending: true })
      .range(from, to);

    if (error) {
      throw error;
    }

    const total = count ?? 0;

    return {
      data: (data ?? []).map(toCustomerWithBillingPlan),
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  },

  async getById(id: string): Promise<CustomerWithBillingPlan> {
    const { data, error } = await supabase
      .from("customers")
      .select(
        "*, billing_plans(id, type, amount, amount_mode, occurrences_per_month, start_date, is_active, created_at)",
      )
      .eq("id", id)
      .eq("billing_plans.is_active", true)
      .single();

    if (error) {
      throw error;
    }

    return toCustomerWithBillingPlan(data);
  },

  async countActive(): Promise<number> {
    const { count, error } = await supabase
      .from("customers")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true);

    if (error) {
      throw error;
    }

    return count ?? 0;
  },

  /**
   * Opções para seletores (ex.: formulário de cobrança): pacientes ativos com o
   * plano ativo, apenas colunas necessárias, ordenados por nome.
   */
  async listOptions(): Promise<CustomerOption[]> {
    const { data, error } = await supabase
      .from("customers")
      .select(
        "id, name, billing_plans(id, type, amount, amount_mode, occurrences_per_month, start_date, is_active, created_at)",
      )
      .eq("is_active", true)
      .eq("billing_plans.is_active", true)
      .order("name", { ascending: true });

    if (error) {
      throw error;
    }

    return (data ?? []).map((row) => {
      const latest = [...(row.billing_plans ?? [])].sort((a, b) =>
        b.created_at.localeCompare(a.created_at),
      )[0];

      return {
        id: row.id,
        name: row.name,
        billingPlan: latest
          ? {
              id: latest.id,
              type: latest.type,
              amount: latest.amount,
              amount_mode: latest.amount_mode,
              occurrences_per_month: latest.occurrences_per_month,
              start_date: latest.start_date,
              is_active: latest.is_active,
            }
          : null,
      };
    });
  },

  /** Cria (sem `id`) ou atualiza paciente + plano ativo numa única transação. */
  async save(data: SaveCustomerDTO, id?: string): Promise<Customer> {
    const { data: customer, error } = await supabase.rpc(
      "save_customer_with_billing_plan",
      {
        p_customer_id: id ?? null,
        p_name: data.name,
        p_email: data.email || null,
        p_phone: data.phone || null,
        p_notes: data.notes || null,
        p_plan_type: data.billingType,
        p_amount: data.amount,
        p_amount_mode: data.amountMode,
        p_occurrences_per_month: data.occurrencesPerMonth,
        p_start_date: data.startDate,
      },
    );

    if (error) {
      throw error;
    }

    return customer;
  },

  /** Inativação lógica: clientes não são excluídos fisicamente. */
  async setActive(id: string, isActive: boolean): Promise<Customer> {
    const { data, error } = await supabase
      .from("customers")
      .update({ is_active: isActive })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  },
};
