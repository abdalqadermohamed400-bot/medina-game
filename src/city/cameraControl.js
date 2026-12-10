import { ROWS, TH, OX, OY } from '../data/config.js';

const MIN_ZOOM = 0.6;
const MAX_ZOOM = 2.5;

export default class CameraControl {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    this.press = null;
    this.lastDist = 0;

    const input = scene.input;
    input.addPointer(1);
    input.on('pointerdown', (p, over) => this.onDown(p, over));
    input.on('pointermove', p => this.onMove(p));
    input.on('pointerup', p => this.onUp(p));
  }

  touches() {
    const i = this.scene.input;
    return [i.pointer1, i.pointer2].filter(q => q && q.isDown);
  }

  onDown(p, over) {
    if (!p.wasTouch) return;
    if (this.touches().length === 1) {
      this.press = {
        id: p.id, x: p.x, y: p.y,
        wx: this.world.x, wy: this.world.y,
        onUI: over.length > 0, moved: false, pinched: false
      };
    } else if (this.press) {
      this.press.pinched = true;
    }
  }

  onMove(p) {
    if (!p.wasTouch || !this.press) return;
    const press = this.press;
    if (press.onUI) return;

    const t = this.touches();
    if (t.length >= 2) {
      press.pinched = true;
      this.pinch(t[0], t[1]);
      return;
    }
    if (press.pinched || p.id !== press.id) return;

    const dx = p.x - press.x;
    const dy = p.y - press.y;
    if (!press.moved && Math.hypot(dx, dy) > 12) press.moved = true;
    if (press.moved) {
      this.world.x = press.wx + dx;
      this.world.y = press.wy + dy;
      this.clamp();
    }
  }

  onUp(p) {
    if (!p.wasTouch) return;
    const count = this.touches().length;
    if (count < 2) this.lastDist = 0;

    const press = this.press;
    if (!press || p.id !== press.id) return;
    if (count === 0) {
      this.press = null;
      if (!press.onUI && !press.moved && !press.pinched) {
        this.scene.events.emit('world-tap', p);
      }
    }
  }

  pinch(a, b) {
    const dist = Math.hypot(a.x - b.x, a.y - b.y);
    if (this.lastDist > 0) {
      this.zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, dist / this.lastDist);
    }
    this.lastDist = dist;
  }

  zoomAt(cx, cy, factor) {
    const w = this.world;
    const next = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, w.scaleX * factor));
    const k = next / w.scaleX;
    w.x = cx - (cx - w.x) * k;
    w.y = cy - (cy - w.y) * k;
    w.setScale(next);
    this.clamp();
  }

  clamp() {
    const w = this.world;
    const s = w.scaleX;
    const cx = OX;
    const cy = OY + (ROWS * TH) / 2;
    w.x = Math.max(100 - cx * s, Math.min(880 - cx * s, w.x));
    w.y = Math.max(150 - cy * s, Math.min(600 - cy * s, w.y));
  }
}
