import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { LoginPage } from "@/features/auth/login/pages/login.page";
import { SignUpPage } from "@/features/auth/signup/pages/signup.page";
import { ProtectedRoute } from "./protected-route";
import { PublicRoute } from "./public-route";

const router = createBrowserRouter([
  // Rotas públicas (apenas deslogados)
  {
    element: <PublicRoute />,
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
    children: [
      {
        path: "/",
        element: <div className="p-8">Dashboard (Em breve)</div>,
      },
      {
        path: "/customers",
        element: <div className="p-8">Clientes (Em breve)</div>,
      },
      {
        path: "/payments",
        element: <div className="p-8">Pagamentos (Em breve)</div>,
      },
    ],
  },
]);

export function AppRoutes() {
  return <RouterProvider router={router} />;
}
