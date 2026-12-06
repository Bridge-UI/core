// ** External Imports
import { isEmpty, isNil } from "es-toolkit/compat";
import { encode } from "uqr";

/** Modules per side of the smallest QR code (version 1). */
const QR_CODE_MIN_COUNT = 21;

/**
 * Modules taken by a finder pattern and its separator on each edge (7 + 1).
 * The center icon never reaches them.
 */
const QR_CODE_FINDER_MODULES = 8;

/** Default size of the code in px, without the quiet zone. */
export const DEFAULT_QR_CODE_SIZE = 160;

/** Modules of light margin kept around the code so cameras find its edges. */
export const QR_CODE_QUIET_ZONE_MODULES = 4;

/**
 * Error correction level. `L` recovers ~7% of the code, `M` ~15%, `Q` ~25%
 * and `H` ~30% (use `H` when an icon covers the center).
 */
export type QrCodeErrorLevel = "H" | "L" | "M" | "Q";

/**
 * Display state. `loading` shows a placeholder; `expired` dims the code and
 * shows an overlay.
 */
export type QrCodeStatus = "active" | "expired" | "loading";

/**
 * Square grid of modules. `modules[y][x]` is `true` for a dark module.
 */
export type QrCodeMatrix = {
  count: number;
  modules: boolean[][];
};

/**
 * Module range `[start, end)` cleared on both axes so the center icon sits on
 * the background.
 */
export type QrCodeExcavation = {
  end: number;
  start: number;
};

/**
 * Pixel geometry of the code: module size, quiet zone and the icon box.
 */
export type QrCodeLayout = {
  excavation: null | QrCodeExcavation;
  frameSize: number;
  iconSize: number;
  moduleSize: number;
  quietZone: number;
  size: number;
};

/**
 * Encodes `value` into a module matrix, without a border (the quiet zone is
 * padding in the component). Returns `null` for an empty value or one that
 * does not fit in a QR code at `errorLevel`.
 */
export function encodeQrCode(
  value: null | string | undefined,
  errorLevel: QrCodeErrorLevel = "M",
): null | QrCodeMatrix {
  if (isNil(value) || isEmpty(value)) {
    return null;
  }

  try {
    const result = encode(value, { border: 0, ecc: errorLevel });

    return { count: result.size, modules: result.data };
  } catch {
    return null;
  }
}

/**
 * Resolves the display state: a missing or empty `value` is always `loading`.
 */
export function resolveQrCodeStatus(
  value: null | string | undefined,
  status: QrCodeStatus = "active",
): QrCodeStatus {
  if (isNil(value) || isEmpty(value)) {
    return "loading";
  }

  return status;
}

/**
 * Normalizes `size` to a positive finite number of px.
 */
export function normalizeQrCodeSize(size?: number): number {
  if (isNil(size) || !Number.isFinite(size) || size <= 0) {
    return DEFAULT_QR_CODE_SIZE;
  }

  return size;
}

/**
 * Returns the centered module range covered by an icon of `iconSize` px, or
 * `null` without an icon. The range keeps the parity of `count` so it stays
 * centered, and never reaches the finder patterns.
 */
export function getQrCodeExcavation(
  count: number,
  size: number,
  iconSize: number,
): null | QrCodeExcavation {
  if (count <= 0 || iconSize <= 0) {
    return null;
  }

  let span = Math.ceil((iconSize / size) * count);

  if ((count - span) % 2 !== 0) {
    span += 1;
  }

  span = Math.min(span, count - QR_CODE_FINDER_MODULES * 2);

  if (span <= 0) {
    return null;
  }

  const start = (count - span) / 2;

  return { start, end: start + span };
}

/**
 * Computes the pixel geometry: module size from `size`, the quiet zone, the
 * total frame size and the icon box. `iconSize` defaults to a fifth of
 * `size`; pass `0` for no icon.
 *
 * The quiet zone is {@link QR_CODE_QUIET_ZONE_MODULES} modules of the smallest
 * code, so it is at least that many modules for any value and the frame keeps
 * its size across values and while loading.
 */
export function getQrCodeLayout({
  size,
  count,
  iconSize,
}: {
  count: number;
  iconSize?: number;
  size?: number;
}): QrCodeLayout {
  const resolvedSize = normalizeQrCodeSize(size);
  const moduleSize = count > 0 ? resolvedSize / count : 0;
  const quietZone =
    (resolvedSize / QR_CODE_MIN_COUNT) * QR_CODE_QUIET_ZONE_MODULES;
  const resolvedIconSize = Math.max(0, iconSize ?? resolvedSize / 5);

  return {
    quietZone,
    moduleSize,
    size: resolvedSize,
    iconSize: resolvedIconSize,
    frameSize: resolvedSize + quietZone * 2,
    excavation: getQrCodeExcavation(count, resolvedSize, resolvedIconSize),
  };
}

/**
 * True when the module at `x`, `y` is inside `excavation` and must stay
 * light under the center icon.
 */
function isExcavated(
  x: number,
  y: number,
  excavation: null | QrCodeExcavation,
): boolean {
  if (isNil(excavation)) {
    return false;
  }

  return (
    x >= excavation.start &&
    x < excavation.end &&
    y >= excavation.start &&
    y < excavation.end
  );
}

/**
 * Builds one svg `path` for the dark modules, in module units (pair it with a
 * `viewBox` of `0 0 count count`). Consecutive modules in a row are merged
 * into one rectangle. Modules inside `excavation` are left out.
 */
export function buildQrCodePath(
  matrix: QrCodeMatrix,
  excavation: null | QrCodeExcavation = null,
): string {
  const parts: string[] = [];

  matrix.modules.forEach((row, y) => {
    let x = 0;

    while (x < row.length) {
      if (!row[x] || isExcavated(x, y, excavation)) {
        x += 1;
        continue;
      }

      const start = x;

      while (x < row.length && row[x] && !isExcavated(x, y, excavation)) {
        x += 1;
      }

      parts.push(`M${start} ${y}h${x - start}v1h-${x - start}z`);
    }
  });

  return parts.join("");
}
