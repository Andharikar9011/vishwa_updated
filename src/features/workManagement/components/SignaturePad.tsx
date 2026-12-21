import { useRef, useState, useEffect, type MouseEvent, type TouchEvent } from "react";
import { Eraser, CheckCircle2 } from "lucide-react";
import { Button } from "@/shared/ui";

// ----------------------------------------------------
// Types
// ----------------------------------------------------

export interface SignaturePadProps {
  roleLabel: string;
  signerName: string;
  onSave: (dataUrl: string) => void;
  existingDataUrl?: string;
}

// ----------------------------------------------------
// Component (Never stores signatures in sessionStorage)
// ----------------------------------------------------

export function SignaturePad({ roleLabel, signerName, onSave, existingDataUrl }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasStroke, setHasStroke] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, []);

  const getPoint = (event: MouseEvent<HTMLCanvasElement> | TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    if ("touches" in event && event.touches[0]) {
      return {
        x: (event.touches[0].clientX - rect.left) * scaleX,
        y: (event.touches[0].clientY - rect.top) * scaleY,
      };
    }

    const mouseEvent = event as MouseEvent<HTMLCanvasElement>;
    return {
      x: (mouseEvent.clientX - rect.left) * scaleX,
      y: (mouseEvent.clientY - rect.top) * scaleY,
    };
  };

  const startStroke = (event: MouseEvent<HTMLCanvasElement> | TouchEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const pt = getPoint(event);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    setIsDrawing(true);
    setHasStroke(true);
  };

  const moveStroke = (event: MouseEvent<HTMLCanvasElement> | TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const pt = getPoint(event);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const endStroke = () => {
    setIsDrawing(false);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasStroke) return;
    const dataUrl = canvas.toDataURL("image/png");
    onSave(dataUrl);
    handleClear();
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{roleLabel} Signature</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Signer: {signerName}</p>
        </div>
        {existingDataUrl && (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" /> Signed
          </span>
        )}
      </div>

      {existingDataUrl ? (
        <div className="rounded-lg border border-dashed border-emerald-300 dark:border-emerald-700 bg-slate-50 p-2 flex items-center justify-center">
          <img src={existingDataUrl} alt={`${roleLabel} signature`} className="max-h-20 object-contain" />
        </div>
      ) : (
        <>
          <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-600 bg-white overflow-hidden touch-none">
            <canvas
              ref={canvasRef}
              width={480}
              height={140}
              className="w-full h-32 cursor-crosshair block"
              onMouseDown={startStroke}
              onMouseMove={moveStroke}
              onMouseUp={endStroke}
              onMouseLeave={endStroke}
              onTouchStart={startStroke}
              onTouchMove={moveStroke}
              onTouchEnd={endStroke}
            />
          </div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Draw with mouse or touch. Stored permanently in work record.
            </p>
            <div className="flex items-center gap-1.5">
              <Button type="button" size="sm" variant="ghost" onClick={handleClear} leftIcon={<Eraser className="w-3.5 h-3.5" />}>
                Clear
              </Button>
              <Button type="button" size="sm" variant="primary" disabled={!hasStroke} onClick={handleSave}>
                Save Signature
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
