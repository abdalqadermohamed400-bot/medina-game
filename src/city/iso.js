import { TW, TH, OX, OY } from '../data/config.js';

// من إحداثيات الشبكة إلى الشاشة (الزاوية العليا للمعيّن)
export function gridToScreen(gx, gy) {
  return { x: OX + (gx - gy) * TW / 2, y: OY + (gx + gy) * TH / 2 };
}

// من الشاشة إلى إحداثيات الشبكة
export function screenToGrid(px, py) {
  const a = (px - OX) / (TW / 2);
  const b = (py - OY) / (TH / 2);
  return { x: Math.floor((a + b) / 2), y: Math.floor((b - a) / 2) };
}

// زوايا المعيّن الذي تغطيه بناية
export function footprint(x, y, w, h) {
  return [
    gridToScreen(x, y),
    gridToScreen(x + w, y),
    gridToScreen(x + w, y + h),
    gridToScreen(x, y + h)
  ];
}
