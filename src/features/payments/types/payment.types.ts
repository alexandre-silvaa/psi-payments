export type PaymentStatus = "paid" | "pending" | "overdue";

export type PaymentMethod = "pix" | "credit_card" | "debit_card" | "bank_transfer" | "cash";

export type PaymentBillingType = "monthly" | "package" | "single";

export type Payment = {
  id: string;
  customerId: string;
  customerName: string;
  amount: number;
  dueDate: string; // YYYY-MM-DD
  paidAt?: string | null;
  status: PaymentStatus;
  method?: PaymentMethod | null;
  billingType: PaymentBillingType;
  referenceMonth?: string; // MM/YYYY
  notes?: string;
  createdAt: string;
  updatedAt?: string;
};

export type PaymentFilters = {
  search?: string;
  status?: PaymentStatus | "all";
  billingType?: PaymentBillingType | "all";
  month?: string; // YYYY-MM ou all
};

export type CreatePaymentDTO = {
  customerId: string;
  amount: number;
  dueDate: string;
  billingType: PaymentBillingType;
  referenceMonth?: string;
  method?: PaymentMethod;
  notes?: string;
};

export type MarkAsPaidDTO = {
  paymentId: string;
  paidAt: string;
  method: PaymentMethod;
};

export type UpdatePaymentDTO = Partial<CreatePaymentDTO> & {
  status?: PaymentStatus;
  paidAt?: string | null;
};
