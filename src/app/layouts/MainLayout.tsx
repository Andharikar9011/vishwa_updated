import { useMemo, useState, type FC, type ReactNode } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { Sidebar, TopNav, AiSidebar } from "@/shared/ui";
import { local } from "@/shared/lib/Storage/localstorage";
import { clearSessionData } from "@/shared/lib/Storage/sessionstorage";
import { SIDEBAR_MENU } from "@/app/menu/menuItems";
import { useWorkStore } from "@/features/workManagement/useWorkStore";

// ----------------------------------------------------
// Route Permission Map for Dynamic Sidebar Filtering
// ----------------------------------------------------

const MENU_PERMISSION_MAP: Record<string, string> = {
  dashboard: "dashboard.view",
  "work-orders": "work.view",
  "qr-tracking": "qr.scan",
  reports: "reports.view",
  "audit-logs": "audit.view",
  "users-rbac": "users.view",
  organization: "org.view",
  "workflow-settings": "workflow.manage",
};

// ==================== Main Layout ====================

export interface MainLayoutProps {
  children?: ReactNode;
  pageTitle?: string;
  pageSubtitle?: string;
  resizableSidebar?: boolean;
  user?: {
    name?: string;
    email?: string;
    avatar?: string;
    role?: string;
    roles?: string[];
  };
  onLogout?: () => void;
}

// ==================== Layout Component ====================

export const MainLayout: FC<MainLayoutProps> = ({
  children,
  pageTitle = "Dashboard",
  pageSubtitle,
  resizableSidebar = true,
  user: customUser,
  onLogout,
}) => {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);

  const activeUser = useWorkStore((s) => s.users.find((u) => u.id === s.currentUserId) || s.users[0]);
  const activeRole = useWorkStore((s) => s.roles.find((r) => r.id === activeUser?.roleId));
  const storeLogout = useWorkStore((s) => s.logout);

  // Filter sidebar sections dynamically based on the active role's permissions.
  const filteredMenu = useMemo(() => {
    const permissions = activeRole?.permissions || [];
    return SIDEBAR_MENU.map((section) => ({
      ...section,
      items: section.items.filter((item) => {
        const needed = MENU_PERMISSION_MAP[item.key];
        return !needed || permissions.includes(needed);
      }),
    })).filter((section) => section.items.length > 0);
  }, [activeRole]);

  // Clear local and temporary session data and redirect the user to login after logout.
  const handleLogout = () => {
    local.clear();
    clearSessionData();
    storeLogout();
    if (onLogout) onLogout();
    navigate("/login", { replace: true });
  };

  // Build the display role from custom props or the active RBAC role.
  const displayRole = (() => {
    if (customUser?.roles?.length) return customUser.roles.join(", ");
    return customUser?.role || activeRole?.name || "";
  })();

  // Normalize user data before passing it to layout components.
  const currentUser = {
    name: customUser?.name || activeUser?.name || "",
    email: customUser?.email || activeUser?.email || "",
    avatar: customUser?.avatar,
    role: displayRole,
    roles: customUser?.roles || (displayRole ? [displayRole] : undefined),
  };

  return (
    // ==================== Application Shell ====================
    <div className="h-screen w-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-row overflow-hidden font-sans antialiased selection:bg-indigo-500 selection:text-white relative">

      {/* ==================== Navigation Sidebar ==================== */}
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
        resizable={resizableSidebar}
        menu={filteredMenu}
        user={{
          name: currentUser.name || "",
          email: currentUser.email || "",
          avatar: currentUser.avatar,
          roles: currentUser.roles,
        }}
        onLogout={handleLogout}
        side="left"
      />

      {/* ==================== Main Content ==================== */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden transition-all duration-300">

        {/* ==================== Top Navigation ==================== */}
        <TopNav
          title={pageTitle}
          subtitle={pageSubtitle}
          user={{
            name: currentUser.name,
            email: currentUser.email,
            avatar: currentUser.avatar,
            role: currentUser.role,
          }}
          collapsed={collapsed}
          onToggleSidebar={() => setCollapsed((prev) => !prev)}
          onMobileMenuOpen={() => setIsMobileOpen(true)}
          onToggleAi={() => setIsAiOpen((prev) => !prev)}
          isAiOpen={isAiOpen}
          onLogout={handleLogout}
        />

        {/* ==================== Page Content ==================== */}
        <main className="flex-1 overflow-y-auto p-2 md:p-4 lg:p-2 scrollbar-thin animate-in fade-in duration-200">
          <div className="w-full max-w-screen mx-auto">
            {children || <Outlet />}
          </div>
        </main>
      </div>

      {/* ==================== AI Component Sidebar (Right Side - Flex Layout Shift) ==================== */}
      <AiSidebar
        isOpen={isAiOpen}
        onClose={() => setIsAiOpen(false)}
        side="right"
        resizable={true}
      />
    </div>
  );
};