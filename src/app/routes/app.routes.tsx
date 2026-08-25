import { createBrowserRouter, RouterProvider } from "react-router";

const router = createBrowserRouter([
  {
    path: "/",
    element: <div>Dashboard</div>,
  },
  {
    path: "/customers",
    element: <div>Clientes</div>,
  },
  {
    path: "/payments",
    element: <div>Pagamentos</div>,
  },
]);

export function AppRoutes() {
  return <RouterProvider router={router} />;
}
