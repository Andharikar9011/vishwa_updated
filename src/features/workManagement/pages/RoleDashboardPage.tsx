import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Factory,
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertTriangle,
  QrCode,
  ShieldCheck,
  ArrowRight,
  RotateCcw,
  Activity,
  BarChart3,
  Plus,
} from "lucide-react";
import { Badge, Button } from "@/shared/ui";
import { useWorkStore } from "../useWorkStore";

// ----------------------------------------------------
// Reusable KPI Card
// ----------------------------------------------------

function KpiCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = "blue",
  onClick,
}: {
  label: string;
  value: string | number;
  subtext: string;
  icon: typeof Users;
  tone?: "blue" | "emerald" | "amber" | "rose" | "purple";
  onClick?: () => void;
}) {
  const toneClasses = {
    blue: "bg-blue-600/10 text-blue-600 dark:text-blue-400 border-blue-200/60 dark:border-blue-800/40",
    emerald: "bg-emerald-600/10 text-emerald-600 dark:text-emerald-400 border-emerald-200/60 dark:border-emerald-800/40",
    amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200/60 dark:border-amber-800/40",
    rose: "bg-rose-600/10 text-rose-600 dark:text-rose-400 border-rose-200/60 dark:border-rose-800/40",
    purple: "bg-purple-600/10 text-purple-600 dark:text-purple-400 border-purple-200/60 dark:border-purple-800/40",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className="text-left w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700 transition-all flex items-start justify-between gap-3 cursor-pointer"
    >
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
        <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">{value}</p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{subtext}</p>
      </div>
      <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${toneClasses[tone]}`}>
        <Icon className="w-5 h-5" />
      </div>
    </button>
  );
}

// ----------------------------------------------------
// Main Role-Based Industrial Dashboard
// ----------------------------------------------------

export default function RoleDashboardPage() {
  const navigate = useNavigate();
  const {
    users,
    roles,
    plants,
    departments,
    workOrders,
    workflows,
    qrLogs,
    auditLogs,
    getCurrentUser,
    getCurrentRole,
    switchCurrentUser,
    hasPermission,
  } = useWorkStore();

  const currentUser = getCurrentUser();
  const currentRole = getCurrentRole();
  const roleKey = currentRole?.key || "super_admin";
  const workflow = workflows[0];

  const metrics = useMemo(() => {
    const totalWork = workOrders.length;
    const assigned = workOrders.filter((w) => w.status === "assigned").length;
    const inProgress = workOrders.filter((w) => w.status === "in_progress").length;
    const submitted = workOrders.filter((w) => w.status === "submitted").length;
    const verified = workOrders.filter((w) => w.status === "verified").length;
    const rework = workOrders.filter((w) => w.status === "rework").length;
    const completed = workOrders.filter((w) => w.status === "completed").length;
    const delayed = workOrders.filter(
      (w) => w.status !== "completed" && new Date(w.deadline).getTime() < Date.now()
    ).length;
    const completionRate = totalWork ? Math.round((completed / totalWork) * 100) : 0;
    const myWork = workOrders.filter(
      (w) => w.assignedEmployeeId === currentUser.id || w.assignedTeamId === currentUser.teamId
    );
    return {
      totalWork,
      assigned,
      inProgress,
      submitted,
      verified,
      rework,
      completed,
      delayed,
      completionRate,
      myWork,
    };
  }, [workOrders, currentUser]);

  const statusBreakdown = useMemo(() => {
    const total = workOrders.length || 1;
    const colorBars: Record<string, string> = {
      assigned: "bg-blue-500",
      in_progress: "bg-amber-500",
      submitted: "bg-purple-500",
      verified: "bg-cyan-500",
      rework: "bg-rose-500",
      completed: "bg-emerald-500",
    };
    return workflow.statuses.map((st) => {
      const count = workOrders.filter((w) => w.status === st.key).length;
      return {
        key: st.key,
        label: st.label,
        count,
        pct: Math.round((count / total) * 100),
        barClass: colorBars[st.key] || "bg-slate-400",
      };
    });
  }, [workflow.statuses, workOrders]);

  const departmentBreakdown = useMemo(() => {
    return departments.map((d) => {
      const deptOrders = workOrders.filter((w) => w.departmentId === d.id);
      const delayed = deptOrders.filter(
        (w) => w.status !== "completed" && new Date(w.deadline).getTime() < Date.now()
      ).length;
      return {
        id: d.id,
        name: d.name,
        code: d.code,
        total: deptOrders.length,
        delayed,
      };
    });
  }, [departments, workOrders]);

  const visibleQueue = roleKey === "employee" ? metrics.myWork : workOrders;

  return (
    <div className="space-y-4 p-2 md:p-4">
      {/* Executive Welcome & Role Context Banner */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-5 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-lg font-bold tracking-tight">
              Welcome back, {currentUser.name}
            </span>
            <Badge variant="info" size="sm">
              {currentRole?.name || "Role"}
            </Badge>
          </div>
          <p className="text-xs text-slate-300">
            {currentUser.designation} • {plants.length} plants operational •{" "}
            {metrics.totalWork} active work orders ({metrics.delayed} overdue)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl px-3 py-1.5">
            <span className="text-[11px] font-semibold text-slate-200">Role View:</span>
            <select
              aria-label="Switch demo user role"
              value={currentUser.id}
              onChange={(e) => switchCurrentUser(e.target.value)}
              className="bg-transparent text-xs font-semibold text-white outline-none cursor-pointer"
            >
              {users.map((u) => {
                const r = roles.find((item) => item.id === u.roleId);
                return (
                  <option key={u.id} value={u.id} className="text-slate-900">
                    {r?.name || "Role"} — {u.name}
                  </option>
                );
              })}
            </select>
          </div>

          {hasPermission("work.create") && (
            <Button
              size="sm"
              variant="primary"
              onClick={() => navigate("/work-orders")}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Add New Job
            </Button>
          )}
        </div>
      </div>

      {/* Simple 4-Step Visual Guide (Easy for Everyone to Understand) */}
      <div className="rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50/70 dark:bg-blue-950/30 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            How To Do Any Job — 4 Simple Steps
          </h3>
          <span className="text-xs font-medium text-blue-700 dark:text-blue-300">
            Tap any step to start
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => navigate("/qr-tracking")}
            className="text-left rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 hover:border-blue-500 transition-colors cursor-pointer space-y-1"
          >
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">1</span>
              <span className="text-sm font-bold text-slate-900 dark:text-slate-100">Scan QR</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">Scan machine or job sticker to start</p>
          </button>

          <button
            type="button"
            onClick={() => navigate("/work-orders")}
            className="text-left rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 hover:border-amber-500 transition-colors cursor-pointer space-y-1"
          >
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-amber-500 text-white text-xs font-bold flex items-center justify-center shrink-0">2</span>
              <span className="text-sm font-bold text-slate-900 dark:text-slate-100">Take Photo</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">Click photo before & after work</p>
          </button>

          <button
            type="button"
            onClick={() => navigate("/work-orders")}
            className="text-left rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 hover:border-purple-500 transition-colors cursor-pointer space-y-1"
          >
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-purple-600 text-white text-xs font-bold flex items-center justify-center shrink-0">3</span>
              <span className="text-sm font-bold text-slate-900 dark:text-slate-100">Sign Name</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">Sign with finger and send for check</p>
          </button>

          <button
            type="button"
            onClick={() => navigate("/work-orders")}
            className="text-left rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 hover:border-emerald-500 transition-colors cursor-pointer space-y-1"
          >
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0">4</span>
              <span className="text-sm font-bold text-slate-900 dark:text-slate-100">Get OK</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">Supervisor checks & marks job Done</p>
          </button>
        </div>
      </div>

      {/* Role-Specific KPI Cards */}
      {roleKey === "super_admin" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <KpiCard label="Total Users" value={users.length} subtext="Across all roles & plants" icon={Users} tone="blue" onClick={() => navigate("/users-rbac")} />
          <KpiCard label="Total Plants" value={plants.length} subtext={`${departments.length} departments active`} icon={Factory} tone="purple" onClick={() => navigate("/organization")} />
          <KpiCard label="Total Work Orders" value={metrics.totalWork} subtext={`${metrics.completionRate}% completion rate`} icon={ClipboardList} tone="emerald" onClick={() => navigate("/work-orders")} />
          <KpiCard label="Delayed Work" value={metrics.delayed} subtext={`${metrics.rework} in rework loop`} icon={AlertTriangle} tone="rose" onClick={() => navigate("/work-orders")} />
        </div>
      )}

      {roleKey === "admin" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <KpiCard label="Managed Users" value={users.length} subtext={`${users.filter((u) => u.status === "active").length} active`} icon={Users} tone="blue" onClick={() => navigate("/users-rbac")} />
          <KpiCard label="Departments" value={departments.length} subtext={`${plants.length} plants configured`} icon={Factory} tone="purple" onClick={() => navigate("/organization")} />
          <KpiCard label="Dynamic Roles" value={roles.length} subtext="RBAC permission matrix" icon={ShieldCheck} tone="emerald" onClick={() => navigate("/users-rbac")} />
          <KpiCard label="QR Scan Events" value={qrLogs.length} subtext="Duplicate prevention active" icon={QrCode} tone="amber" onClick={() => navigate("/qr-tracking")} />
        </div>
      )}

      {roleKey === "manager" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <KpiCard label="Assigned Work" value={metrics.assigned} subtext="Awaiting technician start" icon={ClipboardList} tone="blue" onClick={() => navigate("/work-orders")} />
          <KpiCard label="In Progress" value={metrics.inProgress} subtext="Active on shop floor" icon={Clock} tone="amber" onClick={() => navigate("/work-orders")} />
          <KpiCard label="Pending Approval" value={metrics.verified} subtext="Verified by Team Leader" icon={CheckCircle2} tone="purple" onClick={() => navigate("/work-orders")} />
          <KpiCard label="Delayed Work" value={metrics.delayed} subtext="Requires escalation" icon={AlertTriangle} tone="rose" onClick={() => navigate("/work-orders")} />
        </div>
      )}

      {roleKey === "team_leader" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <KpiCard label="Team Assignments" value={metrics.totalWork} subtext="Tracked across shifts" icon={ClipboardList} tone="blue" onClick={() => navigate("/work-orders")} />
          <KpiCard label="Pending Verification" value={metrics.submitted} subtext="Submitted by employees" icon={CheckCircle2} tone="purple" onClick={() => navigate("/work-orders")} />
          <KpiCard label="Rework Requests" value={metrics.rework} subtext="Awaiting re-submission" icon={RotateCcw} tone="rose" onClick={() => navigate("/work-orders")} />
          <KpiCard label="QR Scans Logged" value={qrLogs.length} subtext="Start & end timestamps" icon={QrCode} tone="emerald" onClick={() => navigate("/qr-tracking")} />
        </div>
      )}

      {roleKey === "employee" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <KpiCard label="My Assigned Work" value={metrics.myWork.length} subtext="Personal & team tasks" icon={ClipboardList} tone="blue" onClick={() => navigate("/work-orders")} />
          <KpiCard label="Today's Active" value={metrics.myWork.filter((w) => w.status === "assigned" || w.status === "in_progress").length} subtext="Ready for execution" icon={Clock} tone="amber" onClick={() => navigate("/work-orders")} />
          <KpiCard label="Rework Needed" value={metrics.myWork.filter((w) => w.status === "rework").length} subtext="Check TL remarks" icon={RotateCcw} tone="rose" onClick={() => navigate("/work-orders")} />
          <KpiCard label="Submitted / Done" value={metrics.myWork.filter((w) => w.status === "submitted" || w.status === "completed" || w.status === "verified").length} subtext="Evidence uploaded" icon={CheckCircle2} tone="emerald" onClick={() => navigate("/work-orders")} />
        </div>
      )}

      {/* Middle Row: Workflow Status Distribution & Department Load */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Work Lifecycle Status Distribution
              </h3>
            </div>
            <span className="text-xs text-slate-500">{metrics.totalWork} total</span>
          </div>

          <div className="space-y-2.5 pt-1">
            {statusBreakdown.map((st) => (
              <div key={st.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-200">{st.label}</span>
                  <span className="text-slate-500 font-mono">
                    {st.count} ({st.pct}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${st.barClass}`}
                    style={{ width: `${Math.max(st.pct, st.count > 0 ? 8 : 0)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm">
          <div className="flex items-center gap-2">
            <Factory className="w-4 h-4 text-purple-600" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Department Workload
            </h3>
          </div>
          <div className="space-y-2">
            {departmentBreakdown.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 dark:text-slate-100 truncate">{d.name}</p>
                  <p className="text-[11px] font-mono text-slate-500">{d.code}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Badge variant="info" size="sm">{d.total} WO</Badge>
                  {d.delayed > 0 && <Badge variant="danger" size="sm">{d.delayed} late</Badge>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Live Work Queue + Quick Actions & Audit Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {roleKey === "employee" ? "My Work Queue" : "Live Work Orders Queue"}
            </h3>
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate("/work-orders")}
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            >
              View All
            </Button>
          </div>
          <div className="space-y-2">
            {visibleQueue.slice(0, 5).map((wo) => (
              <button
                type="button"
                key={wo.id}
                onClick={() => navigate("/work-orders")}
                className="w-full text-left flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">
                      {wo.code}
                    </span>
                    <Badge
                      variant={
                        wo.priority === "critical"
                          ? "danger"
                          : wo.priority === "high"
                            ? "warning"
                            : "info"
                      }
                      size="sm"
                    >
                      {wo.priority}
                    </Badge>
                  </div>
                  <p className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate mt-0.5">
                    {wo.title}
                  </p>
                </div>
                <Badge
                  variant={
                    wo.status === "completed"
                      ? "success"
                      : wo.status === "rework"
                        ? "danger"
                        : "info"
                  }
                  size="sm"
                >
                  {wo.status.replace("_", " ")}
                </Badge>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4 shadow-sm">
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Quick Actions
            </h3>
            <div className="grid grid-cols-1 gap-2">
              <Button
                size="sm"
                variant="primary"
                fullWidth
                onClick={() => navigate("/qr-tracking")}
                leftIcon={<QrCode className="w-4 h-4" />}
              >
                Open QR Scanner
              </Button>
              <Button
                size="sm"
                variant="outline"
                fullWidth
                onClick={() => navigate("/work-orders")}
                leftIcon={<ClipboardList className="w-4 h-4" />}
              >
                Manage Work Orders
              </Button>
              <Button
                size="sm"
                variant="ghost"
                fullWidth
                onClick={() => navigate("/reports")}
                leftIcon={<BarChart3 className="w-4 h-4" />}
              >
                Reports & CSV Export
              </Button>
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-slate-500" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Recent Audit Activity
              </h4>
            </div>
            {auditLogs.slice(0, 4).map((log) => (
              <div
                key={log.id}
                className="text-xs p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50"
              >
                <p className="font-semibold text-slate-800 dark:text-slate-100">
                  {log.action}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {log.actorName} • {log.entityId}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
