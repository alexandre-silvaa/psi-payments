import { useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  ArrowLeft,
  Bot,
  CreditCard,
  Edit2,
  Mail,
  Phone,
  Power,
  RotateCw,
  StickyNote,
  UserX,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { config } from "@/shared/config/config";
import { CustomerPaymentsCard } from "@/features/payments/components/customer-payments-card";
import { PatientAiChat } from "@/features/session-reports/components/patient-ai-chat";
import { SessionReportsCard } from "@/features/session-reports/components/session-reports-card";
import { CustomerAvatar } from "../components/customer-avatar";
import { CustomerFormDialog } from "../components/customer-form-dialog";
import { CustomerStatusBadge } from "../components/customer-status-badge";
import {
  BILLING_TYPE_LABELS,
  describeBillingPlan,
} from "../constants/billing-plan.labels";
import { useCustomer, useSetCustomerActive } from "../hooks/use-customer";
import type { CustomerWithBillingPlan } from "../types/customer.types";

function isNotFoundError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "PGRST116"
  );
}

function formatDate(value: string, pattern = "dd 'de' MMM 'de' yyyy") {
  return format(parseISO(value), pattern, { locale: ptBR });
}

export function CustomerDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: customer, isLoading, error, refetch } = useCustomer(id);

  if (isLoading) {
    return <DetailsSkeleton />;
  }

  if (error || !customer) {
    const notFound = isNotFoundError(error);
    return (
      <div className="space-y-4">
        <BackLink />
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <UserX className="size-8 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">
              {notFound
                ? "Paciente não encontrado."
                : "Não foi possível carregar o paciente."}
            </p>
            {!notFound && (
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                <RotateCw className="size-3.5" />
                Tentar novamente
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return <CustomerDetails customer={customer} />;
}

function CustomerDetails({ customer }: { customer: CustomerWithBillingPlan }) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const setActive = useSetCustomerActive(customer.id);
  const plan = customer.billingPlan;

  return (
    <div className="space-y-6">
      <BackLink />

      {/* Cabeçalho */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <CustomerAvatar name={customer.name} className="size-12 text-sm" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {customer.name}
              </h1>
              <CustomerStatusBadge isActive={customer.is_active} />
            </div>
            <p className="text-xs text-muted-foreground">
              Paciente desde {formatDate(customer.created_at)}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1 sm:flex-none"
            loading={setActive.isPending}
            onClick={() => setActive.mutate(!customer.is_active)}
          >
            <Power className="size-4" />
            {customer.is_active ? "Inativar" : "Reativar"}
          </Button>
          <Button className="flex-1 sm:flex-none" onClick={() => setIsEditOpen(true)}>
            <Edit2 className="size-4" />
            Editar
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Plano de cobrança */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CreditCard className="size-4 text-muted-foreground" />
                Plano de cobrança
              </CardTitle>
            </CardHeader>
            <CardContent>
              {plan ? (
                <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
                  <InfoItem label="Modalidade">
                    {BILLING_TYPE_LABELS[plan.type] ?? plan.type}
                  </InfoItem>
                  <InfoItem label="Valor">{describeBillingPlan(plan)}</InfoItem>
                  <InfoItem label="Início">{formatDate(plan.start_date)}</InfoItem>
                </dl>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Nenhum plano ativo.{" "}
                  <button
                    type="button"
                    className="font-medium text-foreground underline-offset-4 hover:underline"
                    onClick={() => setIsEditOpen(true)}
                  >
                    Definir plano
                  </button>
                </p>
              )}
            </CardContent>
          </Card>

          <CustomerPaymentsCard
            customerId={customer.id}
            canCreate={customer.is_active}
            billingPlanId={plan && plan.type !== "SINGLE" ? plan.id : null}
          />

          {config.features.aiReports ? (
            <>
              <PatientAiChat customerId={customer.id} />
              <SessionReportsCard customerId={customer.id} />
            </>
          ) : (
            <Card className="border-dashed">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Bot className="size-4 text-muted-foreground" />
                  Relatórios de atendimento com IA
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                    Em breve
                  </span>
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Envio de áudio após a sessão para transcrição e geração de relatório.
                </p>
              </CardHeader>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Contato</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <ContactRow icon={<Mail className="size-4" />} href={customer.email ? `mailto:${customer.email}` : undefined}>
                {customer.email}
              </ContactRow>
              <ContactRow icon={<Phone className="size-4" />} href={customer.phone ? `tel:${customer.phone.replace(/[^\d+]/g, "")}` : undefined}>
                {customer.phone}
              </ContactRow>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <StickyNote className="size-4 text-muted-foreground" />
                Observações
              </CardTitle>
            </CardHeader>
            <CardContent>
              {customer.notes ? (
                <p className="text-sm whitespace-pre-wrap text-foreground">{customer.notes}</p>
              ) : (
                <p className="text-sm text-muted-foreground">Sem observações.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <CustomerFormDialog
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        customer={customer}
      />
    </div>
  );
}

function BackLink() {
  return (
    <Link
      to="/customers"
      className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="size-4" />
      Pacientes
    </Link>
  );
}

function InfoItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium text-foreground">{children}</dd>
    </div>
  );
}

function ContactRow({
  icon,
  href,
  children,
}: {
  icon: ReactNode;
  href?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 text-muted-foreground">
      {icon}
      {href ? (
        <a href={href} className="min-w-0 truncate text-foreground hover:underline">
          {children}
        </a>
      ) : (
        <span>Não informado</span>
      )}
    </div>
  );
}

function DetailsSkeleton() {
  return (
    <div className="space-y-6" aria-label="Carregando paciente">
      <Skeleton className="h-4 w-24" />
      <div className="flex items-center gap-3">
        <Skeleton className="size-12 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-3 w-32" />
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-40 lg:col-span-2" />
        <Skeleton className="h-40" />
      </div>
    </div>
  );
}
