export type CustomerBillingType = "monthly" | "package" | "single";

export type CustomerStatus = "active" | "inactive";

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  billingType: CustomerBillingType;
  sessionPrice: number;
  dueDay?: number;
  status: CustomerStatus;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
};

export type CustomerFilters = {
  search?: string;
  status?: CustomerStatus | "all";
  billingType?: CustomerBillingType | "all";
};

export type CreateCustomerDTO = {
  name: string;
  email: string;
  phone?: string;
  billingType: CustomerBillingType;
  sessionPrice: number;
  dueDay?: number;
  notes?: string;
};

export type UpdateCustomerDTO = Partial<CreateCustomerDTO> & {
  status?: CustomerStatus;
};
