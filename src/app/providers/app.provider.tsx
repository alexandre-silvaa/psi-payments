import type { PropsWithChildren } from "react";
import { Toaster } from "sonner";

import { AuthProvider } from "./auth.provider";
import { QueryProvider } from "./query.provider";
import { ThemeProvider } from "./theme.provider";
import { GlobalLoadingIndicator } from "@/shared/components/global-loading-indicator/global-loading-indicator";
import { TooltipProvider } from "@/shared/components/ui/tooltip";

export function AppProvider({ children }: PropsWithChildren) {
  return (
    <ThemeProvider>
      <QueryProvider>
        <AuthProvider>
          <TooltipProvider>
            <GlobalLoadingIndicator />
            {children}

            <Toaster richColors position="top-right" />
          </TooltipProvider>
        </AuthProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}
