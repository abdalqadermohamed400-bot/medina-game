import { COLS, ROWS, TW, TH, CARAVAN, FONT } from '../data/config.js';
import { BUILDINGS, CENTER } from '../data/buildings.js';
import { gridToScreen } from './iso.js';

function shade(color, f) {
  const r = Math.min(255, Math.round(((color >> 16) & 255) * f));
  const g = Math.min(255, Math.round(((color >> 8) & 255) * f));
  const b = Math.min(255, Math.round((color & 255) * f));
  return (r << 16) | (g << 8) | b;
}

function inside(pts, px, py) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i];
    const b = pts[j];
    if ((a.y > py) !== (b.y > py) &&
        px < (b.x - a.x) * (py - a.y) / (b.y - a.y) + a.x) {
      c = !c;
    }
  }
  return c;
}

export default class CityManager {
  constructor(scene, resources, saved) {
    this.scene = scene;
    this.resources = resources;
    this.items = [];
    this.nextId = 1;
    this.caravan = null;
    this.changed = false;

    this.addItem('center', 3, 3);
    if (saved && Array.isArray(saved.items)) {
      saved.items.forEach(s => {
        const def = BUILDINGS[s.type];
        if (def && this.fits(def, s.x, s.y)) this.addItem(s.type, s.x, s.y);
      });
      this.caravan = saved.caravan || null;
    }
  }

  defOf(type) {
    return type === 'center' ? CENTER : BUILDINGS[type];
  }

  depthOf(def, x, y) {
    return 1 + (x + def.w + y + def.h) / 100;
  }

  addItem(type, x, y) {
    const def = this.defOf(type);
    const hw = TW / 2;
    const hh = TH / 2;
    const H = def.height;
    const A = { x: 0, y: 0 };
    const B = { x: def.w * hw, y: def.w * hh };
    const C = { x: (def.w - def.h) * hw, y: (def.w + def.h) * hh };
    const D = { x: -def.h * hw, y: def.h * hh };
    const up = p => ({ x: p.x, y: p.y - H });

    const g = this.scene.add.graphics();
    g.fillStyle(shade(def.color, 0.72), 1);
    g.fillPoints([D, C, up(C), up(D)], true);
    g.fillStyle(shade(def.color, 0.5), 1);
    g.fillPoints([C, B, up(B), up(C)], true);
    g.fillStyle(shade(def.color, 1.1), 1);
    g.fillPoints([up(A), up(B), up(C), up(D)], true);
    g.lineStyle(1, 0x000000, 0.35);
    g.strokePoints([up(A), up(B), up(C), up(D)], true);
    g.strokePoints([D, C, up(C), up(D)], true);
    g.strokePoints([C, B, up(B), up(C)], true);

    const label = this.scene.add.text(C.x / 2, C.y / 2 - H, def.name, {
      fontFamily: FONT,
      fontSize: '14px',
      color: '#ffffff',
      align: 'center',
      stroke: '#000000',
      strokeThickness: 3,
      resolution: 2,
      wordWrap: { width: def.w * TW * 0.8 }
    }).setOrigin(0.5);

    const pos = gridToScreen(x, y);
    const container = this.scene.add.container(pos.x, pos.y, [g, label])
      .setDepth(this.depthOf(def, x, y));
    this.scene.world.add(container);
    this.scene.world.sort('depth');

    const item = {
      id: this.nextId++,
      type, def, x, y, container,
      hit: [D, C, B, up(B), up(A), up(D)]
    };
    this.items.push(item);
    return item;
  }

  fits(def, x, y, ignore) {
    if (x < 0 || y < 0 || x + def.w > COLS || y + def.h > ROWS) return false;
    return !this.items.some(it =>
      it !== ignore &&
      x < it.x + it.def.w && x + def.w > it.x &&
      y < it.y + it.def.h && y + def.h > it.y
    );
  }

  itemAtScreen(px, py) {
    const sorted = [...this.items].sort((a, b) => b.container.depth - a.container.depth);
    return sorted.find(it =>
      inside(it.hit, px - it.container.x, py - it.container.y)
    ) || null;
  }

  count(type) {
    return this.items.filter(it => it.type === type).length;
  }

  atLimit(type) {
    const limit = BUILDINGS[type].limit;
    return limit != null && this.count(type) >= limit;
  }

  build(type, x, y) {
    const def = BUILDINGS[type];
    if (this.atLimit(type)) return 'limit';
    if (!this.fits(def, x, y)) return 'blocked';
    if (!this.resources.spend(def.cost)) return 'gold';
    this.addItem(type, x, y);
    this.changed = true;
    return 'ok';
  }

  moveItem(item, x, y) {
    if (!this.fits(item.def, x, y, item)) return false;
    item.x = x;
    item.y = y;
    const pos = gridToScreen(x, y);
    item.container.setPosition(pos.x, pos.y);
    item.container.setDepth(this.depthOf(item.def, x, y));
    this.scene.world.sort('depth');
    this.changed = true;
    return true;
  }

  demolish(item) {
    if (item.type === 'center') return;
    item.container.destroy();
    this.items = this.items.filter(it => it !== item);
    this.changed = true;
  }

  sendCaravan() {
    if (this.count('trade') === 0) return 'none';
    if (this.caravan) return 'busy';
    if (this.resources.get('wheat') < CARAVAN.minWheat) return 'wheat';
    const wheat = this.resources.take('wheat', CARAVAN.maxWheat);
    this.caravan = {
      gold: wheat * CARAVAN.pricePerWheat,
      remaining: CARAVAN.seconds
    };
    this.changed = true;
    return 'ok';
  }

  update(delta) {
    const sec = Math.min(delta, 100) / 1000;
    this.items.forEach(it => {
      const p = it.def.produces;
      if (p) {
        for (const k in p) this.resources.add(k, p[k] * sec);
      }
    });
    if (this.caravan) {
      this.caravan.remaining -= sec;
      if (this.caravan.remaining <= 0) {
        const gold = this.caravan.gold;
        this.resources.add('gold', gold);
        this.caravan = null;
        this.changed = true;
        this.scene.events.emit('caravan-back', gold);
      }
    }
  }

  toSave() {
    return {
      stock: { ...this.resources.stock },
      items: this.items
        .filter(it => it.type !== 'center')
        .map(it => ({ type: it.type, x: it.x, y: it.y })),
      caravan: this.caravan
    };
  }
}
