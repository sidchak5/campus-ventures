import {
  Navigate,
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { Toaster } from "sonner";
import { Layout } from "./components/Layout";
import { LoginPage } from "./components/LoginPage";
import { AuthProvider, useAuth } from "./hooks/useAuth";
import { CartProvider } from "./hooks/useCart";

import CommunityPage from "./pages/CommunityPage";
import DashboardPage from "./pages/DashboardPage";
import EventsPage from "./pages/EventsPage";
import HomePage from "./pages/HomePage";
import { MarketplacePage } from "./pages/MarketplacePage";
import ProfilePage from "./pages/ProfilePage";

// ── Auth guard ─────────────────────────────────────────────────────────────────
function AuthGuard() {
  const { isAuthenticated, isInitializing, user } = useAuth();

  // Still loading auth state
  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center animate-pulse">
            <span className="text-primary-foreground font-bold text-lg">
              CV
            </span>
          </div>
          <p className="text-muted-foreground text-sm">
            Loading Campus Ventures…
          </p>
        </div>
      </div>
    );
  }

  // Not authenticated → show login
  if (!isAuthenticated) {
    return <LoginPage />;
  }

  // Authenticated but no profile → show login for registration
  if (!user) {
    return <LoginPage />;
  }

  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

// ── Routes ─────────────────────────────────────────────────────────────────────
const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <Toaster
        position="top-right"
        toastOptions={{
          className: "bg-card border-border text-foreground",
        }}
      />
    </>
  ),
});

const appRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: AuthGuard,
});

const homeRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "home",
  component: HomePage,
});

const marketplaceRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "marketplace",
  component: MarketplacePage,
});

const dashboardRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "dashboard",
  component: DashboardPage,
});

const eventsRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "events",
  component: EventsPage,
});

const communityRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "community",
  component: CommunityPage,
});

const profileRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "profile",
  component: ProfilePage,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "login",
  component: LoginPage,
});

const indexRoute = createRoute({
  getParentRoute: () => appRoute,
  path: "",
  component: () => <Navigate to="/home" />,
});

const routeTree = rootRoute.addChildren([
  loginRoute,
  appRoute.addChildren([
    indexRoute,
    homeRoute,
    marketplaceRoute,
    dashboardRoute,
    eventsRoute,
    communityRoute,
    profileRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

// ── App ────────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <RouterProvider router={router} />
      </CartProvider>
    </AuthProvider>
  );
}
