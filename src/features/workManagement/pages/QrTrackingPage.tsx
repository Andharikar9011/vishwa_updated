import { useMemo, useRef, useState } from "react";
import { Camera, QrCode, CheckCircle2, XCircle, StopCircle } from "lucide-react";
import { Badge, Button, DataTable, toast, type ColumnDef } from "@/shared/ui";
import { useWorkStore } from "../useWorkStore";
import type { QrScanLog } from "../types";

// ----------------------------------------------------
// Component
// ----------------------------------------------------

export default function QrTrackingPage() {
  const { workOrders, machines, qrLogs, recordQrScan } = useWorkStore();
  const [qrInput, setQrInput] = useState("");
  const [scanType, setScanType] = useState<QrScanLog["scanType"]>("start");
  const [lastResult, setLastResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [cameraActive, setCameraActive] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const processScan = (value: string) => {
    if (!value.trim()) {
      toast.error("Enter or scan a valid QR code value.");
      return;
    }
    const result = recordQrScan(value, scanType);
    setLastResult({ ok: result.ok, message: result.message });
    if (result.ok) {
      toast.success(result.message);
    } else {
      toast.error(result.message);
    }
    setQrInput("");
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  };

  const startCameraScanner = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      toast.error("Camera API unavailable in this browser. Use manual QR input below.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);

      // Use native BarcodeDetector if supported on the device browser.
      const DetectorCtor = (window as unknown as { BarcodeDetector?: new (opts: { formats: string[] }) => { detect: (el: HTMLVideoElement) => Promise<{ rawValue: string }[]> } }).BarcodeDetector;
      if (!DetectorCtor) {
        toast.info("Live preview active. Browser does not support auto QR decoding—enter code manually.");
        return;
      }
      const detector = new DetectorCtor({ formats: ["qr_code"] });
      const scanLoop = async () => {
        if (!streamRef.current || !videoRef.current) return;
        try {
          const codes = await detector.detect(videoRef.current);
          if (codes[0]?.rawValue) {
            stopCamera();
            processScan(codes[0].rawValue);
            return;
          }
        } catch {
          // Ignore single-frame detection errors.
        }
        requestAnimationFrame(scanLoop);
      };
      requestAnimationFrame(scanLoop);
    } catch {
      toast.error("Camera permission denied. Use manual QR input below.");
    }
  };

  const columns: ColumnDef<QrScanLog>[] = useMemo(
    () => [
      {
        id: "scannedAt",
        key: "scannedAt",
        label: "Timestamp",
        sortable: true,
        width: 170,
        render: (row) => (
          <span className="text-xs text-slate-600 dark:text-slate-300">
            {new Date(row.scannedAt).toLocaleString()}
          </span>
        ),
      },
      {
        id: "qrValue",
        key: "qrValue",
        label: "QR Code",
        width: 220,
        render: (row) => (
          <span className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400">
            {row.qrValue}
          </span>
        ),
      },
      {
        id: "scanType",
        key: "scanType",
        label: "Type",
        width: 110,
        render: (row) => <Badge variant="info" size="sm">{row.scanType.toUpperCase()}</Badge>,
      },
      {
        id: "scannedByName",
        key: "scannedByName",
        label: "Employee",
        width: 150,
      },
      {
        id: "status",
        label: "Validation",
        width: 140,
        render: (row) => (
          <Badge variant={row.authorized && !row.duplicate ? "success" : "danger"} size="sm">
            {!row.authorized ? "Unauthorized" : row.duplicate ? "Duplicate" : "Valid"}
          </Badge>
        ),
      },
      {
        id: "message",
        key: "message",
        label: "Result",
        width: 260,
      },
    ],
    []
  );

  return (
    <div className="space-y-4 p-2 md:p-4">
      {/* Simple 3-Step QR Guide */}
      <div className="rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50/70 dark:bg-blue-950/30 p-3.5 space-y-2">
        <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
          How to Scan QR Sticker — 3 Easy Steps
        </p>
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
          <span className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">1. Choose Start or Finish</span>
          <span className="text-slate-400">→</span>
          <span className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">2. Open Camera or Tap Job</span>
          <span className="text-slate-400">→</span>
          <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white">3. Green = OK ✓  /  Red = Stop</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Scanner Panel */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 md:p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <QrCode className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Scan Job Sticker (QR)</h2>
                <p className="text-xs text-slate-500">1. Pick Start or Finish  •  2. Open Camera or tap a job on the right.</p>
              </div>
            </div>
            {cameraActive ? (
              <Button size="sm" variant="danger" onClick={stopCamera} leftIcon={<StopCircle className="w-4 h-4" />}>
                Stop Camera
              </Button>
            ) : (
              <Button size="sm" variant="primary" onClick={startCameraScanner} leftIcon={<Camera className="w-4 h-4" />}>
                Open Camera
              </Button>
            )}
          </div>

          {cameraActive && (
            <div className="rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 bg-black">
              <video ref={videoRef} className="w-full max-h-60 object-cover" muted playsInline />
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Scan type"
              value={scanType}
              onChange={(e) => setScanType(e.target.value as QrScanLog["scanType"])}
              className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium"
            >
              <option value="start">Start Job</option>
              <option value="end">Finish Job</option>
              <option value="check_in">Entry Check</option>
              <option value="machine_inspect">Check Machine</option>
            </select>
            <input
              value={qrInput}
              onChange={(e) => setQrInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && processScan(qrInput)}
              placeholder="Enter QR payload e.g. IWMS:WO:WO-2026-101"
              className="flex-1 min-w-[200px] h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
            />
            <Button size="sm" variant="primary" onClick={() => processScan(qrInput)}>
              Validate Scan
            </Button>
          </div>

          {lastResult && (
            <div
              className={`flex items-center gap-2 p-3 rounded-xl text-xs font-medium border ${
                lastResult.ok
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300"
                  : "bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300"
              }`}
            >
              {lastResult.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
              {lastResult.message}
            </div>
          )}
        </div>

        {/* Quick Test QR Targets */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 md:p-5 space-y-3 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Quick Scan Targets</h3>
          <p className="text-xs text-slate-500">Tap any registered work order or machine QR code to simulate a scan.</p>
          <div className="space-y-2 max-h-56 overflow-y-auto">
            {workOrders.map((wo) => (
              <div key={wo.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{wo.code} — {wo.title}</p>
                  <p className="text-[11px] font-mono text-slate-500">{wo.qrCode}</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => processScan(wo.qrCode)}>
                  Scan
                </Button>
              </div>
            ))}
            {machines.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{m.name}</p>
                  <p className="text-[11px] font-mono text-slate-500">{m.qrCode}</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => processScan(m.qrCode)}>
                  Scan
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scan History Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-2 shadow-sm">
        <div className="px-3 pt-2 pb-1">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">QR Scan History</h3>
        </div>
        <DataTable<QrScanLog>
          data={qrLogs}
          columns={columns}
          enableSearch
          getRowId={(r) => r.id}
          height="380px"
        />
      </div>
    </div>
  );
}
