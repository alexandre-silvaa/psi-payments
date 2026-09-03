import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { LoginPage } from "@/features/auth/login/pages/login.page";
import { SignUpPage } from "@/features/auth/signup/pages/signup.page";
import { DashboardPage } from "@/features/dashboard/pages/dashboard.page";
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
            element: <div className="p-4">Clientes (Em breve)</div>,
          },
          {
            path: "/payments",
            element: <div className="p-4">Pagamentos (Em breve)</div>,
          },
        ],
      },
    ],
  },
]);

export function AppRoutes() {
  return <RouterProvider router={router} />;
}
