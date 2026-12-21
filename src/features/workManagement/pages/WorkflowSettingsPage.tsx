import { useState } from "react";
import { GitBranch, SlidersHorizontal, Bell, ShieldCheck, Save } from "lucide-react";
import { Badge, Button, toast } from "@/shared/ui";
import { SESSION_KEYS, setSessionData, removeSessionData } from "@/shared/lib/Storage/sessionstorage";
import { useWorkStore } from "../useWorkStore";

// ----------------------------------------------------
// Component
// ----------------------------------------------------

export default function WorkflowSettingsPage() {
  const { workflows, roles, settings, hasPermission, saveWorkflow, updateSettings } = useWorkStore();
  const canManageWorkflow = hasPermission("workflow.manage");
  const canManageSettings = hasPermission("settings.manage");

  const activeWorkflow = workflows[0];
  const [escalationHours, setEscalationHours] = useState(activeWorkflow.escalationHours);
  const [allowRework, setAllowRework] = useState(activeWorkflow.allowRework);
  const [localSettings, setLocalSettings] = useState(settings);

  const handleToggleSetting = <K extends keyof typeof localSettings>(key: K, value: (typeof localSettings)[K]) => {
    const next = { ...localSettings, [key]: value };
    setLocalSettings(next);
    // Keep unsaved configuration edits in sessionStorage only during this tab session.
    setSessionData(SESSION_KEYS.CONFIG_DRAFT, { ...next });
  };

  const handleSaveSettings = () => {
    updateSettings(localSettings);
    removeSessionData(SESSION_KEYS.CONFIG_DRAFT);
    toast.success("System configuration saved.");
  };

  const handleSaveWorkflow = () => {
    saveWorkflow({
      ...activeWorkflow,
      escalationHours: Number(escalationHours) || 24,
      allowRework,
    });
    removeSessionData(SESSION_KEYS.WORKFLOW_DRAFT);
    toast.success("Workflow rules updated.");
  };

  return (
    <div className="space-y-4 p-2 md:p-4">
      {/* Simple Guide Banner */}
      <div className="rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50/70 dark:bg-blue-950/30 px-4 py-3 text-xs text-slate-700 dark:text-slate-200">
        <strong>Easy Guide:</strong> Turn switches ON or OFF to control if workers must scan QR, take photos, or sign their name before finishing a job.
      </div>

      {/* Workflow Overview Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 md:p-5 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <GitBranch className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">{activeWorkflow.name}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{activeWorkflow.description}</p>
            </div>
          </div>
          <Badge variant="success" size="sm">Active Workflow</Badge>
        </div>

        {/* Status Pipeline */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Job Steps (Start to Finish)</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {activeWorkflow.statuses.map((st) => (
              <div
                key={st.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-2.5 flex flex-col items-start gap-1.5"
              >
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-[11px] font-bold flex items-center justify-center">
                  {st.order}
                </span>
                <Badge variant={st.color === "purple" ? "info" : st.color} size="sm">
                  {st.label}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Transition Rules Table */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Transition Rules & Guards</h3>
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60">
                <tr>
                  <th className="p-2.5 font-semibold">Action</th>
                  <th className="p-2.5 font-semibold">From → To</th>
                  <th className="p-2.5 font-semibold">Allowed Roles</th>
                  <th className="p-2.5 font-semibold">Required Guards</th>
                </tr>
              </thead>
              <tbody>
                {activeWorkflow.transitions.map((t, i) => (
                  <tr key={i} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="p-2.5 font-semibold text-slate-800 dark:text-slate-100">{t.label}</td>
                    <td className="p-2.5 font-mono text-[11px]">{t.fromStatus} → {t.toStatus}</td>
                    <td className="p-2.5">
                      <div className="flex flex-wrap gap-1">
                        {t.allowedRoleIds.map((rid) => (
                          <Badge key={rid} variant="default" size="sm">
                            {roles.find((r) => r.id === rid)?.name || rid}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="p-2.5">
                      <div className="flex flex-wrap gap-1">
                        {t.requireQrScan && <Badge variant="info" size="sm">QR Scan</Badge>}
                        {t.requireBeforeImages && <Badge variant="warning" size="sm">Before Image</Badge>}
                        {t.requireAfterImages && <Badge variant="warning" size="sm">After Image</Badge>}
                        {t.requireSignature && <Badge variant="success" size="sm">Signature</Badge>}
                        {!t.requireQrScan && !t.requireBeforeImages && !t.requireAfterImages && !t.requireSignature && (
                          <span className="text-slate-400">None</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Escalation Controls */}
        <div className="flex flex-wrap items-end justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-4">
            <label className="text-xs space-y-1">
              <span className="font-semibold block">Escalation SLA (hours)</span>
              <input
                type="number"
                min={1}
                disabled={!canManageWorkflow}
                value={escalationHours}
                onChange={(e) => setEscalationHours(Number(e.target.value))}
                className="w-28 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium mt-4">
              <input
                type="checkbox"
                disabled={!canManageWorkflow}
                checked={allowRework}
                onChange={(e) => setAllowRework(e.target.checked)}
                className="w-4 h-4 accent-blue-600"
              />
              Allow Reject / Rework Loop
            </label>
          </div>
          {canManageWorkflow && (
            <Button size="sm" variant="primary" onClick={handleSaveWorkflow} leftIcon={<Save className="w-3.5 h-3.5" />}>
              Save Workflow Rules
            </Button>
          )}
        </div>
      </div>

      {/* System Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Photo, QR & Sign Rules</h3>
          </div>
          {[
            ["qrTrackingEnabled", "Must scan QR sticker on job"],
            ["preventDuplicateQrScans", "Stop same QR scan again in 5 min"],
            ["autoAssignQrOnCreate", "Auto make QR sticker for new job"],
            ["requireBeforeImagesDefault", "Must take Before Photo"],
            ["requireAfterImagesDefault", "Must take After Photo"],
            ["requireEmployeeSignature", "Must take Worker Finger Sign"],
            ["requireTeamLeaderSignature", "Must take Team Leader Sign"],
            ["requireManagerSignature", "Must take Manager Sign"],
          ].map(([key, label]) => (
            <label key={key} className="flex items-center justify-between gap-2 text-xs py-1 border-b border-slate-100 dark:border-slate-800 last:border-0">
              <span className="text-slate-700 dark:text-slate-200">{label}</span>
              <input
                type="checkbox"
                disabled={!canManageSettings}
                checked={Boolean(localSettings[key as keyof typeof localSettings])}
                onChange={(e) => handleToggleSetting(key as keyof typeof localSettings, e.target.checked as never)}
                className="w-4 h-4 accent-blue-600"
              />
            </label>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Notification & Reminder Settings</h3>
            </div>
            {[
              ["emailNotifications", "Send Email Notifications for Assignments & Approvals"],
              ["pushNotifications", "Enable Real-time Browser / Mobile Alerts"],
              ["escalationAlerts", "Trigger Escalation Alerts for Delayed Work"],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center justify-between gap-2 text-xs py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-700 dark:text-slate-200">{label}</span>
                <input
                  type="checkbox"
                  disabled={!canManageSettings}
                  checked={Boolean(localSettings[key as keyof typeof localSettings])}
                  onChange={(e) => handleToggleSetting(key as keyof typeof localSettings, e.target.checked as never)}
                  className="w-4 h-4 accent-blue-600"
                />
              </label>
            ))}

            <label className="block text-xs space-y-1 pt-2">
              <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5" /> Deadline Reminder Lead Time (hours)
              </span>
              <input
                type="number"
                min={1}
                disabled={!canManageSettings}
                value={localSettings.deadlineReminderHours}
                onChange={(e) => handleToggleSetting("deadlineReminderHours", Number(e.target.value))}
                className="w-32 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </label>
          </div>

          {canManageSettings && (
            <div className="pt-4 flex justify-end">
              <Button variant="primary" size="sm" onClick={handleSaveSettings} leftIcon={<Save className="w-4 h-4" />}>
                Save System Settings
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
