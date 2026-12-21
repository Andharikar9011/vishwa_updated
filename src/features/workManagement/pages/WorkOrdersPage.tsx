import { useMemo, useState, type ChangeEvent } from "react";
import {
  Plus,
  QrCode,
  MessageSquare,
  History,
  CheckCircle2,
  RotateCcw,
  Trash2,
  Paperclip,
  PenTool,
  AlertTriangle,
  Upload,
  FileText,
} from "lucide-react";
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
import { EvidenceUploader, MAX_TASK_FILE_SIZE_BYTES } from "../components/EvidenceUploader";
import { QrCodeVisual } from "../components/QrCodeVisual";
import { SignaturePad } from "../components/SignaturePad";
import { useWorkStore } from "../useWorkStore";
import type { WorkCategory, WorkEvidenceItem, WorkOrder, WorkPriority } from "../types";

// Pending file payload before a new work order has an id.
type PendingTaskFile = Omit<WorkEvidenceItem, "id" | "uploadedBy" | "uploadedAt" | "verified">;

// ----------------------------------------------------
// Constants & Draft Types
// ----------------------------------------------------

interface WorkDraftForm {
  title: string;
  description: string;
  category: WorkCategory;
  priority: WorkPriority;
  plantId: string;
  departmentId: string;
  machineId: string;
  assigneeType: "employee" | "team";
  assignedEmployeeId: string;
  assignedTeamId: string;
  deadline: string;
  estimatedHours: number;
  requireBeforeImages: boolean;
  requireAfterImages: boolean;
  requireSignature: boolean;
}

const PRIORITY_BADGE: Record<WorkPriority, "default" | "info" | "warning" | "danger"> = {
  low: "default",
  medium: "info",
  high: "warning",
  critical: "danger",
};

const CATEGORY_LABELS: Record<WorkCategory, string> = {
  preventive_maintenance: "Preventive Maintenance",
  corrective_repair: "Corrective Repair",
  safety_inspection: "Safety Inspection",
  quality_audit: "Quality Audit",
  calibration: "Calibration",
  installation: "Installation",
};

// ----------------------------------------------------
// Component
// ----------------------------------------------------

export default function WorkOrdersPage() {
  const {
    workOrders,
    workflows,
    users,
    teams,
    plants,
    departments,
    machines,
    settings,
    getCurrentUser,
    getCurrentRole,
    hasPermission,
    createWorkOrder,
    deleteWorkOrder,
    addComment,
    addEvidence,
    removeEvidence,
    toggleVerifyEvidence,
    addSignature,
    transitionWorkStatus,
  } = useWorkStore();

  const currentUser = getCurrentUser();
  const currentRole = getCurrentRole();
  const workflow = workflows[0];

  const canCreate = hasPermission("work.create");
  const canDelete = hasPermission("work.delete");
  const canVerify = hasPermission("work.verify");
  const canExecute = hasPermission("work.execute") || hasPermission("work.edit");

  // Session-persisted temporary filters
  const savedFilters = getSessionData<{ status?: string; priority?: string }>(SESSION_KEYS.WORK_FILTERS);
  const [statusFilter, setStatusFilter] = useState(savedFilters?.status || "all");
  const [priorityFilter, setPriorityFilter] = useState(savedFilters?.priority || "all");

  // Session-persisted draft creation wizard
  const defaultDraft = (): WorkDraftForm => ({
    title: "",
    description: "",
    category: "preventive_maintenance",
    priority: "medium",
    plantId: plants[0]?.id || "",
    departmentId: departments[0]?.id || "",
    machineId: machines[0]?.id || "",
    assigneeType: "employee",
    assignedEmployeeId: users.find((u) => u.roleId === "role_employee")?.id || users[0]?.id || "",
    assignedTeamId: teams[0]?.id || "",
    deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
    estimatedHours: 2,
    requireBeforeImages: settings.requireBeforeImagesDefault,
    requireAfterImages: settings.requireAfterImagesDefault,
    requireSignature: settings.requireEmployeeSignature,
  });

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState<number>(
    () => getSessionData<number>(SESSION_KEYS.WORK_WIZARD_STEP) || 1
  );
  const [draft, setDraft] = useState<WorkDraftForm>(
    () => getSessionData<WorkDraftForm>(SESSION_KEYS.WORK_DRAFT_FORM) || defaultDraft()
  );
  // Keep pending file binaries in React state only (never store large data URLs in sessionStorage).
  const [pendingFiles, setPendingFiles] = useState<PendingTaskFile[]>([]);

  // Selected work order detail modal
  const [selectedWorkId, setSelectedWorkId] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<"overview" | "evidence" | "signatures" | "comments" | "history">("overview");
  const [commentText, setCommentText] = useState("");
  const [remarks, setRemarks] = useState("");

  const selectedWork = useMemo(
    () => workOrders.find((w) => w.id === selectedWorkId) || null,
    [workOrders, selectedWorkId]
  );

  const updateFilters = (nextStatus: string, nextPriority: string) => {
    setStatusFilter(nextStatus);
    setPriorityFilter(nextPriority);
    setSessionData(SESSION_KEYS.WORK_FILTERS, { status: nextStatus, priority: nextPriority });
  };

  const updateDraft = (partial: Partial<WorkDraftForm>) => {
    const next = { ...draft, ...partial };
    setDraft(next);
    // Persist unsaved work draft temporarily in sessionStorage for tab-refresh resilience.
    setSessionData(SESSION_KEYS.WORK_DRAFT_FORM, next);
  };

  const updateStep = (step: number) => {
    setWizardStep(step);
    setSessionData(SESSION_KEYS.WORK_WIZARD_STEP, step);
  };

  const handleQuickTaskUpload = (workOrder: WorkOrder, event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (files.length === 0) return;

    files.forEach((file) => {
      if (file.size > MAX_TASK_FILE_SIZE_BYTES) {
        toast.error(`"${file.name}" exceeds the 5 MB limit.`);
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        addEvidence(workOrder.id, {
          stage: "document",
          fileName: file.name,
          mimeType: file.type || "application/octet-stream",
          sizeBytes: file.size,
          dataUrl: String(reader.result || ""),
        });
        toast.success(`Added "${file.name}" to ${workOrder.code}.`);
      };
      reader.onerror = () => {
        toast.error(`Failed to read "${file.name}".`);
      };
      reader.readAsDataURL(file);
    });
  };

  const handlePendingFilesChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (files.length === 0) return;

    files.forEach((file) => {
      if (file.size > MAX_TASK_FILE_SIZE_BYTES) {
        toast.error(`"${file.name}" exceeds the 5 MB limit.`);
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        setPendingFiles((prev) => [
          ...prev,
          {
            stage: "document",
            fileName: file.name,
            mimeType: file.type || "application/octet-stream",
            sizeBytes: file.size,
            dataUrl: String(reader.result || ""),
          },
        ]);
      };
      reader.onerror = () => {
        toast.error(`Failed to read "${file.name}".`);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleCreateSubmit = () => {
    if (!draft.title.trim()) {
      toast.error("Work order title is required.");
      updateStep(1);
      return;
    }

    const created = createWorkOrder({
      title: draft.title.trim(),
      description: draft.description.trim() || "Execute work as per plant SOP.",
      category: draft.category,
      priority: draft.priority,
      workflowId: workflow.id,
      plantId: draft.plantId || plants[0]?.id || "",
      departmentId: draft.departmentId || departments[0]?.id || "",
      machineId: draft.machineId || undefined,
      assigneeType: draft.assigneeType,
      assignedEmployeeId: draft.assigneeType === "employee" ? draft.assignedEmployeeId : undefined,
      assignedTeamId: draft.assigneeType === "team" ? draft.assignedTeamId : undefined,
      deadline: new Date(draft.deadline || Date.now()).toISOString(),
      estimatedHours: Number(draft.estimatedHours) || 1,
      dependsOnIds: [],
      requireBeforeImages: draft.requireBeforeImages,
      requireAfterImages: draft.requireAfterImages,
      requireSignature: draft.requireSignature,
    });

    // Attach any related files selected during task creation.
    pendingFiles.forEach((fileItem) => addEvidence(created.id, fileItem));

    // Clean up temporary sessionStorage draft automatically after successful submission.
    removeSessionData(SESSION_KEYS.WORK_DRAFT_FORM);
    removeSessionData(SESSION_KEYS.WORK_WIZARD_STEP);
    setDraft(defaultDraft());
    setPendingFiles([]);
    setWizardStep(1);
    setIsCreateOpen(false);
    toast.success(`Created ${created.code} with unique QR code.`);
  };

  // Scope visible work orders for employees
  const scopedWork = useMemo(() => {
    const base =
      currentRole?.key === "employee"
        ? workOrders.filter(
            (w) => w.assignedEmployeeId === currentUser.id || w.assignedTeamId === currentUser.teamId
          )
        : workOrders;

    return base.filter((w) => {
      if (statusFilter !== "all" && w.status !== statusFilter) return false;
      if (priorityFilter !== "all" && w.priority !== priorityFilter) return false;
      return true;
    });
  }, [workOrders, currentRole, currentUser, statusFilter, priorityFilter]);

  const availableTransitions = useMemo(() => {
    if (!selectedWork || !currentRole) return [];
    return workflow.transitions.filter(
      (t) => t.fromStatus === selectedWork.status && t.allowedRoleIds.includes(currentRole.id)
    );
  }, [selectedWork, currentRole, workflow]);

  const columns: ColumnDef<WorkOrder>[] = useMemo(
    () => [
      {
        id: "code",
        key: "code",
        label: "Work Order",
        sortable: true,
        width: 280,
        render: (row) => {
          const isOverdue = row.status !== "completed" && new Date(row.deadline).getTime() < Date.now();
          return (
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-mono font-bold text-blue-600 dark:text-blue-400">{row.code}</span>
                {isOverdue && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-rose-600">
                    <AlertTriangle className="w-3 h-3" /> Overdue
                  </span>
                )}
              </div>
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">{row.title}</p>
            </div>
          );
        },
      },
      {
        id: "priority",
        key: "priority",
        label: "Priority",
        sortable: true,
        width: 110,
        render: (row) => (
          <Badge variant={PRIORITY_BADGE[row.priority]} size="sm">
            {row.priority.toUpperCase()}
          </Badge>
        ),
      },
      {
        id: "status",
        key: "status",
        label: "Status",
        sortable: true,
        width: 180,
        render: (row) => {
          const st = workflow.statuses.find((s) => s.key === row.status);
          return (
            <Badge variant={st?.color === "purple" ? "info" : st?.color || "default"} size="sm">
              {st?.label || row.status}
            </Badge>
          );
        },
      },
      {
        id: "assignee",
        label: "Assignee",
        width: 180,
        render: (row) => {
          const emp = users.find((u) => u.id === row.assignedEmployeeId);
          const team = teams.find((t) => t.id === row.assignedTeamId);
          return (
            <div className="text-xs">
              <p className="font-medium text-slate-800 dark:text-slate-200">{emp?.name || team?.name || "Unassigned"}</p>
              <p className="text-[11px] text-slate-500">{row.assigneeType === "team" ? "Team Assignment" : "Individual"}</p>
            </div>
          );
        },
      },
      {
        id: "deadline",
        key: "deadline",
        label: "Deadline",
        sortable: true,
        width: 130,
        render: (row) => (
          <span className="text-xs text-slate-600 dark:text-slate-300">
            {new Date(row.deadline).toLocaleDateString()}
          </span>
        ),
      },
      {
        id: "files",
        label: "Files",
        width: 185,
        render: (row) => (
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              leftIcon={<Paperclip className="w-3.5 h-3.5" />}
              aria-label={`View files for ${row.code}`}
              onClick={() => {
                setSelectedWorkId(row.id);
                setDetailTab("evidence");
                setRemarks("");
              }}
            >
              {row.evidence.length}
            </Button>
            {canExecute && (
              <label
                title={`Upload files for ${row.code}`}
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300 text-xs font-semibold cursor-pointer transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload
                <input
                  type="file"
                  multiple
                  accept="*/*"
                  className="sr-only"
                  aria-label={`Upload files for ${row.code}`}
                  onChange={(e) => handleQuickTaskUpload(row, e)}
                />
              </label>
            )}
          </div>
        ),
      },
      {
        id: "actions",
        label: "Actions",
        width: 140,
        render: (row) => (
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                setSelectedWorkId(row.id);
                setDetailTab("overview");
                setRemarks("");
              }}
            >
              Open
            </Button>
            {canDelete && (
              <Button
                size="sm"
                variant="ghost"
                aria-label={`Delete ${row.code}`}
                onClick={() => {
                  if (window.confirm(`Delete work order ${row.code}?`)) {
                    deleteWorkOrder(row.id);
                    toast.info(`Deleted ${row.code}`);
                  }
                }}
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-500" />
              </Button>
            )}
          </div>
        ),
      },
    ],
    [workflow, users, teams, canDelete, canExecute]
  );

  return (
    <div className="space-y-4 p-2 md:p-4">
      {/* Simple Visual Workflow Strip (Easy Indian English) */}
      <div className="rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50/70 dark:bg-blue-950/30 p-3.5 space-y-2">
        <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
          Job Flow — How Every Job Finishes
        </p>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
          <span className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">1. New Job</span>
          <span className="text-slate-400">→</span>
          <span className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">2. Scan QR & Start</span>
          <span className="text-slate-400">→</span>
          <span className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">3. Take Photo</span>
          <span className="text-slate-400">→</span>
          <span className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">4. Finger Sign</span>
          <span className="text-slate-400">→</span>
          <span className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">5. Supervisor Check</span>
          <span className="text-slate-400">→</span>
          <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white">6. Done ✓</span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => updateFilters(e.target.value, priorityFilter)}
            className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-medium"
          >
            <option value="all">All Status</option>
            {workflow.statuses.map((s) => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => updateFilters(statusFilter, e.target.value)}
            className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-medium"
          >
            <option value="all">All Urgency</option>
            <option value="critical">Very Urgent</option>
            <option value="high">High</option>
            <option value="medium">Normal</option>
            <option value="low">Low</option>
          </select>

          {(statusFilter !== "all" || priorityFilter !== "all") && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                updateFilters("all", "all");
                removeSessionData(SESSION_KEYS.WORK_FILTERS);
              }}
            >
              Clear Filter
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {draft.title && (
            <Badge variant="warning" size="sm">Saved Draft</Badge>
          )}
          {canCreate && (
            <Button
              size="sm"
              variant="primary"
              onClick={() => setIsCreateOpen(true)}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Add New Job
            </Button>
          )}
        </div>
      </div>

      {/* Work Orders DataTable */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-2 shadow-sm">
        <DataTable<WorkOrder>
          data={scopedWork}
          columns={columns}
          enableSearch
          getRowId={(r) => r.id}
          height="540px"
        />
      </div>

      {/* Multi-Step Work Creation Wizard Modal (Draft persisted in sessionStorage) */}
      <Modal open={isCreateOpen} onClose={() => setIsCreateOpen(false)} size="lg">
        <ModalHeader
          title="Create Work Order"
          description={`Step ${wizardStep} of 2 — Draft auto-saves temporarily in this browser tab`}
        />
        <ModalBody>
          {wizardStep === 1 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="text-xs space-y-1 md:col-span-2">
                <span className="font-semibold">Work Title *</span>
                <input
                  value={draft.title}
                  onChange={(e) => updateDraft({ title: e.target.value })}
                  placeholder="e.g. Hydraulic Press Valve Inspection"
                  className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </label>
              <label className="text-xs space-y-1 md:col-span-2">
                <span className="font-semibold">Instructions / Description</span>
                <textarea
                  rows={3}
                  value={draft.description}
                  onChange={(e) => updateDraft({ description: e.target.value })}
                  className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </label>
              <label className="text-xs space-y-1">
                <span className="font-semibold">Category</span>
                <select
                  value={draft.category}
                  onChange={(e) => updateDraft({ category: e.target.value as WorkCategory })}
                  className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs space-y-1">
                <span className="font-semibold">Priority</span>
                <select
                  value={draft.priority}
                  onChange={(e) => updateDraft({ priority: e.target.value as WorkPriority })}
                  className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </label>
              <label className="text-xs space-y-1">
                <span className="font-semibold">Machine / Asset</span>
                <select
                  value={draft.machineId}
                  onChange={(e) => updateDraft({ machineId: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  <option value="">None</option>
                  {machines.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </label>
              <label className="text-xs space-y-1">
                <span className="font-semibold">Estimated Hours</span>
                <input
                  type="number"
                  min={0.5}
                  step={0.5}
                  value={draft.estimatedHours}
                  onChange={(e) => updateDraft({ estimatedHours: Number(e.target.value) })}
                  className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </label>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="text-xs space-y-1">
                  <span className="font-semibold">Assignment Type</span>
                  <select
                    value={draft.assigneeType}
                    onChange={(e) => updateDraft({ assigneeType: e.target.value as "employee" | "team" })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    <option value="employee">Individual Employee</option>
                    <option value="team">Team Assignment</option>
                  </select>
                </label>

                {draft.assigneeType === "employee" ? (
                  <label className="text-xs space-y-1">
                    <span className="font-semibold">Assign Employee</span>
                    <select
                      value={draft.assignedEmployeeId}
                      onChange={(e) => updateDraft({ assignedEmployeeId: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                    >
                      {users.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.designation})</option>)}
                    </select>
                  </label>
                ) : (
                  <label className="text-xs space-y-1">
                    <span className="font-semibold">Assign Team</span>
                    <select
                      value={draft.assignedTeamId}
                      onChange={(e) => updateDraft({ assignedTeamId: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                    >
                      {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </label>
                )}

                <label className="text-xs space-y-1 md:col-span-2">
                  <span className="font-semibold">Deadline</span>
                  <input
                    type="datetime-local"
                    value={draft.deadline}
                    onChange={(e) => updateDraft({ deadline: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </label>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2 text-xs">
                <p className="font-bold text-slate-700 dark:text-slate-200">Mandatory Completion Controls</p>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={draft.requireBeforeImages} onChange={(e) => updateDraft({ requireBeforeImages: e.target.checked })} className="accent-blue-600" />
                  Require Before-Work Images
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={draft.requireAfterImages} onChange={(e) => updateDraft({ requireAfterImages: e.target.checked })} className="accent-blue-600" />
                  Require After-Work Images
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={draft.requireSignature} onChange={(e) => updateDraft({ requireSignature: e.target.checked })} className="accent-blue-600" />
                  Require Employee Digital Signature
                </label>
              </div>

              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 p-3 space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-700 dark:text-slate-200">Attach Related Files (Optional)</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Add SOPs, drawings, PDFs, or images (Max 5 MB each)</p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    Choose Files
                    <input
                      type="file"
                      multiple
                      accept="*/*"
                      className="sr-only"
                      onChange={handlePendingFilesChange}
                    />
                  </label>
                </div>

                {pendingFiles.length > 0 && (
                  <div className="space-y-1.5 max-h-32 overflow-y-auto">
                    {pendingFiles.map((file, idx) => (
                      <div
                        key={`${file.fileName}-${idx}`}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate font-medium text-slate-700 dark:text-slate-200">{file.fileName}</span>
                          <span className="text-[10px] text-slate-400 shrink-0">{(file.sizeBytes / 1024).toFixed(1)} KB</span>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${file.fileName}`}
                          onClick={() => setPendingFiles((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-rose-500 hover:text-rose-600 p-0.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </ModalBody>
        <ModalFooter>
          <Button
            variant="ghost"
            onClick={() => {
              removeSessionData(SESSION_KEYS.WORK_DRAFT_FORM);
              removeSessionData(SESSION_KEYS.WORK_WIZARD_STEP);
              setDraft(defaultDraft());
              setPendingFiles([]);
              setWizardStep(1);
              setIsCreateOpen(false);
            }}
          >
            Discard Draft
          </Button>
          {wizardStep === 1 ? (
            <Button variant="primary" onClick={() => updateStep(2)}>Next Step →</Button>
          ) : (
            <>
              <Button variant="outline" onClick={() => updateStep(1)}>← Back</Button>
              <Button variant="primary" onClick={handleCreateSubmit}>Create & Generate QR</Button>
            </>
          )}
        </ModalFooter>
      </Modal>

      {/* Work Order Execution, Evidence, Signature & Approval Modal */}
      <Modal open={Boolean(selectedWork)} onClose={() => setSelectedWorkId(null)} size="4xl">
        <ModalHeader
          title={selectedWork ? `${selectedWork.code} — ${selectedWork.title}` : "Work Order"}
          description={selectedWork ? CATEGORY_LABELS[selectedWork.category] : undefined}
        />
        <ModalBody>
          {selectedWork && (
            <div className="space-y-4">
              {/* Simple Visual Progress Bar — Anyone Can See Current Step */}
              {(() => {
                const steps = [
                  { key: "assigned", num: 1, label: "New Job" },
                  { key: "in_progress", num: 2, label: "Working" },
                  { key: "submitted", num: 3, label: "Sent" },
                  { key: "verified", num: 4, label: "TL OK" },
                  { key: "completed", num: 5, label: "Done" },
                ];
                const currentIdx =
                  selectedWork.status === "rework"
                    ? 1
                    : Math.max(
                        0,
                        steps.findIndex((s) => s.key === selectedWork.status)
                      );
                return (
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800 dark:text-slate-100">
                        Job Progress
                      </span>
                      {selectedWork.status === "rework" && (
                        <Badge variant="danger" size="sm">Fix Again Needed</Badge>
                      )}
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {steps.map((st, idx) => {
                        const done = idx < currentIdx || selectedWork.status === "completed";
                        const active = idx === currentIdx && selectedWork.status !== "completed";
                        return (
                          <div key={st.key} className="flex flex-col items-center text-center gap-1">
                            <span
                              className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center ${
                                done
                                  ? "bg-emerald-600 text-white"
                                  : active
                                    ? "bg-blue-600 text-white ring-2 ring-blue-300"
                                    : "bg-slate-200 dark:bg-slate-700 text-slate-500"
                              }`}
                            >
                              {done ? "✓" : st.num}
                            </span>
                            <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                              {st.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Simple Next-Step Checklist Hint */}
              <div className="flex flex-wrap gap-2 text-xs">
                {selectedWork.requireBeforeImages && (
                  <Badge
                    variant={selectedWork.evidence.some((e) => e.stage === "before") ? "success" : "warning"}
                    size="sm"
                  >
                    {selectedWork.evidence.some((e) => e.stage === "before")
                      ? "✓ Before Photo Added"
                      : "Need 1 Before Photo"}
                  </Badge>
                )}
                {selectedWork.requireAfterImages && (
                  <Badge
                    variant={selectedWork.evidence.some((e) => e.stage === "after") ? "success" : "warning"}
                    size="sm"
                  >
                    {selectedWork.evidence.some((e) => e.stage === "after")
                      ? "✓ After Photo Added"
                      : "Need 1 After Photo"}
                  </Badge>
                )}
                {selectedWork.requireSignature && (
                  <Badge
                    variant={selectedWork.signatures.length > 0 ? "success" : "warning"}
                    size="sm"
                  >
                    {selectedWork.signatures.length > 0
                      ? "✓ Signed"
                      : "Need Finger Sign"}
                  </Badge>
                )}
              </div>

              {/* Tab Strip */}
              <div className="flex flex-wrap gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2">
                <Button size="sm" variant={detailTab === "overview" ? "primary" : "ghost"} onClick={() => setDetailTab("overview")} leftIcon={<QrCode className="w-3.5 h-3.5" />}>Job & QR</Button>
                <Button size="sm" variant={detailTab === "evidence" ? "primary" : "ghost"} onClick={() => setDetailTab("evidence")} leftIcon={<Paperclip className="w-3.5 h-3.5" />}>Files ({selectedWork.evidence.length})</Button>
                <Button size="sm" variant={detailTab === "signatures" ? "primary" : "ghost"} onClick={() => setDetailTab("signatures")} leftIcon={<PenTool className="w-3.5 h-3.5" />}>Sign ({selectedWork.signatures.length})</Button>
                <Button size="sm" variant={detailTab === "comments" ? "primary" : "ghost"} onClick={() => setDetailTab("comments")} leftIcon={<MessageSquare className="w-3.5 h-3.5" />}>Notes ({selectedWork.comments.length})</Button>
                <Button size="sm" variant={detailTab === "history" ? "primary" : "ghost"} onClick={() => setDetailTab("history")} leftIcon={<History className="w-3.5 h-3.5" />}>History</Button>
              </div>

              {detailTab === "overview" && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2 space-y-3">
                    <div className="flex flex-wrap gap-2">
                      <Badge variant={PRIORITY_BADGE[selectedWork.priority]} size="sm">{selectedWork.priority.toUpperCase()}</Badge>
                      <Badge variant="info" size="sm">Status: {workflow.statuses.find((s) => s.key === selectedWork.status)?.label || selectedWork.status}</Badge>
                      {selectedWork.startedAt && <Badge variant="success" size="sm">Started: {new Date(selectedWork.startedAt).toLocaleTimeString()}</Badge>}
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{selectedWork.description}</p>

                    <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3">
                      <p><strong>Deadline:</strong> {new Date(selectedWork.deadline).toLocaleString()}</p>
                      <p><strong>Est. Hours:</strong> {selectedWork.estimatedHours} hrs</p>
                      <p><strong>Before Image Req.:</strong> {selectedWork.requireBeforeImages ? "Yes" : "No"}</p>
                      <p><strong>After Image Req.:</strong> {selectedWork.requireAfterImages ? "Yes" : "No"}</p>
                    </div>

                    {/* Workflow Action Controls */}
                    {availableTransitions.length > 0 && (
                      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2.5">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Workflow Actions for {currentRole?.name}</p>
                        <input
                          value={remarks}
                          onChange={(e) => setRemarks(e.target.value)}
                          placeholder="Optional remarks / approval or rework reason..."
                          className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                        />
                        <div className="flex flex-wrap gap-2">
                          {availableTransitions.map((t) => {
                            const isReject = t.toStatus === "rework";
                            return (
                              <Button
                                key={`${t.fromStatus}-${t.toStatus}`}
                                size="sm"
                                variant={isReject ? "danger" : "primary"}
                                leftIcon={isReject ? <RotateCcw className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                                onClick={() => {
                                  const res = transitionWorkStatus(selectedWork.id, t.toStatus, remarks);
                                  if (res.ok) {
                                    toast.success(`${selectedWork.code}: ${t.label}`);
                                    setRemarks("");
                                  } else {
                                    toast.error(res.error || "Transition blocked by workflow rule.");
                                  }
                                }}
                              >
                                {t.label}
                              </Button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-center">
                    <QrCodeVisual value={selectedWork.qrCode} label={selectedWork.code} size={160} />
                  </div>
                </div>
              )}

              {detailTab === "evidence" && (
                <EvidenceUploader
                  workOrderId={selectedWork.id}
                  evidence={selectedWork.evidence}
                  canUpload={canExecute}
                  canVerify={canVerify || hasPermission("work.approve")}
                  defaultStage="document"
                  onUpload={(item) => addEvidence(selectedWork.id, item)}
                  onRemove={(evId) => removeEvidence(selectedWork.id, evId)}
                  onToggleVerify={(evId) => toggleVerifyEvidence(selectedWork.id, evId)}
                />
              )}

              {detailTab === "signatures" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <SignaturePad
                    roleLabel="Employee"
                    signerName={currentUser.name}
                    existingDataUrl={selectedWork.signatures.find((s) => s.roleLabel === "Employee")?.dataUrl}
                    onSave={(url) => {
                      addSignature(selectedWork.id, "Employee", url);
                      toast.success("Employee signature captured.");
                    }}
                  />
                  {(canVerify || hasPermission("work.approve")) && (
                    <SignaturePad
                      roleLabel={currentRole?.name || "Approver"}
                      signerName={currentUser.name}
                      existingDataUrl={selectedWork.signatures.find((s) => s.roleLabel === currentRole?.name)?.dataUrl}
                      onSave={(url) => {
                        addSignature(selectedWork.id, currentRole?.name || "Approver", url);
                        toast.success(`${currentRole?.name} signature captured.`);
                      }}
                    />
                  )}
                </div>
              )}

              {detailTab === "comments" && (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Write a work comment or update..."
                      className="flex-1 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                    />
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => {
                        if (!commentText.trim()) return;
                        addComment(selectedWork.id, commentText);
                        setCommentText("");
                      }}
                    >
                      Post
                    </Button>
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {selectedWork.comments.length === 0 ? (
                      <p className="text-xs text-slate-500 py-4 text-center">No comments yet.</p>
                    ) : (
                      selectedWork.comments.map((c) => (
                        <div key={c.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs">
                          <div className="flex justify-between">
                            <span className="font-semibold">{c.authorName}</span>
                            <span className="text-[10px] text-slate-400">{new Date(c.createdAt).toLocaleString()}</span>
                          </div>
                          <p className="text-slate-700 dark:text-slate-300 mt-1">{c.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {detailTab === "history" && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Approval History</h4>
                    {selectedWork.approvals.length === 0 ? (
                      <p className="text-xs text-slate-500">No approval decisions recorded yet.</p>
                    ) : (
                      selectedWork.approvals.map((a) => (
                        <div key={a.id} className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs flex justify-between gap-2">
                          <div>
                            <p className="font-semibold">{a.approverName} ({a.approverRole}) — Level {a.level}</p>
                            <p className="text-slate-500">{a.remarks}</p>
                          </div>
                          <Badge variant={a.decision === "approved" || a.decision === "verified" ? "success" : "danger"} size="sm">
                            {a.decision.replace("_", " ")}
                          </Badge>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Audit Timeline</h4>
                    {selectedWork.history.map((h) => (
                      <div key={h.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs">
                        <div className="flex justify-between gap-2">
                          <span className="font-semibold">{h.action}</span>
                          <span className="text-[10px] text-slate-400">{new Date(h.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="text-slate-500">{h.actorName} ({h.actorRole}){h.note ? ` • ${h.note}` : ""}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </ModalBody>
      </Modal>
    </div>
  );
}
