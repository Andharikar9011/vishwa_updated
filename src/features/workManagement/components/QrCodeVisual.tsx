import { useMemo } from "react";
import { Copy, Printer } from "lucide-react";
import { Button, toast } from "@/shared/ui";

// ----------------------------------------------------
// Types
// ----------------------------------------------------

export interface QrCodeVisualProps {
  value: string;
  label?: string;
  size?: number;
  showActions?: boolean;
}

// ----------------------------------------------------
// Deterministic Matrix Generator (Zero External Deps)
// ----------------------------------------------------

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function buildMatrix(value: string, modules = 21): boolean[][] {
  const matrix: boolean[][] = Array.from({ length: modules }, () =>
    Array.from({ length: modules }, () => false)
  );

  // Draw standard three 7x7 finder patterns.
  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        matrix[r0 + r][c0 + c] = isBorder || isCenter;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, modules - 7);
  drawFinder(modules - 7, 0);

  // Timing patterns
  for (let i = 8; i < modules - 8; i++) {
    matrix[6][i] = i % 2 === 0;
    matrix[i][6] = i % 2 === 0;
  }

  // Fill data area deterministically from the encoded payload hash.
  let seed = hashString(value);
  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= modules - 8;
      const inBottomLeft = r >= modules - 8 && c < 8;
      const onTiming = r === 6 || c === 6;
      if (inTopLeft || inTopRight || inBottomLeft || onTiming) continue;

      seed = (Math.imul(seed, 1664525) + 1013904223 + r * 31 + c * 17) >>> 0;
      matrix[r][c] = (seed & 1) === 1;
    }
  }

  return matrix;
}

// ----------------------------------------------------
// Component
// ----------------------------------------------------

export function QrCodeVisual({ value, label, size = 148, showActions = true }: QrCodeVisualProps) {
  const modules = 21;
  const matrix = useMemo(() => buildMatrix(value, modules), [value]);
  const cellSize = size / modules;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success("QR code value copied to clipboard");
    } catch {
      toast.error("Unable to copy QR value");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="inline-flex flex-col items-center gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`QR Code for ${value}`}
        className="rounded-md bg-white p-1"
      >
        <rect x={0} y={0} width={size} height={size} fill="#ffffff" />
        {matrix.map((row, r) =>
          row.map((filled, c) =>
            filled ? (
              <rect
                key={`${r}-${c}`}
                x={c * cellSize}
                y={r * cellSize}
                width={cellSize + 0.1}
                height={cellSize + 0.1}
                fill="#0f172a"
              />
            ) : null
          )
        )}
      </svg>

      <div className="text-center">
        {label && <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{label}</p>}
        <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 break-all">{value}</p>
      </div>

      {showActions && (
        <div className="flex items-center gap-1.5 pt-1">
          <Button type="button" size="sm" variant="outline" onClick={handleCopy} leftIcon={<Copy className="w-3.5 h-3.5" />}>
            Copy
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={handlePrint} leftIcon={<Printer className="w-3.5 h-3.5" />}>
            Print
          </Button>
        </div>
      )}
    </div>
  );
}
