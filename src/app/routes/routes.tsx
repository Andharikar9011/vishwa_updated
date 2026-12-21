import { lazy, Suspense, type ReactElement } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { MainLayout } from "../layouts/MainLayout";
import { useWorkStore } from "@/features/workManagement/useWorkStore";

// ----------------------------------------------------
// Lazy-Loaded Application Modules
// ----------------------------------------------------

const LoginPage = lazy(
  () => import("@/features/workManagement/pages/LoginPage")
);
const RoleDashboardPage = lazy(
  () => import("@/features/workManagement/pages/RoleDashboardPage")
);
const WorkOrdersPage = lazy(
  () => import("@/features/workManagement/pages/WorkOrdersPage")
);
const QrTrackingPage = lazy(
  () => import("@/features/workManagement/pages/QrTrackingPage")
);
const UsersRbacPage = lazy(
  () => import("@/features/workManagement/pages/UsersRbacPage")
);
const OrganizationPage = lazy(
  () => import("@/features/workManagement/pages/OrganizationPage")
);
const WorkflowSettingsPage = lazy(
  () => import("@/features/workManagement/pages/WorkflowSettingsPage")
);
const ReportsPage = lazy(
  () => import("@/features/workManagement/pages/ReportsPage")
);
const AuditNotificationsPage = lazy(
  () => import("@/features/workManagement/pages/AuditNotificationsPage")
);
const UnauthorizedPage = lazy(
  () => import("@/shared/pages/unauthorized/UnauthorizedPage")
);
const NotFoundPage = lazy(() => import("@/shared/pages/notfound/NotFoundPage"));

// ----------------------------------------------------
// Loading Fallback
// ----------------------------------------------------

function PageLoader() {
  return (
    <div className="w-full h-96 flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400">
      <Loader2 size={32} className="animate-spin text-blue-600 dark:text-blue-400" />
      <span className="text-xs font-semibold tracking-wide uppercase">
        Loading Module...
      </span>
    </div>
  );
}

// ----------------------------------------------------
// Auth & Dynamic RBAC Route Guard
// ----------------------------------------------------

function RequireAuth({
  children,
  requiredPermission,
}: {
  children: ReactElement;
  requiredPermission?: string;
}) {
  const isAuthenticated = useWorkStore((s) => s.isAuthenticated);
  const hasPermission = useWorkStore((s) => s.hasPermission);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (requiredPermission && !hasPermission(requiredPermission)) {
    return <Navigate to="/unauthorized" replace />;
  }
  return children;
}

// ----------------------------------------------------
// Application Router
// ----------------------------------------------------

export function AppRouter() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <RequireAuth>
              <MainLayout
                pageTitle="Home"
                pageSubtitle="Simple daily work view — 4 easy steps"
              >
                <RoleDashboardPage />
              </MainLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/dashboard"
          element={
            <RequireAuth>
              <MainLayout
                pageTitle="Home"
                pageSubtitle="Simple daily work view — 4 easy steps"
              >
                <RoleDashboardPage />
              </MainLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/work-orders"
          element={
            <RequireAuth>
              <MainLayout
                pageTitle="Work List"
                pageSubtitle="Open any job to see step, add photo, sign & finish"
              >
                <WorkOrdersPage />
              </MainLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/qr-tracking"
          element={
            <RequireAuth>
              <MainLayout
                pageTitle="Scan QR"
                pageSubtitle="Scan sticker to start or end work"
              >
                <QrTrackingPage />
              </MainLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/reports"
          element={
            <RequireAuth requiredPermission="reports.view">
              <MainLayout
                pageTitle="Reports"
                pageSubtitle="See done, running & late jobs"
              >
                <ReportsPage />
              </MainLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/audit-logs"
          element={
            <RequireAuth requiredPermission="audit.view">
              <MainLayout
                pageTitle="Alerts"
                pageSubtitle="Messages & work history"
              >
                <AuditNotificationsPage />
              </MainLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/users-rbac"
          element={
            <RequireAuth requiredPermission="users.view">
              <MainLayout
                pageTitle="People & Roles"
                pageSubtitle="Add workers & set who can do what"
              >
                <UsersRbacPage />
              </MainLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/organization"
          element={
            <RequireAuth requiredPermission="org.view">
              <MainLayout
                pageTitle="Plant & Machines"
                pageSubtitle="Factories, teams & machine QR stickers"
              >
                <OrganizationPage />
              </MainLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/workflow-settings"
          element={
            <RequireAuth requiredPermission="workflow.manage">
              <MainLayout
                pageTitle="Rules & Setup"
                pageSubtitle="Set steps, photo & sign rules"
              >
                <WorkflowSettingsPage />
              </MainLayout>
            </RequireAuth>
          }
        />

        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
