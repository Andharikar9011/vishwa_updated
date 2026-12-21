import { useMemo, useState } from "react";
import { Download, BarChart3 } from "lucide-react";
import { Badge, Button, toast } from "@/shared/ui";
import { SESSION_KEYS, getSessionData, setSessionData } from "@/shared/lib/Storage/sessionstorage";
import { useWorkStore } from "../useWorkStore";

// ----------------------------------------------------
// Component
// ----------------------------------------------------

export default function ReportsPage() {
  const { workOrders, users, teams, qrLogs } = useWorkStore();
  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly">(
    () => getSessionData<{ period?: "daily" | "weekly" | "monthly" }>(SESSION_KEYS.REPORT_FILTERS)?.period || "weekly"
  );

  const handlePeriodChange = (next: "daily" | "weekly" | "monthly") => {
    setPeriod(next);
    setSessionData(SESSION_KEYS.REPORT_FILTERS, { period: next });
  };

  const summary = useMemo(() => {
    const total = workOrders.length || 1;
    const completed = workOrders.filter((w) => w.status === "completed").length;
    const pending = workOrders.filter((w) => w.status === "assigned" || w.status === "in_progress").length;
    const awaitingApproval = workOrders.filter((w) => w.status === "submitted" || w.status === "verified").length;
    const delayed = workOrders.filter(
      (w) => w.status !== "completed" && new Date(w.deadline).getTime() < Date.now()
    ).length;
    return {
      total: workOrders.length,
      completed,
      pending,
      awaitingApproval,
      delayed,
      completionRate: Math.round((completed / total) * 100),
      validScans: qrLogs.filter((q) => q.authorized && !q.duplicate).length,
      blockedScans: qrLogs.filter((q) => !q.authorized || q.duplicate).length,
    };
  }, [workOrders, qrLogs]);

  const employeeStats = useMemo(() => {
    return users.map((u) => {
      const assigned = workOrders.filter((w) => w.assignedEmployeeId === u.id);
      const done = assigned.filter((w) => w.status === "completed" || w.status === "verified").length;
      const rework = assigned.filter((w) => w.status === "rework").length;
      return { user: u, assigned: assigned.length, done, rework };
    });
  }, [users, workOrders]);

  const handleExportCsv = () => {
    const headers = ["Code", "Title", "Priority", "Status", "Deadline", "EstimatedHours"];
    const rows = workOrders.map((w) => [
      w.code,
      `"${w.title.replace(/"/g, '""')}"`,
      w.priority,
      w.status,
      w.deadline,
      String(w.estimatedHours),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `industrial-work-report-${period}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${period} CSV report.`);
  };

  return (
    <div className="space-y-4 p-2 md:p-4">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-blue-600" />
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Work Reports</h2>
            <p className="text-xs text-slate-500">See how many jobs are done, running, or late. Download sheet anytime.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {(["daily", "weekly", "monthly"] as const).map((p) => (
            <Button key={p} size="sm" variant={period === p ? "primary" : "outline"} onClick={() => handlePeriodChange(p)}>
              {p === "daily" ? "Today" : p === "weekly" ? "This Week" : "This Month"}
            </Button>
          ))}
          <Button size="sm" variant="secondary" onClick={handleExportCsv} leftIcon={<Download className="w-3.5 h-3.5" />}>
            Download Sheet
          </Button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-2">
          <p className="text-xs font-medium text-slate-500">Jobs Done Rate</p>
          <p className="text-2xl font-bold text-emerald-600">{summary.completionRate}%</p>
          <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${summary.completionRate}%` }} />
          </div>
          <p className="text-[11px] text-slate-400">{summary.completed} of {summary.total} finished</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-1">
          <p className="text-xs font-medium text-slate-500">Running Jobs</p>
          <p className="text-2xl font-bold text-blue-600">{summary.pending}</p>
          <p className="text-[11px] text-slate-400">{summary.awaitingApproval} waiting for OK</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-1">
          <p className="text-xs font-medium text-slate-500">Late Jobs</p>
          <p className="text-2xl font-bold text-rose-600">{summary.delayed}</p>
          <p className="text-[11px] text-slate-400">Crossed finish date</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-1">
          <p className="text-xs font-medium text-slate-500">Valid QR Scans</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{summary.validScans}</p>
          <p className="text-[11px] text-slate-400">{summary.blockedScans} blocked / repeat</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Employee Performance */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold">Employee Performance</h3>
          </div>
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-800/60">
              <tr>
                <th className="p-3 font-semibold">Employee</th>
                <th className="p-3 font-semibold text-center">Assigned</th>
                <th className="p-3 font-semibold text-center">Verified/Done</th>
                <th className="p-3 font-semibold text-center">Rework</th>
              </tr>
            </thead>
            <tbody>
              {employeeStats.map((s) => (
                <tr key={s.user.id} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="p-3 font-medium">{s.user.name}</td>
                  <td className="p-3 text-center">{s.assigned}</td>
                  <td className="p-3 text-center"><Badge variant="success" size="sm">{s.done}</Badge></td>
                  <td className="p-3 text-center"><Badge variant={s.rework > 0 ? "danger" : "default"} size="sm">{s.rework}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Team Performance */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold">Team Performance</h3>
          </div>
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-800/60">
              <tr>
                <th className="p-3 font-semibold">Team</th>
                <th className="p-3 font-semibold text-center">Members</th>
                <th className="p-3 font-semibold text-center">Work Orders</th>
                <th className="p-3 font-semibold text-center">Completed</th>
              </tr>
            </thead>
            <tbody>
              {teams.map((t) => {
                const tWork = workOrders.filter((w) => w.assignedTeamId === t.id);
                const tDone = tWork.filter((w) => w.status === "completed" || w.status === "verified").length;
                return (
                  <tr key={t.id} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="p-3 font-medium">{t.name}</td>
                    <td className="p-3 text-center">{t.memberIds.length}</td>
                    <td className="p-3 text-center">{tWork.length}</td>
                    <td className="p-3 text-center"><Badge variant="success" size="sm">{tDone}</Badge></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
