import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { LoginPage } from "@/features/auth/login/pages/login.page";
import { SignUpPage } from "@/features/auth/signup/pages/signup.page";
import { CustomersPage } from "@/features/customers/pages/customers.page";
import { CustomerDetailsPage } from "@/features/customers/pages/customer-details.page";
import { DashboardPage } from "@/features/dashboard/pages/dashboard.page";
import { PaymentsPage } from "@/features/payments/pages/payments.page";
import { DashboardLayout } from "@/shared/layouts/dashboard.layout";
import { ProtectedRoute } from "./protected-route";
import { PublicRoute } from "./public-route";
import { RouteErrorBoundary } from "./error-boundary";

const router = createBrowserRouter([
  // Rotas públicas (apenas deslogados)
  {
    element: <PublicRoute />,
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        path: "/login",
        element: <LoginPage />,
      },
      {
        path: "/signup",
        element: <SignUpPage />,
      },
    ],
  },

  // Rotas protegidas (apenas autenticados)
  {
    element: <ProtectedRoute />,
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          {
            path: "/",
            element: <DashboardPage />,
          },
          {
            path: "/customers",
            element: <CustomersPage />,
          },
          {
            path: "/customers/:id",
            element: <CustomerDetailsPage />,
          },
          {
            path: "/payments",
            element: <PaymentsPage />,
          },
        ],
      },
    ],
  },
]);

export function AppRoutes() {
  return <RouterProvider router={router} />;
}
