// ----------------------------------------------------
// Dynamic RBAC & Role Types
// ----------------------------------------------------

export type SystemRoleKey =
  | "super_admin"
  | "admin"
  | "manager"
  | "team_leader"
  | "employee";

export interface PermissionDefinition {
  key: string;
  module: string;
  label: string;
  description: string;
}

export interface RoleRecord {
  id: string;
  key: SystemRoleKey | string;
  name: string;
  description: string;
  isSystem: boolean;
  permissions: string[];
  dashboardWidgets: string[];
  createdAt: string;
}

export interface UserActivityEntry {
  id: string;
  timestamp: string;
  action: string;
  details: string;
}

export interface UserRecord {
  id: string;
  employeeCode: string;
  name: string;
  email: string;
  phone: string;
  roleId: string;
  departmentId: string;
  teamId?: string;
  plantId: string;
  status: "active" | "inactive";
  designation: string;
  joinedAt: string;
  avatarInitials: string;
  activityHistory: UserActivityEntry[];
}

// ----------------------------------------------------
// Organization Hierarchy Types
// ----------------------------------------------------

export interface CompanyRecord {
  id: string;
  name: string;
  code: string;
  industry: string;
  headquarters: string;
  // Set only for subsidiaries; points to the main group company.
  parentCompanyId?: string;
}

export interface PlantRecord {
  id: string;
  companyId: string;
  name: string;
  code: string;
  location: string;
  managerName: string;
  status: "operational" | "maintenance";
}

export interface DepartmentRecord {
  id: string;
  plantId: string;
  name: string;
  code: string;
  headName: string;
}

export interface SectionRecord {
  id: string;
  departmentId: string;
  name: string;
  code: string;
  lineSupervisor: string;
}

export interface TeamRecord {
  id: string;
  departmentId: string;
  sectionId?: string;
  name: string;
  code: string;
  leaderId: string;
  memberIds: string[];
}

export interface MachineRecord {
  id: string;
  plantId: string;
  sectionId: string;
  name: string;
  assetCode: string;
  qrCode: string;
  status: "running" | "idle" | "maintenance";
}

// ----------------------------------------------------
// Workflow & Approval Types
// ----------------------------------------------------

export interface WorkflowStatusConfig {
  id: string;
  key: string;
  label: string;
  color: "default" | "info" | "warning" | "success" | "danger" | "purple";
  order: number;
  isFinal?: boolean;
}

export interface WorkflowTransitionRule {
  fromStatus: string;
  toStatus: string;
  allowedRoleIds: string[];
  requireQrScan?: boolean;
  requireBeforeImages?: boolean;
  requireAfterImages?: boolean;
  requireSignature?: boolean;
  label: string;
}

export interface ApprovalLevelConfig {
  level: number;
  name: string;
  roleId: string;
  required: boolean;
}

export interface WorkflowConfig {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  statuses: WorkflowStatusConfig[];
  transitions: WorkflowTransitionRule[];
  approvalLevels: ApprovalLevelConfig[];
  escalationHours: number;
  allowRework: boolean;
}

// ----------------------------------------------------
// Work Order, Evidence, Signature & QR Types
// ----------------------------------------------------

export type WorkPriority = "low" | "medium" | "high" | "critical";
export type WorkCategory =
  | "preventive_maintenance"
  | "corrective_repair"
  | "safety_inspection"
  | "quality_audit"
  | "calibration"
  | "installation";

export type EvidenceStage = "before" | "during" | "after" | "document";

export interface WorkEvidenceItem {
  id: string;
  stage: EvidenceStage;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
  uploadedBy: string;
  uploadedAt: string;
  verified: boolean;
}

export interface WorkSignatureRecord {
  id: string;
  roleLabel: string;
  signedByName: string;
  signedByUserId: string;
  signedAt: string;
  dataUrl: string;
}

export interface WorkComment {
  id: string;
  authorId: string;
  authorName: string;
  message: string;
  createdAt: string;
}

export interface WorkHistoryEvent {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: string;
  action: string;
  fromStatus?: string;
  toStatus?: string;
  note?: string;
}

export interface ApprovalRecord {
  id: string;
  level: number;
  approverRole: string;
  approverId: string;
  approverName: string;
  decision: "verified" | "approved" | "rejected" | "rework_requested";
  remarks: string;
  decidedAt: string;
}

export interface WorkOrder {
  id: string;
  code: string;
  title: string;
  description: string;
  category: WorkCategory;
  priority: WorkPriority;
  status: string;
  workflowId: string;
  plantId: string;
  departmentId: string;
  sectionId?: string;
  machineId?: string;
  assigneeType: "employee" | "team";
  assignedEmployeeId?: string;
  assignedTeamId?: string;
  createdById: string;
  deadline: string;
  estimatedHours: number;
  qrCode: string;
  dependsOnIds: string[];
  startedAt?: string;
  submittedAt?: string;
  completedAt?: string;
  requireBeforeImages: boolean;
  requireAfterImages: boolean;
  requireSignature: boolean;
  evidence: WorkEvidenceItem[];
  signatures: WorkSignatureRecord[];
  comments: WorkComment[];
  history: WorkHistoryEvent[];
  approvals: ApprovalRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface QrScanLog {
  id: string;
  workOrderId?: string;
  workOrderCode?: string;
  machineId?: string;
  machineName?: string;
  qrValue: string;
  scanType: "start" | "end" | "check_in" | "machine_inspect";
  scannedByUserId: string;
  scannedByName: string;
  authorized: boolean;
  duplicate: boolean;
  message: string;
  scannedAt: string;
}

// ----------------------------------------------------
// Notifications, Audit Logs & System Settings
// ----------------------------------------------------

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: "assignment" | "status" | "approval" | "deadline" | "system";
  workOrderId?: string;
  read: boolean;
  createdAt: string;
  targetRoleIds?: string[];
  targetUserId?: string;
}

export interface AuditLogRecord {
  id: string;
  timestamp: string;
  category: "user" | "work" | "workflow" | "qr" | "config" | "approval";
  actorId: string;
  actorName: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
}

export interface SystemSettings {
  qrTrackingEnabled: boolean;
  preventDuplicateQrScans: boolean;
  requireBeforeImagesDefault: boolean;
  requireAfterImagesDefault: boolean;
  requireEmployeeSignature: boolean;
  requireTeamLeaderSignature: boolean;
  requireManagerSignature: boolean;
  deadlineReminderHours: number;
  emailNotifications: boolean;
  pushNotifications: boolean;
  escalationAlerts: boolean;
  autoAssignQrOnCreate: boolean;
  dashboardVisibility: Record<string, string[]>;
}
