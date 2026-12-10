import { COLS, ROWS, TILE, GRID_X, GRID_Y, CARAVAN, FONT } from '../data/config.js';
import { BUILDINGS, CENTER } from '../data/buildings.js';

export default class CityManager {
  constructor(scene, resources, saved) {
    this.scene = scene;
    this.resources = resources;
    this.items = [];
    this.nextId = 1;
    this.caravan = null;
    this.changed = false;

    this.addItem('center', 6, 3);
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

  pixel(x, y) {
    return { px: GRID_X + x * TILE, py: GRID_Y + y * TILE };
  }

  addItem(type, x, y) {
    const def = this.defOf(type);
    const { px, py } = this.pixel(x, y);
    const rect = this.scene.add
      .rectangle(2, 2, def.w * TILE - 4, def.h * TILE - 4, def.color)
      .setOrigin(0)
      .setStrokeStyle(2, 0x000000, 0.4);
    const label = this.scene.add.text(def.w * TILE / 2, def.h * TILE / 2, def.name, {
      fontFamily: FONT,
      fontSize: '16px',
      color: '#ffffff',
      align: 'center',
      stroke: '#000000',
      strokeThickness: 3,
      wordWrap: { width: def.w * TILE - 8 }
    }).setOrigin(0.5);
    const container = this.scene.add.container(px, py, [rect, label]).setDepth(1);
    const item = { id: this.nextId++, type, def, x, y, container };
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

  itemAt(tx, ty) {
    return this.items.find(it =>
      tx >= it.x && tx < it.x + it.def.w &&
      ty >= it.y && ty < it.y + it.def.h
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
    const { px, py } = this.pixel(x, y);
    item.container.setPosition(px, py);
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
