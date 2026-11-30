import { Outlet } from "react-router-dom";
import { AppSidebar } from "@/shared/components/app-sidebar/app-sidebar";
import { Separator } from "@/shared/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/shared/components/ui/sidebar";

export function DashboardLayout() {
  return (
    <SidebarProvider>
      <AppSidebar />

      {/* min-w-0 impede que tabelas largas estourem a largura do conteúdo. */}
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 rounded-t-xl border-b border-border bg-background/80 px-4 backdrop-blur-md lg:px-6">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-1 h-4 md:hidden" />
          <span className="text-sm font-semibold md:hidden">Psi Payments</span>
        </header>

        {/* SidebarInset já renderiza <main>; aqui é apenas o container do conteúdo. */}
        <div className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
