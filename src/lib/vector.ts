/** Canonical vector shape: { x, y, z?, w? } */
export interface Vec2 {
  x: number;
  y: number;
}

export interface Vec3 extends Vec2 {
  z: number;
}

export interface Vec4 extends Vec3 {
  w: number;
}

export type Vec = Vec2 | Vec3 | Vec4;

export function isVec2(v: unknown): v is Vec2 {
  return (
    v != null &&
    typeof v === 'object' &&
    'x' in v &&
    'y' in v &&
    typeof (v as Vec2).x === 'number' &&
    typeof (v as Vec2).y === 'number'
  );
}

export function isVec3(v: unknown): v is Vec3 {
  return isVec2(v) && 'z' in v && typeof (v as Vec3).z === 'number';
}

export function isVec4(v: unknown): v is Vec4 {
  return isVec3(v) && 'w' in v && typeof (v as Vec4).w === 'number';
}

/** Normalize value to canonical { x, y } or { x, y, z } or { x, y, z, w }. Returns null if not a valid vector. Scalar becomes { x: value, y: 0 }. */
export function toVec(value: unknown): Vec2 | Vec3 | Vec4 | null {
  if (value == null) return null;
  if (typeof value === 'number' && Number.isFinite(value)) {
    return { x: value, y: 0 };
  }
  if (typeof value === 'object' && 'x' in value && 'y' in value) {
    const o = value as Record<string, unknown>;
    const x = Number(o.x ?? 0);
    const y = Number(o.y ?? 0);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    if ('w' in o && typeof o.w === 'number') {
      return { x, y, z: Number(o.z ?? 0), w: Number(o.w ?? 1) };
    }
    if ('z' in o && typeof o.z === 'number') {
      return { x, y, z: Number(o.z ?? 0) };
    }
    return { x, y };
  }
  if (Array.isArray(value)) {
    const arr = value as unknown[];
    if (arr.length >= 2 && arr.every((n) => typeof n === 'number')) {
      const x = Number(arr[0]) || 0;
      const y = Number(arr[1]) || 0;
      if (arr.length >= 4) return { x, y, z: Number(arr[2]) || 0, w: Number(arr[3]) ?? 1 };
      if (arr.length >= 3) return { x, y, z: Number(arr[2]) || 0 };
      return { x, y };
    }
  }
  return null;
}

export function vecDimension(v: Vec): 2 | 3 | 4 {
  if ('w' in v) return 4;
  if ('z' in v) return 3;
  return 2;
}

export function vecAdd(a: Vec, b: Vec): Vec {
  const dim = Math.min(vecDimension(a), vecDimension(b));
  const r = { x: (a.x ?? 0) + (b.x ?? 0), y: (a.y ?? 0) + (b.y ?? 0) };
  if (dim >= 3) (r as Vec3).z = ((a as Vec3).z ?? 0) + ((b as Vec3).z ?? 0);
  if (dim >= 4) (r as Vec4).w = ((a as Vec4).w ?? 1) + ((b as Vec4).w ?? 1);
  return r as Vec;
}

export function vecSubtract(a: Vec, b: Vec): Vec {
  const dim = Math.min(vecDimension(a), vecDimension(b));
  const r = { x: (a.x ?? 0) - (b.x ?? 0), y: (a.y ?? 0) - (b.y ?? 0) };
  if (dim >= 3) (r as Vec3).z = ((a as Vec3).z ?? 0) - ((b as Vec3).z ?? 0);
  if (dim >= 4) (r as Vec4).w = ((a as Vec4).w ?? 1) - ((b as Vec4).w ?? 1);
  return r as Vec;
}

export function vecScale(v: Vec, s: number): Vec {
  const dim = vecDimension(v);
  const r = { x: (v.x ?? 0) * s, y: (v.y ?? 0) * s };
  if (dim >= 3) (r as Vec3).z = ((v as Vec3).z ?? 0) * s;
  if (dim >= 4) (r as Vec4).w = ((v as Vec4).w ?? 1) * s;
  return r as Vec;
}

export function vecMultiply(a: Vec, b: Vec): Vec {
  const dim = Math.min(vecDimension(a), vecDimension(b));
  const r = { x: (a.x ?? 0) * (b.x ?? 0), y: (a.y ?? 0) * (b.y ?? 0) };
  if (dim >= 3) (r as Vec3).z = ((a as Vec3).z ?? 0) * ((b as Vec3).z ?? 0);
  if (dim >= 4) (r as Vec4).w = ((a as Vec4).w ?? 1) * ((b as Vec4).w ?? 1);
  return r as Vec;
}

export function vecDivide(a: Vec, b: Vec): Vec {
  const dim = Math.min(vecDimension(a), vecDimension(b));
  const bx = (b.x ?? 0) || 1;
  const by = (b.y ?? 0) || 1;
  const r = { x: (a.x ?? 0) / bx, y: (a.y ?? 0) / by };
  if (dim >= 3) (r as Vec3).z = ((a as Vec3).z ?? 0) / (((b as Vec3).z ?? 0) || 1);
  if (dim >= 4) (r as Vec4).w = ((a as Vec4).w ?? 1) / (((b as Vec4).w ?? 1) || 1);
  return r as Vec;
}
