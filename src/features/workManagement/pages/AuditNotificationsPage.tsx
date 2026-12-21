import { useMemo, useState } from "react";
import { Bell, ShieldAlert, CheckCheck } from "lucide-react";
import { Badge, Button, DataTable, type ColumnDef } from "@/shared/ui";
import { useWorkStore } from "../useWorkStore";
import type { AuditLogRecord } from "../types";

// ----------------------------------------------------
// Component
// ----------------------------------------------------

export default function AuditNotificationsPage() {
  const { notifications, auditLogs, markNotificationRead, markAllNotificationsRead } = useWorkStore();
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const filteredLogs = useMemo(
    () => (categoryFilter === "all" ? auditLogs : auditLogs.filter((l) => l.category === categoryFilter)),
    [auditLogs, categoryFilter]
  );

  const columns: ColumnDef<AuditLogRecord>[] = useMemo(
    () => [
      {
        id: "timestamp",
        key: "timestamp",
        label: "Timestamp",
        sortable: true,
        width: 170,
        render: (row) => <span className="text-xs">{new Date(row.timestamp).toLocaleString()}</span>,
      },
      {
        id: "category",
        key: "category",
        label: "Category",
        width: 110,
        render: (row) => <Badge variant="info" size="sm">{row.category.toUpperCase()}</Badge>,
      },
      {
        id: "action",
        key: "action",
        label: "Action",
        width: 180,
        render: (row) => <span className="text-xs font-mono font-semibold">{row.action}</span>,
      },
      {
        id: "actorName",
        key: "actorName",
        label: "Actor",
        width: 180,
        render: (row) => (
          <div className="text-xs">
            <p className="font-semibold">{row.actorName}</p>
            <p className="text-[11px] text-slate-500">{row.actorRole}</p>
          </div>
        ),
      },
      {
        id: "details",
        key: "details",
        label: "Details",
        width: 300,
      },
    ],
    []
  );

  return (
    <div className="space-y-4 p-2 md:p-4">
      {/* Quick Alert Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-xs text-slate-500">New Messages</p>
          <p className="text-2xl font-bold text-blue-600 mt-0.5">{notifications.filter((n) => !n.read).length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-xs text-slate-500">All History Events</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">{auditLogs.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-xs text-slate-500">QR Events</p>
          <p className="text-2xl font-bold text-emerald-600 mt-0.5">{auditLogs.filter((l) => l.category === "qr").length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-xs text-slate-500">Approval Actions</p>
          <p className="text-2xl font-bold text-purple-600 mt-0.5">{auditLogs.filter((l) => l.category === "approval").length}</p>
        </div>
      </div>

      {/* Notifications Center */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Messages & Alerts ({notifications.filter((n) => !n.read).length} new)
            </h2>
          </div>
          <Button size="sm" variant="outline" onClick={markAllNotificationsRead} leftIcon={<CheckCheck className="w-3.5 h-3.5" />}>
            Mark All Seen
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => markNotificationRead(n.id)}
              className={`cursor-pointer p-3 rounded-xl border text-xs transition-colors ${
                n.read
                  ? "border-slate-100 dark:border-slate-800 opacity-70"
                  : "border-blue-200 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/20"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <Badge variant={n.type === "deadline" ? "danger" : n.type === "approval" ? "warning" : "info"} size="sm">
                  {n.type}
                </Badge>
                {!n.read && <span className="w-2 h-2 rounded-full bg-blue-600" />}
              </div>
              <p className="font-semibold text-slate-900 dark:text-slate-100">{n.title}</p>
              <p className="text-slate-600 dark:text-slate-300 mt-0.5">{n.message}</p>
              <p className="text-[10px] text-slate-400 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Audit Logs */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 shadow-sm">
        <div className="px-3 pt-2 pb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Work History & All Changes</h3>
          </div>
          <select
            aria-label="Filter audit category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-medium"
          >
            <option value="all">Show All</option>
            <option value="work">Jobs</option>
            <option value="approval">Approvals</option>
            <option value="qr">QR Scans</option>
            <option value="user">People</option>
            <option value="workflow">Steps</option>
            <option value="config">Settings</option>
          </select>
        </div>
        <DataTable<AuditLogRecord>
          data={filteredLogs}
          columns={columns}
          enableSearch
          getRowId={(r) => r.id}
          height="420px"
        />
      </div>
    </div>
  );
}
