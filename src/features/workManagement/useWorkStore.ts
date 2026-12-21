import { create } from "zustand";
import {
  SESSION_KEYS,
  getSessionData,
  removeSessionData,
  setSessionData,
} from "@/shared/lib/Storage/sessionstorage";
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_COMPANIES,
  INITIAL_DEPARTMENTS,
  INITIAL_MACHINES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PLANTS,
  INITIAL_QR_LOGS,
  INITIAL_ROLES,
  INITIAL_SECTIONS,
  INITIAL_SETTINGS,
  INITIAL_TEAMS,
  INITIAL_USERS,
  INITIAL_WORKFLOWS,
  INITIAL_WORK_ORDERS,
} from "./seedData";
import type {
  AuditLogRecord,
  CompanyRecord,
  DepartmentRecord,
  MachineRecord,
  NotificationItem,
  PlantRecord,
  QrScanLog,
  RoleRecord,
  SectionRecord,
  SystemSettings,
  TeamRecord,
  UserRecord,
  WorkflowConfig,
  WorkEvidenceItem,
  WorkOrder,
  WorkSignatureRecord,
} from "./types";

// ----------------------------------------------------
// Helper Utilities
// ----------------------------------------------------

// Demo password check (kept strictly in memory; replace with backend bcrypt/JWT API in production).
const DEMO_PASSWORD = "demo1234";

// Restore non-sensitive tab session reference (no passwords or tokens).
const savedSessionRef = getSessionData<{ userId: string; loginAt: string }>(
  SESSION_KEYS.AUTH_SESSION_REF
);
const initialValidUser = savedSessionRef
  ? INITIAL_USERS.find((u) => u.id === savedSessionRef.userId && u.status === "active")
  : undefined;

const generateId = (prefix: string): string =>
  `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

const nowIso = (): string => new Date().toISOString();

const initialsFromName = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "U";

// ----------------------------------------------------
// Store State Interface
// ----------------------------------------------------

interface WorkManagementState {
  isAuthenticated: boolean;
  currentUserId: string;
  roles: RoleRecord[];
  users: UserRecord[];
  companies: CompanyRecord[];
  plants: PlantRecord[];
  departments: DepartmentRecord[];
  sections: SectionRecord[];
  teams: TeamRecord[];
  machines: MachineRecord[];
  workflows: WorkflowConfig[];
  workOrders: WorkOrder[];
  qrLogs: QrScanLog[];
  notifications: NotificationItem[];
  auditLogs: AuditLogRecord[];
  settings: SystemSettings;

  // Auth / Role Context
  login: (identifier: string, password: string) => { ok: boolean; error?: string };
  loginAsUser: (userId: string) => void;
  logout: () => void;
  switchCurrentUser: (userId: string) => void;
  getCurrentUser: () => UserRecord;
  getCurrentRole: () => RoleRecord | undefined;
  hasPermission: (permissionKey: string) => boolean;

  // Users & Roles
  saveUser: (user: Omit<UserRecord, "id" | "avatarInitials" | "activityHistory"> & { id?: string }) => UserRecord;
  toggleUserStatus: (userId: string) => void;
  saveRole: (role: Omit<RoleRecord, "id" | "createdAt"> & { id?: string }) => RoleRecord;
  toggleRolePermission: (roleId: string, permissionKey: string) => void;

  // Organization
  savePlant: (plant: Omit<PlantRecord, "id"> & { id?: string }) => void;
  saveDepartment: (dept: Omit<DepartmentRecord, "id"> & { id?: string }) => void;
  saveSection: (section: Omit<SectionRecord, "id"> & { id?: string }) => void;
  saveTeam: (team: Omit<TeamRecord, "id"> & { id?: string }) => void;
  saveMachine: (machine: Omit<MachineRecord, "id" | "qrCode"> & { id?: string; qrCode?: string }) => void;

  // Workflow Configuration
  saveWorkflow: (workflow: WorkflowConfig) => void;

  // Work Orders & Lifecycle
  createWorkOrder: (
    payload: Omit<
      WorkOrder,
      | "id"
      | "code"
      | "qrCode"
      | "status"
      | "evidence"
      | "signatures"
      | "comments"
      | "history"
      | "approvals"
      | "createdAt"
      | "updatedAt"
      | "createdById"
    >
  ) => WorkOrder;
  updateWorkOrder: (id: string, updates: Partial<WorkOrder>, note?: string) => void;
  deleteWorkOrder: (id: string) => void;
  addComment: (workOrderId: string, message: string) => void;
  addEvidence: (workOrderId: string, item: Omit<WorkEvidenceItem, "id" | "uploadedBy" | "uploadedAt" | "verified">) => void;
  removeEvidence: (workOrderId: string, evidenceId: string) => void;
  toggleVerifyEvidence: (workOrderId: string, evidenceId: string) => void;
  addSignature: (workOrderId: string, roleLabel: string, dataUrl: string) => void;
  transitionWorkStatus: (
    workOrderId: string,
    toStatus: string,
    remarks?: string
  ) => { ok: boolean; error?: string };

  // QR Scanning
  recordQrScan: (
    qrValue: string,
    scanType: QrScanLog["scanType"]
  ) => { ok: boolean; message: string; workOrder?: WorkOrder; machine?: MachineRecord; log: QrScanLog };

  // Notifications & Settings
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (partial: Partial<SystemSettings>) => void;
}

// ----------------------------------------------------
// Zustand Store Implementation
// ----------------------------------------------------

export const useWorkStore = create<WorkManagementState>((set, get) => {
  const pushAudit = (
    state: WorkManagementState,
    category: AuditLogRecord["category"],
    action: string,
    entityType: string,
    entityId: string,
    details: string
  ): AuditLogRecord[] => {
    const actor = state.users.find((u) => u.id === state.currentUserId) || state.users[0];
    const role = state.roles.find((r) => r.id === actor?.roleId);
    const entry: AuditLogRecord = {
      id: generateId("aud"),
      timestamp: nowIso(),
      category,
      actorId: actor?.id || "system",
      actorName: actor?.name || "System",
      actorRole: role?.name || "Unknown",
      action,
      entityType,
      entityId,
      details,
    };
    return [entry, ...state.auditLogs];
  };

  const pushNotification = (
    state: WorkManagementState,
    notif: Omit<NotificationItem, "id" | "read" | "createdAt">
  ): NotificationItem[] => {
    const item: NotificationItem = {
      ...notif,
      id: generateId("ntf"),
      read: false,
      createdAt: nowIso(),
    };
    return [item, ...state.notifications];
  };

  return {
    isAuthenticated: Boolean(initialValidUser),
    currentUserId: initialValidUser?.id || "usr_super",
    roles: INITIAL_ROLES,
    users: INITIAL_USERS,
    companies: INITIAL_COMPANIES,
    plants: INITIAL_PLANTS,
    departments: INITIAL_DEPARTMENTS,
    sections: INITIAL_SECTIONS,
    teams: INITIAL_TEAMS,
    machines: INITIAL_MACHINES,
    workflows: INITIAL_WORKFLOWS,
    workOrders: INITIAL_WORK_ORDERS,
    qrLogs: INITIAL_QR_LOGS,
    notifications: INITIAL_NOTIFICATIONS,
    auditLogs: INITIAL_AUDIT_LOGS,
    settings: INITIAL_SETTINGS,

    // ----------------------------------------------------
    // Role & Permission Helpers
    // ----------------------------------------------------

    login: (identifier, password) => {
      const cleaned = identifier.trim().toLowerCase();
      if (!cleaned || !password.trim()) {
        return { ok: false, error: "Please enter Email or Employee Code and Password." };
      }
      const state = get();
      const matched = state.users.find(
        (u) =>
          u.email.toLowerCase() === cleaned ||
          u.employeeCode.toLowerCase() === cleaned
      );
      if (!matched) {
        return { ok: false, error: "No worker found with this Email or Employee Code." };
      }
      if (matched.status !== "active") {
        return { ok: false, error: "This account is stopped. Contact Admin." };
      }
      if (password !== DEMO_PASSWORD) {
        return { ok: false, error: "Wrong password. Please try again. (Demo: demo1234)" };
      }
      setSessionData(SESSION_KEYS.AUTH_SESSION_REF, {
        userId: matched.id,
        loginAt: nowIso(),
      });
      set((prev) => ({
        isAuthenticated: true,
        currentUserId: matched.id,
        auditLogs: pushAudit(
          prev,
          "user",
          "USER_LOGIN",
          "User",
          matched.employeeCode,
          `${matched.name} logged into Vishwa IWMS.`
        ),
      }));
      return { ok: true };
    },

    loginAsUser: (userId) => {
      set((state) => {
        const target = state.users.find((u) => u.id === userId) || state.users[0];
        setSessionData(SESSION_KEYS.AUTH_SESSION_REF, {
          userId: target.id,
          loginAt: nowIso(),
        });
        return {
          isAuthenticated: true,
          currentUserId: target.id,
          auditLogs: pushAudit(
            state,
            "user",
            "DEMO_QUICK_LOGIN",
            "User",
            target.employeeCode,
            `Quick signed in as ${target.name}.`
          ),
        };
      });
    },

    logout: () => {
      removeSessionData(SESSION_KEYS.AUTH_SESSION_REF);
      set((state) => {
        const actor = state.users.find((u) => u.id === state.currentUserId);
        return {
          isAuthenticated: false,
          auditLogs: pushAudit(
            state,
            "user",
            "USER_LOGOUT",
            "User",
            actor?.employeeCode || "unknown",
            `${actor?.name || "User"} logged out.`
          ),
        };
      });
    },

    switchCurrentUser: (userId) => {
      setSessionData(SESSION_KEYS.AUTH_SESSION_REF, {
        userId,
        loginAt: nowIso(),
      });
      set((state) => ({
        currentUserId: userId,
        auditLogs: pushAudit(
          state,
          "user",
          "USER_CONTEXT_SWITCHED",
          "User",
          userId,
          `Switched active demo user context to ${state.users.find((u) => u.id === userId)?.name || userId}.`
        ),
      }));
    },

    getCurrentUser: () => {
      const state = get();
      return state.users.find((u) => u.id === state.currentUserId) || state.users[0];
    },

    getCurrentRole: () => {
      const state = get();
      const user = state.getCurrentUser();
      return state.roles.find((r) => r.id === user?.roleId);
    },

    hasPermission: (permissionKey) => {
      const role = get().getCurrentRole();
      if (!role) return false;
      return role.permissions.includes(permissionKey);
    },

    // ----------------------------------------------------
    // User & Role Management
    // ----------------------------------------------------

    saveUser: (payload) => {
      const existing = payload.id ? get().users.find((u) => u.id === payload.id) : undefined;
      const saved: UserRecord = existing
        ? { ...existing, ...payload, avatarInitials: initialsFromName(payload.name) }
        : {
            ...payload,
            id: generateId("usr"),
            avatarInitials: initialsFromName(payload.name),
            activityHistory: [
              { id: generateId("act"), timestamp: nowIso(), action: "Account Created", details: "Created by administrator" },
            ],
          };

      set((state) => ({
        users: existing
          ? state.users.map((u) => (u.id === saved.id ? saved : u))
          : [saved, ...state.users],
        auditLogs: pushAudit(
          state,
          "user",
          existing ? "USER_UPDATED" : "USER_CREATED",
          "User",
          saved.employeeCode,
          `${existing ? "Updated" : "Created"} user ${saved.name} (${saved.email}).`
        ),
      }));
      return saved;
    },

    toggleUserStatus: (userId) => {
      set((state) => {
        const target = state.users.find((u) => u.id === userId);
        if (!target) return state;
        const nextStatus = target.status === "active" ? "inactive" : "active";
        return {
          users: state.users.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u)),
          auditLogs: pushAudit(
            state,
            "user",
            nextStatus === "active" ? "USER_ACTIVATED" : "USER_DEACTIVATED",
            "User",
            target.employeeCode,
            `Changed user ${target.name} status to ${nextStatus}.`
          ),
        };
      });
    },

    saveRole: (payload) => {
      const existing = payload.id ? get().roles.find((r) => r.id === payload.id) : undefined;
      const saved: RoleRecord = existing
        ? { ...existing, ...payload }
        : { ...payload, id: generateId("role"), createdAt: nowIso() };
      set((state) => ({
        roles: existing
          ? state.roles.map((r) => (r.id === saved.id ? saved : r))
          : [...state.roles, saved],
        auditLogs: pushAudit(
          state,
          "config",
          existing ? "ROLE_UPDATED" : "ROLE_CREATED",
          "Role",
          saved.name,
          `${existing ? "Updated" : "Created"} dynamic role "${saved.name}".`
        ),
      }));
      return saved;
    },

    toggleRolePermission: (roleId, permissionKey) => {
      set((state) => {
        const role = state.roles.find((r) => r.id === roleId);
        if (!role) return state;
        const hasPerm = role.permissions.includes(permissionKey);
        const permissions = hasPerm
          ? role.permissions.filter((p) => p !== permissionKey)
          : [...role.permissions, permissionKey];
        return {
          roles: state.roles.map((r) => (r.id === roleId ? { ...r, permissions } : r)),
          auditLogs: pushAudit(
            state,
            "config",
            "PERMISSION_TOGGLED",
            "Role",
            role.name,
            `${hasPerm ? "Revoked" : "Granted"} "${permissionKey}" on role ${role.name}.`
          ),
        };
      });
    },

    // ----------------------------------------------------
    // Organization Management
    // ----------------------------------------------------

    savePlant: (plant) => {
      const id = plant.id || generateId("plant");
      const record: PlantRecord = { ...plant, id };
      set((state) => ({
        plants: plant.id
          ? state.plants.map((p) => (p.id === id ? record : p))
          : [...state.plants, record],
        auditLogs: pushAudit(state, "config", "PLANT_SAVED", "Plant", record.code, `Saved plant ${record.name}.`),
      }));
    },

    saveDepartment: (dept) => {
      const id = dept.id || generateId("dept");
      const record: DepartmentRecord = { ...dept, id };
      set((state) => ({
        departments: dept.id
          ? state.departments.map((d) => (d.id === id ? record : d))
          : [...state.departments, record],
        auditLogs: pushAudit(state, "config", "DEPARTMENT_SAVED", "Department", record.code, `Saved department ${record.name}.`),
      }));
    },

    saveSection: (section) => {
      const id = section.id || generateId("sec");
      const record: SectionRecord = { ...section, id };
      set((state) => ({
        sections: section.id
          ? state.sections.map((s) => (s.id === id ? record : s))
          : [...state.sections, record],
        auditLogs: pushAudit(state, "config", "SECTION_SAVED", "Section", record.code, `Saved production line ${record.name}.`),
      }));
    },

    saveTeam: (team) => {
      const id = team.id || generateId("team");
      const record: TeamRecord = { ...team, id };
      set((state) => ({
        teams: team.id
          ? state.teams.map((t) => (t.id === id ? record : t))
          : [...state.teams, record],
        auditLogs: pushAudit(state, "config", "TEAM_SAVED", "Team", record.code, `Saved team ${record.name}.`),
      }));
    },

    saveMachine: (machine) => {
      const id = machine.id || generateId("mch");
      const qrCode = machine.qrCode || `IWMS:MACHINE:${machine.assetCode}`;
      const record: MachineRecord = { ...machine, id, qrCode };
      set((state) => ({
        machines: machine.id
          ? state.machines.map((m) => (m.id === id ? record : m))
          : [...state.machines, record],
        auditLogs: pushAudit(state, "qr", "MACHINE_SAVED", "Machine", record.assetCode, `Saved machine ${record.name} with QR ${qrCode}.`),
      }));
    },

    // ----------------------------------------------------
    // Workflow Configuration
    // ----------------------------------------------------

    saveWorkflow: (workflow) => {
      set((state) => {
        const exists = state.workflows.some((w) => w.id === workflow.id);
        return {
          workflows: exists
            ? state.workflows.map((w) => (w.id === workflow.id ? workflow : w))
            : [...state.workflows, workflow],
          auditLogs: pushAudit(
            state,
            "workflow",
            exists ? "WORKFLOW_UPDATED" : "WORKFLOW_CREATED",
            "Workflow",
            workflow.id,
            `Saved workflow configuration "${workflow.name}".`
          ),
        };
      });
    },

    // ----------------------------------------------------
    // Work Order Lifecycle
    // ----------------------------------------------------

    createWorkOrder: (payload) => {
      const state = get();
      const actor = state.getCurrentUser();
      const role = state.getCurrentRole();
      const nextNum = 101 + state.workOrders.length + Math.floor(Math.random() * 5);
      const code = `WO-${new Date().getFullYear()}-${nextNum}`;
      const timestamp = nowIso();
      const newOrder: WorkOrder = {
        ...payload,
        id: generateId("wo"),
        code,
        qrCode: `IWMS:WO:${code}`,
        status: "assigned",
        createdById: actor.id,
        evidence: [],
        signatures: [],
        comments: [],
        approvals: [],
        history: [
          {
            id: generateId("hist"),
            timestamp,
            actorName: actor.name,
            actorRole: role?.name || "Manager",
            action: "Created & Assigned Work Order",
            toStatus: "assigned",
            note: `QR generated: IWMS:WO:${code}`,
          },
        ],
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      set((prev) => ({
        workOrders: [newOrder, ...prev.workOrders],
        notifications: pushNotification(prev, {
          title: "New Work Assigned",
          message: `${newOrder.code}: ${newOrder.title}`,
          type: "assignment",
          workOrderId: newOrder.id,
          targetUserId: newOrder.assignedEmployeeId,
          targetRoleIds: newOrder.assigneeType === "team" ? ["role_team_leader", "role_employee"] : undefined,
        }),
        auditLogs: pushAudit(
          prev,
          "work",
          "WORK_CREATED",
          "WorkOrder",
          newOrder.code,
          `Created "${newOrder.title}" (priority: ${newOrder.priority}).`
        ),
      }));

      return newOrder;
    },

    updateWorkOrder: (id, updates, note) => {
      set((state) => {
        const actor = state.getCurrentUser();
        const role = state.getCurrentRole();
        const target = state.workOrders.find((w) => w.id === id);
        if (!target) return state;

        const historyEntry = {
          id: generateId("hist"),
          timestamp: nowIso(),
          actorName: actor.name,
          actorRole: role?.name || "User",
          action: "Updated Work Order",
          note: note || "Details or assignment updated",
        };

        return {
          workOrders: state.workOrders.map((w) =>
            w.id === id
              ? { ...w, ...updates, updatedAt: nowIso(), history: [historyEntry, ...w.history] }
              : w
          ),
          auditLogs: pushAudit(
            state,
            "work",
            "WORK_UPDATED",
            "WorkOrder",
            target.code,
            note || `Updated work order ${target.code}.`
          ),
        };
      });
    },

    deleteWorkOrder: (id) => {
      set((state) => {
        const target = state.workOrders.find((w) => w.id === id);
        if (!target) return state;
        return {
          workOrders: state.workOrders.filter((w) => w.id !== id),
          auditLogs: pushAudit(
            state,
            "work",
            "WORK_DELETED",
            "WorkOrder",
            target.code,
            `Deleted work order ${target.code}.`
          ),
        };
      });
    },

    addComment: (workOrderId, message) => {
      const trimmed = message.trim();
      if (!trimmed) return;
      set((state) => {
        const actor = state.getCurrentUser();
        const target = state.workOrders.find((w) => w.id === workOrderId);
        if (!target) return state;
        return {
          workOrders: state.workOrders.map((w) =>
            w.id === workOrderId
              ? {
                  ...w,
                  updatedAt: nowIso(),
                  comments: [
                    ...w.comments,
                    {
                      id: generateId("cmt"),
                      authorId: actor.id,
                      authorName: actor.name,
                      message: trimmed,
                      createdAt: nowIso(),
                    },
                  ],
                }
              : w
          ),
        };
      });
    },

    addEvidence: (workOrderId, item) => {
      set((state) => {
        const actor = state.getCurrentUser();
        const target = state.workOrders.find((w) => w.id === workOrderId);
        if (!target) return state;
        const entry: WorkEvidenceItem = {
          ...item,
          id: generateId("evd"),
          uploadedBy: actor.name,
          uploadedAt: nowIso(),
          verified: false,
        };
        return {
          workOrders: state.workOrders.map((w) =>
            w.id === workOrderId
              ? {
                  ...w,
                  updatedAt: nowIso(),
                  evidence: [...w.evidence, entry],
                  history: [
                    {
                      id: generateId("hist"),
                      timestamp: nowIso(),
                      actorName: actor.name,
                      actorRole: state.getCurrentRole()?.name || "User",
                      action: `Uploaded ${item.stage} evidence`,
                      note: item.fileName,
                    },
                    ...w.history,
                  ],
                }
              : w
          ),
          auditLogs: pushAudit(
            state,
            "work",
            "EVIDENCE_UPLOADED",
            "WorkOrder",
            target.code,
            `Uploaded ${item.stage} evidence file "${item.fileName}".`
          ),
        };
      });
    },

    removeEvidence: (workOrderId, evidenceId) => {
      set((state) => ({
        workOrders: state.workOrders.map((w) =>
          w.id === workOrderId
            ? { ...w, evidence: w.evidence.filter((e) => e.id !== evidenceId), updatedAt: nowIso() }
            : w
        ),
      }));
    },

    toggleVerifyEvidence: (workOrderId, evidenceId) => {
      set((state) => ({
        workOrders: state.workOrders.map((w) =>
          w.id === workOrderId
            ? {
                ...w,
                evidence: w.evidence.map((e) =>
                  e.id === evidenceId ? { ...e, verified: !e.verified } : e
                ),
              }
            : w
        ),
      }));
    },

    addSignature: (workOrderId, roleLabel, dataUrl) => {
      set((state) => {
        const actor = state.getCurrentUser();
        const target = state.workOrders.find((w) => w.id === workOrderId);
        if (!target) return state;
        const signature: WorkSignatureRecord = {
          id: generateId("sig"),
          roleLabel,
          signedByName: actor.name,
          signedByUserId: actor.id,
          signedAt: nowIso(),
          dataUrl,
        };
        return {
          workOrders: state.workOrders.map((w) =>
            w.id === workOrderId
              ? {
                  ...w,
                  updatedAt: nowIso(),
                  signatures: [...w.signatures.filter((s) => s.roleLabel !== roleLabel), signature],
                  history: [
                    {
                      id: generateId("hist"),
                      timestamp: nowIso(),
                      actorName: actor.name,
                      actorRole: state.getCurrentRole()?.name || roleLabel,
                      action: `Captured ${roleLabel} digital signature`,
                    },
                    ...w.history,
                  ],
                }
              : w
          ),
          auditLogs: pushAudit(
            state,
            "approval",
            "SIGNATURE_CAPTURED",
            "WorkOrder",
            target.code,
            `${roleLabel} signature recorded by ${actor.name}.`
          ),
        };
      });
    },

    transitionWorkStatus: (workOrderId, toStatus, remarks) => {
      const state = get();
      const work = state.workOrders.find((w) => w.id === workOrderId);
      if (!work) return { ok: false, error: "Work order not found." };

      const workflow = state.workflows.find((wf) => wf.id === work.workflowId) || state.workflows[0];
      const rule = workflow.transitions.find(
        (t) => t.fromStatus === work.status && t.toStatus === toStatus
      );
      if (!rule) {
        return { ok: false, error: `Transition from "${work.status}" to "${toStatus}" is not allowed by workflow.` };
      }

      const actor = state.getCurrentUser();
      const role = state.getCurrentRole();
      if (!role || !rule.allowedRoleIds.includes(role.id)) {
        return { ok: false, error: `Your role (${role?.name || "Unknown"}) is not allowed to perform "${rule.label}".` };
      }

      // Check configured before-work image requirement
      if (rule.requireBeforeImages && (work.requireBeforeImages || state.settings.requireBeforeImagesDefault)) {
        const hasBefore = work.evidence.some((e) => e.stage === "before");
        if (!hasBefore) {
          return { ok: false, error: "Please upload at least one Before-Work image before starting." };
        }
      }

      // Check configured after-work image requirement
      if (rule.requireAfterImages && (work.requireAfterImages || state.settings.requireAfterImagesDefault)) {
        const hasAfter = work.evidence.some((e) => e.stage === "after");
        if (!hasAfter) {
          return { ok: false, error: "Please upload at least one After-Work image before submitting." };
        }
      }

      // Check configured digital signature requirement
      if (rule.requireSignature && (work.requireSignature || state.settings.requireEmployeeSignature)) {
        if (work.signatures.length === 0) {
          return { ok: false, error: "Employee digital signature is required before submitting work." };
        }
      }

      const timestamp = nowIso();
      const isApprovalStep = toStatus === "verified" || toStatus === "completed" || toStatus === "rework";
      const decisionMap: Record<string, "verified" | "approved" | "rework_requested"> = {
        verified: "verified",
        completed: "approved",
        rework: "rework_requested",
      };

      set((prev) => ({
        workOrders: prev.workOrders.map((w) => {
          if (w.id !== workOrderId) return w;
          return {
            ...w,
            status: toStatus,
            updatedAt: timestamp,
            startedAt: toStatus === "in_progress" && !w.startedAt ? timestamp : w.startedAt,
            submittedAt: toStatus === "submitted" ? timestamp : w.submittedAt,
            completedAt: toStatus === "completed" ? timestamp : w.completedAt,
            history: [
              {
                id: generateId("hist"),
                timestamp,
                actorName: actor.name,
                actorRole: role.name,
                action: rule.label,
                fromStatus: w.status,
                toStatus,
                note: remarks,
              },
              ...w.history,
            ],
            approvals: isApprovalStep
              ? [
                  {
                    id: generateId("apr"),
                    level: toStatus === "completed" ? 2 : 1,
                    approverRole: role.name,
                    approverId: actor.id,
                    approverName: actor.name,
                    decision: decisionMap[toStatus] || "approved",
                    remarks: remarks || rule.label,
                    decidedAt: timestamp,
                  },
                  ...w.approvals,
                ]
              : w.approvals,
          };
        }),
        notifications: pushNotification(prev, {
          title: `Work Status: ${rule.label}`,
          message: `${work.code} moved to "${toStatus.replace("_", " ")}" by ${actor.name}.`,
          type: isApprovalStep ? "approval" : "status",
          workOrderId: work.id,
          targetRoleIds:
            toStatus === "submitted"
              ? ["role_team_leader", "role_manager"]
              : toStatus === "verified"
                ? ["role_manager"]
                : undefined,
          targetUserId: toStatus === "rework" ? work.assignedEmployeeId : undefined,
        }),
        auditLogs: pushAudit(
          prev,
          isApprovalStep ? "approval" : "work",
          `WORK_${toStatus.toUpperCase()}`,
          "WorkOrder",
          work.code,
          `${rule.label} by ${actor.name} (${role.name}).${remarks ? ` Remarks: ${remarks}` : ""}`
        ),
      }));

      return { ok: true };
    },

    // ----------------------------------------------------
    // QR Tracking & Validation
    // ----------------------------------------------------

    recordQrScan: (qrValue, scanType) => {
      const state = get();
      const actor = state.getCurrentUser();
      const normalized = qrValue.trim().toUpperCase();
      const matchedWork = state.workOrders.find(
        (w) => w.qrCode.toUpperCase() === normalized || w.code.toUpperCase() === normalized
      );
      const matchedMachine = state.machines.find(
        (m) => m.qrCode.toUpperCase() === normalized || m.assetCode.toUpperCase() === normalized
      );

      if (!matchedWork && !matchedMachine) {
        const log: QrScanLog = {
          id: generateId("qr"),
          qrValue: normalized,
          scanType,
          scannedByUserId: actor.id,
          scannedByName: actor.name,
          authorized: false,
          duplicate: false,
          message: "Unrecognized QR code. No matching work order or machine found.",
          scannedAt: nowIso(),
        };
        set((prev) => ({ qrLogs: [log, ...prev.qrLogs] }));
        return { ok: false, message: log.message, log };
      }

      // Check employee authorization for work order scans
      let authorized = true;
      if (matchedWork && state.getCurrentRole()?.key === "employee") {
        const isAssignedDirect = matchedWork.assignedEmployeeId === actor.id;
        const isTeamMember = matchedWork.assignedTeamId === actor.teamId;
        authorized = isAssignedDirect || isTeamMember;
      }

      // Duplicate scan prevention (within 5 minutes for same work + scanType + user)
      const duplicate =
        state.settings.preventDuplicateQrScans &&
        state.qrLogs.some(
          (l) =>
            l.qrValue.toUpperCase() === (matchedWork?.qrCode || matchedMachine?.qrCode || normalized).toUpperCase() &&
            l.scanType === scanType &&
            l.scannedByUserId === actor.id &&
            !l.duplicate &&
            Date.now() - new Date(l.scannedAt).getTime() < 5 * 60 * 1000
        );

      const message = !authorized
        ? `Unauthorized: ${actor.name} is not assigned to ${matchedWork?.code}.`
        : duplicate
          ? `Duplicate scan blocked: ${scanType.toUpperCase()} scan already logged within the last 5 minutes.`
          : matchedWork
            ? `Validated ${scanType.toUpperCase()} scan for ${matchedWork.code}.`
            : `Validated machine scan for ${matchedMachine?.name}.`;

      const log: QrScanLog = {
        id: generateId("qr"),
        workOrderId: matchedWork?.id,
        workOrderCode: matchedWork?.code,
        machineId: matchedMachine?.id,
        machineName: matchedMachine?.name,
        qrValue: matchedWork?.qrCode || matchedMachine?.qrCode || normalized,
        scanType,
        scannedByUserId: actor.id,
        scannedByName: actor.name,
        authorized,
        duplicate,
        message,
        scannedAt: nowIso(),
      };

      set((prev) => ({
        qrLogs: [log, ...prev.qrLogs],
        auditLogs: pushAudit(
          prev,
          "qr",
          !authorized ? "QR_SCAN_UNAUTHORIZED" : duplicate ? "QR_SCAN_DUPLICATE" : "QR_SCAN_SUCCESS",
          matchedWork ? "WorkOrder" : "Machine",
          matchedWork?.code || matchedMachine?.assetCode || normalized,
          message
        ),
      }));

      return {
        ok: authorized && !duplicate,
        message,
        workOrder: matchedWork,
        machine: matchedMachine,
        log,
      };
    },

    // ----------------------------------------------------
    // Notifications & System Settings
    // ----------------------------------------------------

    markNotificationRead: (id) => {
      set((state) => ({
        notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      }));
    },

    markAllNotificationsRead: () => {
      set((state) => ({
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
      }));
    },

    updateSettings: (partial) => {
      set((state) => ({
        settings: { ...state.settings, ...partial },
        auditLogs: pushAudit(
          state,
          "config",
          "SETTINGS_UPDATED",
          "SystemSettings",
          "global",
          `Updated system settings: ${Object.keys(partial).join(", ")}.`
        ),
      }));
    },
  };
});
