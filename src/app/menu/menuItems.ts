import {
  LayoutDashboard,
  ClipboardList,
  QrCode,
  Users,
  Building2,
  GitBranch,
  BarChart3,
  Bell,
} from "lucide-react";
import type { MenuSection, MenuItem } from "@/shared/nav/Sidebar/types/types";

// ----------------------------------------------------
// Industrial Work Management Sidebar Menu
// ----------------------------------------------------

export const SIDEBAR_MENU: MenuSection[] = [
  {
    id: "iwms-overview",
    label: "Main Menu",
    description: "Easy daily work menu",
    items: [
      {
        id: "iwms-dashboard",
        key: "dashboard",
        label: "Home",
        icon: LayoutDashboard,
        path: "/",
        tooltip: "See all work in one place",
      },
      {
        id: "iwms-work-orders",
        key: "work-orders",
        label: "Work List",
        icon: ClipboardList,
        path: "/work-orders",
        tooltip: "Start, photo, sign & finish jobs",
      },
      {
        id: "iwms-qr",
        key: "qr-tracking",
        label: "Scan QR",
        icon: QrCode,
        path: "/qr-tracking",
        tooltip: "Scan sticker to start or end job",
      },
    ],
  },
  {
    id: "iwms-insights",
    label: "Check & Alerts",
    description: "Reports and updates",
    items: [
      {
        id: "iwms-reports",
        key: "reports",
        label: "Reports",
        icon: BarChart3,
        path: "/reports",
        tooltip: "See done & late work",
      },
      {
        id: "iwms-audit",
        key: "audit-logs",
        label: "Alerts",
        icon: Bell,
        path: "/audit-logs",
        tooltip: "Messages & work history",
      },
    ],
  },
  {
    id: "iwms-admin",
    label: "Admin Setup",
    description: "People, machines & rules",
    items: [
      {
        id: "iwms-users",
        key: "users-rbac",
        label: "People & Roles",
        icon: Users,
        path: "/users-rbac",
        tooltip: "Add workers & set who can do what",
      },
      {
        id: "iwms-org",
        key: "organization",
        label: "Plant & Machines",
        icon: Building2,
        path: "/organization",
        tooltip: "Factories, teams & machine QR",
      },
      {
        id: "iwms-workflow",
        key: "workflow-settings",
        label: "Rules & Setup",
        icon: GitBranch,
        path: "/workflow-settings",
        tooltip: "Set steps, photo & sign rules",
      },
    ],
  },
];

// ----------------------------------------------------
// Sidebar Brand Configuration
// ----------------------------------------------------

export const SIDEBAR_CONFIG = {
  companyName: "Vishwakarma Group",
  logo: `${import.meta.env.BASE_URL}vishwakarma-logo.jpg`,
  menu: SIDEBAR_MENU,
};

// ----------------------------------------------------
// Dynamic Menu Customization
// ----------------------------------------------------

export function customizeMenu(
  originalMenu: MenuSection[] = SIDEBAR_MENU,
  options?: {
    hiddenSectionIds?: string[];
    hiddenItemKeys?: string[];
    customSections?: MenuSection[];
  }
): MenuSection[] {
  if (!options) return originalMenu;

  let result = originalMenu;

  if (options.hiddenSectionIds?.length) {
    result = result.filter(
      (section) => !options.hiddenSectionIds?.includes(section.id) && !section.hidden
    );
  }

  if (options.hiddenItemKeys?.length) {
    result = result.map((section) => ({
      ...section,
      items: section.items.filter(
        (item) => !options.hiddenItemKeys?.includes(item.key) && !item.hidden
      ),
    }));
  }

  if (options.customSections?.length) {
    result = [...result, ...options.customSections];
  }

  return result;
}

// ----------------------------------------------------
// Route Access Control Helper
// ----------------------------------------------------

export function hasAccessToRoute(
  pathname: string,
  _user: unknown,
  hasPermission: (res: string, act?: string) => boolean
): boolean {
  const cleanPath = pathname.replace(/\/$/, "");
  const PUBLIC_ROUTES = ["/unauthorized", "/login", "/auth/login"];

  if (PUBLIC_ROUTES.includes(cleanPath)) {
    return true;
  }

  const findItemByPath = (searchPath: string): { item: MenuItem; parent?: MenuItem } | null => {
    for (const section of SIDEBAR_MENU) {
      for (const item of section.items) {
        if (item.path?.replace(/\/$/, "") === searchPath) {
          return { item };
        }
        if (item.children) {
          for (const child of item.children) {
            if (child.path?.replace(/\/$/, "") === searchPath) {
              return { item: child, parent: item };
            }
          }
        }
      }
    }
    return null;
  };

  const match = findItemByPath(cleanPath);

  if (match) {
    const checkPermissions = (permission?: Record<string, string[]>) => {
      if (!permission) return true;
      return Object.entries(permission).every(([res, actions]) =>
        actions.some((act) => hasPermission(res, act))
      );
    };
    return checkPermissions(match.parent?.permission) && checkPermissions(match.item.permission);
  }

  return true;
}
