import { useState, useMemo } from "react";
import { UserPlus, Shield, CheckCircle2, XCircle, Activity, Plus } from "lucide-react";
import {
  Badge,
  Button,
  DataTable,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  toast,
  type ColumnDef,
} from "@/shared/ui";
import {
  SESSION_KEYS,
  getSessionData,
  setSessionData,
  removeSessionData,
} from "@/shared/lib/Storage/sessionstorage";
import { PERMISSION_CATALOG } from "../seedData";
import { useWorkStore } from "../useWorkStore";
import type { UserRecord } from "../types";

// ----------------------------------------------------
// Types
// ----------------------------------------------------

interface UserDraft {
  id?: string;
  employeeCode: string;
  name: string;
  email: string;
  phone: string;
  roleId: string;
  departmentId: string;
  teamId: string;
  plantId: string;
  designation: string;
  status: "active" | "inactive";
}

// ----------------------------------------------------
// Component
// ----------------------------------------------------

export default function UsersRbacPage() {
  const {
    users,
    roles,
    departments,
    teams,
    plants,
    hasPermission,
    saveUser,
    toggleUserStatus,
    saveRole,
    toggleRolePermission,
  } = useWorkStore();

  const canManageUsers = hasPermission("users.manage");
  const canManageRoles = hasPermission("roles.manage");

  const [activeTab, setActiveTab] = useState<"users" | "roles">("users");
  const [roleFilter, setRoleFilter] = useState<string>(
    () => getSessionData<{ roleId?: string }>(SESSION_KEYS.USER_FILTERS)?.roleId || "all"
  );
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [activityUser, setActivityUser] = useState<UserRecord | null>(null);
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleDesc, setNewRoleDesc] = useState("");

  const emptyDraft = (): UserDraft => ({
    employeeCode: `EMP-0${users.length + 1}`,
    name: "",
    email: "",
    phone: "",
    roleId: roles[4]?.id || roles[0]?.id || "",
    departmentId: departments[0]?.id || "",
    teamId: "",
    plantId: plants[0]?.id || "",
    designation: "",
    status: "active",
  });

  const [draft, setDraft] = useState<UserDraft>(() => emptyDraft());

  const updateFilter = (nextRoleId: string) => {
    setRoleFilter(nextRoleId);
    setSessionData(SESSION_KEYS.USER_FILTERS, { roleId: nextRoleId });
  };

  const openCreateUser = () => {
    setDraft(emptyDraft());
    setIsUserModalOpen(true);
  };

  const openEditUser = (user: UserRecord) => {
    setDraft({
      id: user.id,
      employeeCode: user.employeeCode,
      name: user.name,
      email: user.email,
      phone: user.phone,
      roleId: user.roleId,
      departmentId: user.departmentId,
      teamId: user.teamId || "",
      plantId: user.plantId,
      designation: user.designation,
      status: user.status,
    });
    setIsUserModalOpen(true);
  };

  const handleSaveUser = () => {
    if (!draft.name.trim() || !draft.email.trim()) {
      toast.error("Name and email are required.");
      return;
    }
    saveUser({
      id: draft.id,
      employeeCode: draft.employeeCode.trim() || `EMP-${Date.now().toString().slice(-3)}`,
      name: draft.name.trim(),
      email: draft.email.trim(),
      phone: draft.phone.trim(),
      roleId: draft.roleId,
      departmentId: draft.departmentId,
      teamId: draft.teamId || undefined,
      plantId: draft.plantId,
      designation: draft.designation.trim() || "Staff Member",
      status: draft.status,
      joinedAt: new Date().toISOString().slice(0, 10),
    });
    removeSessionData(SESSION_KEYS.USER_FILTERS);
    toast.success(draft.id ? "User updated successfully." : "User created successfully.");
    setIsUserModalOpen(false);
  };

  const handleCreateRole = () => {
    if (!newRoleName.trim()) {
      toast.error("Role name is required.");
      return;
    }
    saveRole({
      key: newRoleName.trim().toLowerCase().replace(/\s+/g, "_"),
      name: newRoleName.trim(),
      description: newRoleDesc.trim() || "Custom configurable role",
      isSystem: false,
      permissions: ["dashboard.view", "work.view"],
      dashboardWidgets: ["kpi_overview"],
    });
    setNewRoleName("");
    setNewRoleDesc("");
    setIsRoleModalOpen(false);
    toast.success("Dynamic role created.");
  };

  const filteredUsers = useMemo(
    () => (roleFilter === "all" ? users : users.filter((u) => u.roleId === roleFilter)),
    [users, roleFilter]
  );

  const groupedPermissions = useMemo(() => {
    return PERMISSION_CATALOG.reduce<Record<string, typeof PERMISSION_CATALOG>>((acc, perm) => {
      acc[perm.module] = acc[perm.module] || [];
      acc[perm.module].push(perm);
      return acc;
    }, {});
  }, []);

  const columns: ColumnDef<UserRecord>[] = useMemo(
    () => [
      {
        id: "name",
        key: "name",
        label: "Employee",
        sortable: true,
        width: 240,
        render: (row) => (
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 font-bold text-xs flex items-center justify-center">
              {row.avatarInitials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">{row.name}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {row.employeeCode} • {row.email}
              </p>
            </div>
          </div>
        ),
      },
      {
        id: "role",
        label: "Role",
        width: 150,
        render: (row) => {
          const role = roles.find((r) => r.id === row.roleId);
          return <Badge variant="info" size="sm">{role?.name || "Unassigned"}</Badge>;
        },
      },
      {
        id: "department",
        label: "Department / Team",
        width: 210,
        render: (row) => {
          const dept = departments.find((d) => d.id === row.departmentId);
          const team = teams.find((t) => t.id === row.teamId);
          return (
            <div className="text-xs">
              <p className="font-medium text-slate-700 dark:text-slate-200">{dept?.name || "-"}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{team?.name || "No team"}</p>
            </div>
          );
        },
      },
      {
        id: "status",
        key: "status",
        label: "Status",
        width: 120,
        render: (row) => (
          <Badge variant={row.status === "active" ? "success" : "danger"} size="sm">
            {row.status === "active" ? "Active" : "Inactive"}
          </Badge>
        ),
      },
      {
        id: "actions",
        label: "Actions",
        width: 220,
        render: (row) => (
          <div className="flex items-center gap-1.5">
            <Button size="sm" variant="ghost" onClick={() => setActivityUser(row)} leftIcon={<Activity className="w-3.5 h-3.5" />}>
              History
            </Button>
            {canManageUsers && (
              <>
                <Button size="sm" variant="outline" onClick={() => openEditUser(row)}>
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    toggleUserStatus(row.id);
                    toast.info(`Updated status for ${row.name}`);
                  }}
                >
                  {row.status === "active" ? (
                    <XCircle className="w-4 h-4 text-rose-500" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  )}
                </Button>
              </>
            )}
          </div>
        ),
      },
    ],
    [roles, departments, teams, canManageUsers]
  );

  return (
    <div className="space-y-4 p-2 md:p-4">
      {/* Simple Guide Banner */}
      <div className="rounded-2xl border border-blue-200 dark:border-blue-900 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-slate-900 px-4 py-3.5 text-xs text-slate-700 dark:text-slate-200 shadow-sm">
        <strong>Easy Guide:</strong> Add workers in <strong>People</strong>. Pick what each job role is allowed to do in <strong>Who Can Do What</strong>.
      </div>

      {/* Quick People Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-xs text-slate-500">Total People</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">{users.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-xs text-slate-500">Working (Active)</p>
          <p className="text-2xl font-bold text-emerald-600 mt-0.5">{users.filter((u) => u.status === "active").length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-xs text-slate-500">Stopped</p>
          <p className="text-2xl font-bold text-rose-600 mt-0.5">{users.filter((u) => u.status === "inactive").length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-xs text-slate-500">Job Roles</p>
          <p className="text-2xl font-bold text-blue-600 mt-0.5">{roles.length}</p>
        </div>
      </div>

      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={activeTab === "users" ? "primary" : "outline"}
            onClick={() => setActiveTab("users")}
          >
            People ({users.length})
          </Button>
          <Button
            size="sm"
            variant={activeTab === "roles" ? "primary" : "outline"}
            onClick={() => setActiveTab("roles")}
            leftIcon={<Shield className="w-3.5 h-3.5" />}
          >
            Who Can Do What ({roles.length})
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeTab === "users" && (
            <>
              <select
                aria-label="Filter by role"
                value={roleFilter}
                onChange={(e) => updateFilter(e.target.value)}
                className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                <option value="all">All Roles</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
              {canManageUsers && (
                <Button size="sm" variant="primary" onClick={openCreateUser} leftIcon={<UserPlus className="w-4 h-4" />}>
                  Add Person
                </Button>
              )}
            </>
          )}

          {activeTab === "roles" && canManageRoles && (
            <Button size="sm" variant="primary" onClick={() => setIsRoleModalOpen(true)} leftIcon={<Plus className="w-4 h-4" />}>
              Add Role
            </Button>
          )}
        </div>
      </div>

      {/* Users Table */}
      {activeTab === "users" && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-2 shadow-sm">
          <DataTable<UserRecord>
            data={filteredUsers}
            columns={columns}
            enableSearch
            getRowId={(r) => r.id}
            height="520px"
          />
        </div>
      )}

      {/* Dynamic RBAC Permission Matrix */}
      {activeTab === "roles" && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Dynamic Role Permission Matrix</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Changes take effect immediately across menus, actions, and workflow rules.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
                  <th className="p-3 text-xs font-semibold text-slate-600 dark:text-slate-300 min-w-[240px]">Permission</th>
                  {roles.map((role) => (
                    <th key={role.id} className="p-3 text-xs font-semibold text-slate-700 dark:text-slate-200 text-center min-w-[120px]">
                      <div>{role.name}</div>
                      <div className="text-[10px] font-normal text-slate-400">{role.permissions.length} perms</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Object.entries(groupedPermissions).map(([moduleName, perms]) => (
                  <>
                    <tr key={`mod-${moduleName}`} className="bg-slate-100/70 dark:bg-slate-800/40">
                      <td colSpan={roles.length + 1} className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {moduleName}
                      </td>
                    </tr>
                    {perms.map((perm) => (
                      <tr key={perm.key} className="border-t border-slate-100 dark:border-slate-800 hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                        <td className="p-3">
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{perm.label}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">{perm.description}</p>
                        </td>
                        {roles.map((role) => {
                          const enabled = role.permissions.includes(perm.key);
                          return (
                            <td key={`${role.id}-${perm.key}`} className="p-3 text-center">
                              <input
                                type="checkbox"
                                aria-label={`${role.name} ${perm.label}`}
                                checked={enabled}
                                disabled={!canManageRoles}
                                onChange={() => {
                                  toggleRolePermission(role.id, perm.key);
                                  toast.info(`${enabled ? "Removed" : "Granted"} "${perm.label}" for ${role.name}`);
                                }}
                                className="w-4 h-4 accent-blue-600 cursor-pointer disabled:cursor-not-allowed"
                              />
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* User Create/Edit Modal */}
      <Modal open={isUserModalOpen} onClose={() => setIsUserModalOpen(false)} size="lg">
        <ModalHeader title={draft.id ? "Edit User" : "Create New User"} description="Assign role, plant, department, and team." />
        <ModalBody>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="text-xs space-y-1">
              <span className="font-semibold text-slate-700 dark:text-slate-200">Full Name *</span>
              <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
            </label>
            <label className="text-xs space-y-1">
              <span className="font-semibold text-slate-700 dark:text-slate-200">Employee Code</span>
              <input value={draft.employeeCode} onChange={(e) => setDraft({ ...draft, employeeCode: e.target.value })} className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
            </label>
            <label className="text-xs space-y-1">
              <span className="font-semibold text-slate-700 dark:text-slate-200">Email *</span>
              <input type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
            </label>
            <label className="text-xs space-y-1">
              <span className="font-semibold text-slate-700 dark:text-slate-200">Phone</span>
              <input value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
            </label>
            <label className="text-xs space-y-1">
              <span className="font-semibold text-slate-700 dark:text-slate-200">Role</span>
              <select value={draft.roleId} onChange={(e) => setDraft({ ...draft, roleId: e.target.value })} className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
                {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </label>
            <label className="text-xs space-y-1">
              <span className="font-semibold text-slate-700 dark:text-slate-200">Plant</span>
              <select value={draft.plantId} onChange={(e) => setDraft({ ...draft, plantId: e.target.value })} className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
                {plants.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <label className="text-xs space-y-1">
              <span className="font-semibold text-slate-700 dark:text-slate-200">Department</span>
              <select value={draft.departmentId} onChange={(e) => setDraft({ ...draft, departmentId: e.target.value })} className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </label>
            <label className="text-xs space-y-1">
              <span className="font-semibold text-slate-700 dark:text-slate-200">Team</span>
              <select value={draft.teamId} onChange={(e) => setDraft({ ...draft, teamId: e.target.value })} className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
                <option value="">None</option>
                {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </label>
            <label className="text-xs space-y-1 md:col-span-2">
              <span className="font-semibold text-slate-700 dark:text-slate-200">Designation</span>
              <input value={draft.designation} onChange={(e) => setDraft({ ...draft, designation: e.target.value })} className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
            </label>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setIsUserModalOpen(false)}>Cancel</Button>
          <Button variant="primary" onClick={handleSaveUser}>Save User</Button>
        </ModalFooter>
      </Modal>

      {/* New Role Modal */}
      <Modal open={isRoleModalOpen} onClose={() => setIsRoleModalOpen(false)} size="md">
        <ModalHeader title="Create Dynamic Role" description="Define a custom role and configure permissions in the matrix." />
        <ModalBody>
          <div className="space-y-3">
            <label className="block text-xs space-y-1">
              <span className="font-semibold">Role Name *</span>
              <input value={newRoleName} onChange={(e) => setNewRoleName(e.target.value)} placeholder="e.g. Safety Inspector" className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
            </label>
            <label className="block text-xs space-y-1">
              <span className="font-semibold">Description</span>
              <input value={newRoleDesc} onChange={(e) => setNewRoleDesc(e.target.value)} placeholder="Brief responsibilities" className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
            </label>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setIsRoleModalOpen(false)}>Cancel</Button>
          <Button variant="primary" onClick={handleCreateRole}>Create Role</Button>
        </ModalFooter>
      </Modal>

      {/* User Activity History Modal */}
      <Modal open={Boolean(activityUser)} onClose={() => setActivityUser(null)} size="md">
        <ModalHeader title={`${activityUser?.name || ""} — Profile & Activity`} description={activityUser?.designation} />
        <ModalBody>
          {activityUser && (
            <div className="space-y-3">
              <div className="text-xs space-y-1 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <p><strong>Code:</strong> {activityUser.employeeCode}</p>
                <p><strong>Email:</strong> {activityUser.email}</p>
                <p><strong>Phone:</strong> {activityUser.phone || "N/A"}</p>
                <p><strong>Joined:</strong> {activityUser.joinedAt}</p>
              </div>
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Activity History</h4>
                {activityUser.activityHistory.length === 0 ? (
                  <p className="text-xs text-slate-500">No recorded activity yet.</p>
                ) : (
                  activityUser.activityHistory.map((item) => (
                    <div key={item.id} className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs">
                      <p className="font-semibold text-slate-800 dark:text-slate-100">{item.action}</p>
                      <p className="text-slate-500 dark:text-slate-400">{item.details}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{new Date(item.timestamp).toLocaleString()}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </ModalBody>
      </Modal>
    </div>
  );
}
