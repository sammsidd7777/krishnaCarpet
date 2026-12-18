import { createElement } from "react";
import { createBrowserRouter } from "react-router";
import { RootLayout } from "./layouts/RootLayout";
import { HomePage } from "./pages/HomePage";
import { CollectionsPage } from "./pages/CollectionsPage";
import { CategoryProductsPage } from "./pages/CategoryProductsPage";
import { ProductDetailsPage } from "./pages/ProductDetailsPage";
import { SearchPage } from "./pages/SearchPage";
import { ServicesPage } from "./pages/ServicesPage";
import { PortfolioPage } from "./pages/PortfolioPage";
import { AboutPage } from "./pages/AboutPage";
import { ContactPage } from "./pages/ContactPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { CarpetCalculatorPage } from "./pages/CarpetCalculatorPage";
import { AdminLoginPage } from "./pages/admin/AdminLoginPage";
import { AdminRegisterPage } from "./pages/admin/AdminRegisterPage";
import { AdminResetPasswordPage } from "./pages/admin/AdminResetPasswordPage";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";

function VisualizerLoading() {
  return createElement(
    "main",
    { className: "viz-page viz-route-loading", "aria-busy": true },
    "Opening the room studio…",
  );
}

const loadVisualizerPage = async () => {
  const { VisualizerPage } = await import("./pages/VisualizerPage");
  return { Component: VisualizerPage };
};

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      { index: true, Component: HomePage },
      { path: "collections", Component: CollectionsPage },
      { path: "collections/category/:categorySlug", Component: CategoryProductsPage },
      { path: "collections/product/:idOrSlug", Component: ProductDetailsPage },
      { path: "collections/:idOrSlug", Component: ProductDetailsPage },
      { path: "search", Component: SearchPage },
      { path: "services", Component: ServicesPage },
      { path: "portfolio", Component: PortfolioPage },
      { path: "about", Component: AboutPage },
      { path: "contact", Component: ContactPage },
      { path: "visualize", lazy: loadVisualizerPage, HydrateFallback: VisualizerLoading },
      { path: "visualizer", lazy: loadVisualizerPage, HydrateFallback: VisualizerLoading },
      { path: "carpet-calculator", Component: CarpetCalculatorPage },
      { path: "*", Component: NotFoundPage },
    ],
  },
  { path: "/admin/login", Component: AdminLoginPage },
  { path: "/admin/register", Component: AdminRegisterPage },
  { path: "/admin/reset-password", Component: AdminResetPasswordPage },
  { path: "/admin/dashboard", Component: AdminDashboardPage },
]);
