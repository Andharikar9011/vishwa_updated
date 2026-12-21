import { useState, type ChangeEvent, type DragEvent } from "react";
import { Upload, Trash2, CheckCircle2, FileText, Eye, Download } from "lucide-react";
import { Badge, Button, Modal, ModalBody, ModalHeader, toast } from "@/shared/ui";
import { SESSION_KEYS, setSessionData, removeSessionData } from "@/shared/lib/Storage/sessionstorage";
import type { EvidenceStage, WorkEvidenceItem } from "../types";

// ----------------------------------------------------
// Constants & Types
// ----------------------------------------------------

export const MAX_TASK_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const STAGE_LABELS: Record<EvidenceStage, string> = {
  before: "Before Work",
  during: "During Work",
  after: "After Work",
  document: "Related File",
};

export interface EvidenceUploaderProps {
  workOrderId: string;
  evidence: WorkEvidenceItem[];
  canUpload: boolean;
  canVerify: boolean;
  defaultStage?: EvidenceStage;
  onUpload: (item: Omit<WorkEvidenceItem, "id" | "uploadedBy" | "uploadedAt" | "verified">) => void;
  onRemove: (evidenceId: string) => void;
  onToggleVerify: (evidenceId: string) => void;
}

// ----------------------------------------------------
// Helper Functions
// ----------------------------------------------------

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${(bytes / 1024).toFixed(1)} KB`;
}

// ----------------------------------------------------
// Component
// ----------------------------------------------------

export function EvidenceUploader({
  workOrderId,
  evidence,
  canUpload,
  canVerify,
  defaultStage = "document",
  onUpload,
  onRemove,
  onToggleVerify,
}: EvidenceUploaderProps) {
  const [selectedStage, setSelectedStage] = useState<EvidenceStage>(defaultStage);
  const [previewItem, setPreviewItem] = useState<WorkEvidenceItem | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFiles = (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    files.forEach((file) => {
      if (file.size > MAX_TASK_FILE_SIZE_BYTES) {
        toast.error(`"${file.name}" exceeds the 5 MB limit.`);
        return;
      }

      // Track only temporary upload metadata in sessionStorage (not binary data).
      setSessionData(SESSION_KEYS.UPLOAD_METADATA, {
        workOrderId,
        stage: selectedStage,
        fileName: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
        startedAt: new Date().toISOString(),
      });

      const reader = new FileReader();
      reader.onload = () => {
        onUpload({
          stage: selectedStage,
          fileName: file.name,
          mimeType: file.type || "application/octet-stream",
          sizeBytes: file.size,
          dataUrl: String(reader.result || ""),
        });
        // Clean temporary upload metadata immediately after commit.
        removeSessionData(SESSION_KEYS.UPLOAD_METADATA);
        toast.success(`Uploaded ${STAGE_LABELS[selectedStage]}: ${file.name}`);
      };
      reader.onerror = () => {
        removeSessionData(SESSION_KEYS.UPLOAD_METADATA);
        toast.error(`Failed to read "${file.name}".`);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      processFiles(event.target.files);
    }
    event.target.value = "";
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (canUpload) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (!canUpload) return;
    if (event.dataTransfer.files?.length) {
      processFiles(event.dataTransfer.files);
    }
  };

  return (
    <div className="space-y-3">
      {canUpload && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl border border-dashed transition-colors ${
            isDragging
              ? "border-blue-500 bg-blue-50 dark:bg-blue-950/40"
              : "border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50"
          }`}
        >
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="File category"
              value={selectedStage}
              onChange={(e) => setSelectedStage(e.target.value as EvidenceStage)}
              className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              <option value="document">Related File / Document</option>
              <option value="before">Before-Work Image</option>
              <option value="during">During-Work Image</option>
              <option value="after">After-Work Image</option>
            </select>

            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5" />
              Upload Files
              <input
                type="file"
                multiple
                accept={selectedStage === "document" ? "*/*" : "image/*"}
                className="sr-only"
                onChange={handleFileChange}
              />
            </label>
          </div>

          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Drag & drop or choose multiple files (Max 5 MB each)
          </span>
        </div>
      )}

      {evidence.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400 py-5 text-center border border-slate-200 dark:border-slate-800 rounded-xl">
          No files uploaded for this task yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {evidence.map((item) => {
            const isImage = item.mimeType.startsWith("image/");
            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col"
              >
                <div className="h-28 bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden relative">
                  {isImage ? (
                    <img src={item.dataUrl} alt={item.fileName} className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-slate-400">
                      <FileText className="w-8 h-8" />
                      <span className="text-[10px] font-semibold uppercase tracking-wide">
                        {item.fileName.split(".").pop() || "FILE"}
                      </span>
                    </div>
                  )}
                  <div className="absolute top-2 left-2">
                    <Badge
                      variant={item.stage === "after" ? "success" : item.stage === "before" ? "warning" : "info"}
                      size="sm"
                    >
                      {STAGE_LABELS[item.stage]}
                    </Badge>
                  </div>
                </div>

                <div className="p-2.5 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate" title={item.fileName}>
                      {item.fileName}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {item.uploadedBy} • {formatFileSize(item.sizeBytes)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setPreviewItem(item)}
                        leftIcon={<Eye className="w-3.5 h-3.5" />}
                      >
                        View
                      </Button>
                      <a
                        href={item.dataUrl}
                        download={item.fileName}
                        aria-label={`Download ${item.fileName}`}
                        className="inline-flex items-center justify-center h-7 px-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                      {canVerify && (
                        <Button
                          type="button"
                          size="sm"
                          variant={item.verified ? "secondary" : "outline"}
                          onClick={() => onToggleVerify(item.id)}
                          leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                        >
                          {item.verified ? "Verified" : "Verify"}
                        </Button>
                      )}
                    </div>
                    {canUpload && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => onRemove(item.id)}
                        aria-label={`Delete ${item.fileName}`}
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={Boolean(previewItem)} onClose={() => setPreviewItem(null)} size="lg">
        <ModalHeader
          title={previewItem?.fileName || "Preview"}
          description={previewItem ? `${STAGE_LABELS[previewItem.stage]} • Uploaded by ${previewItem.uploadedBy}` : undefined}
        />
        <ModalBody>
          {previewItem?.mimeType.startsWith("image/") ? (
            <img src={previewItem.dataUrl} alt={previewItem.fileName} className="w-full max-h-[65vh] object-contain rounded-lg" />
          ) : (
            <div className="py-10 text-center space-y-3">
              <FileText className="w-12 h-12 mx-auto text-slate-400" />
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Preview unavailable for this file type in browser.
              </p>
              {previewItem && (
                <a
                  href={previewItem.dataUrl}
                  download={previewItem.fileName}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download File
                </a>
              )}
            </div>
          )}
        </ModalBody>
      </Modal>
    </div>
  );
}
