import { COLS, ROWS } from '../data/config.js';
import { BUILDINGS } from '../data/buildings.js';
import { screenToGrid, footprint } from './iso.js';

export default class Interaction {
  constructor(scene, city, actions, toast, world) {
    this.city = city;
    this.actions = actions;
    this.toast = toast;
    this.world = world;
    this.mode = 'idle';
    this.type = null;
    this.moving = null;
    this.selected = null;
    this.target = null;
    this.ghost = scene.add.graphics().setDepth(5);
    this.highlight = scene.add.graphics().setDepth(4);
    world.add(this.ghost);
    world.add(this.highlight);
    world.sort('depth');
    scene.events.on('world-tap', pointer => this.onTap(pointer));
  }

  currentDef() {
    return this.mode === 'moving' ? this.moving.def : BUILDINGS[this.type];
  }

  onTap(pointer) {
    const lx = (pointer.x - this.world.x) / this.world.scaleX;
    const ly = (pointer.y - this.world.y) / this.world.scaleY;

    if (this.mode === 'idle') {
      const item = this.city.itemAtScreen(lx, ly);
      if (item) this.select(item);
      else this.deselect();
      return;
    }

    const t = screenToGrid(lx, ly);
    if (t.x < 0 || t.y < 0 || t.x >= COLS || t.y >= ROWS) return;
    const def = this.currentDef();
    this.target = {
      x: t.x - Math.floor((def.w - 1) / 2),
      y: t.y - Math.floor((def.h - 1) / 2)
    };
    this.drawGhost();
  }

  drawGhost() {
    const def = this.currentDef();
    const { x, y } = this.target;
    const ignore = this.mode === 'moving' ? this.moving : null;
    const ok = this.city.fits(def, x, y, ignore);
    this.ghost.clear();
    this.ghost.fillStyle(ok ? 0x2ecc40 : 0xe74c3c, 0.55);
    this.ghost.fillPoints(footprint(x, y, def.w, def.h), true);
  }

  confirmButtons() {
    return [
      { label: 'تأكيد', onClick: () => this.confirm() },
      { label: 'إلغاء', onClick: () => this.cancel() }
    ];
  }

  select(item) {
    this.deselect();
    this.selected = item;
    this.highlight.lineStyle(4, 0xffffff, 1);
    this.highlight.strokePoints(footprint(item.x, item.y, item.def.w, item.def.h), true);
    const buttons = [];
    if (item.type === 'trade') {
      buttons.push({ label: 'إرسال قافلة', onClick: () => this.sendCaravan() });
    }
    if (item.type !== 'center') {
      buttons.push({ label: 'نقل', onClick: () => this.startMoving(item) });
      buttons.push({ label: 'هدم', onClick: () => this.askDemolish(item) });
    }
    const title = item.type === 'center' ? 'مركز المدينة - مستوى 1' : item.def.name;
    this.actions.show(title, buttons);
  }

  deselect() {
    this.selected = null;
    this.highlight.clear();
    this.actions.hide();
  }

  sendCaravan() {
    const r = this.city.sendCaravan();
    const msgs = {
      ok: 'انطلقت القافلة',
      busy: 'القافلة خارج المدينة',
      wheat: 'القمح قليل لإرسال قافلة',
      none: 'لا يوجد بيت تجارة'
    };
    this.toast(msgs[r]);
  }

  askDemolish(item) {
    this.actions.show(`هدم ${item.def.name}؟ بدون استرجاع`, [
      { label: 'تأكيد الهدم', onClick: () => this.demolish(item) },
      { label: 'إلغاء', onClick: () => this.select(item) }
    ]);
  }

  demolish(item) {
    this.city.demolish(item);
    this.deselect();
    this.toast('تم الهدم');
  }

  startPlacing(type) {
    const def = BUILDINGS[type];
    if (this.city.atLimit(type)) {
      this.toast('وصلت للحد الأقصى من هذه البناية');
      return;
    }
    if (!this.city.resources.canAfford(def.cost)) {
      this.toast('الذهب غير كافٍ');
      return;
    }
    this.endMode();
    this.deselect();
    this.mode = 'placing';
    this.type = type;
    this.actions.show(`بناء ${def.name} - ${def.cost}`, this.confirmButtons());
    this.toast('اضغط على الأرض لتحديد المكان');
  }

  startMoving(item) {
    this.deselect();
    this.mode = 'moving';
    this.moving = item;
    this.target = null;
    this.actions.show(`نقل ${item.def.name}`, this.confirmButtons());
    this.toast('اضغط على المكان الجديد');
  }

  confirm() {
    if (!this.target) {
      this.toast('اضغط على الأرض أولاً');
      return;
    }
    const { x, y } = this.target;
    if (this.mode === 'placing') {
      const r = this.city.build(this.type, x, y);
      if (r === 'blocked') { this.toast('المكان غير صالح'); return; }
      if (r === 'gold') { this.toast('الذهب غير كافٍ'); return; }
      if (r === 'limit') { this.toast('وصلت للحد الأقصى'); return; }
      this.toast('تم البناء');
      this.endMode();
    } else if (this.mode === 'moving') {
      const item = this.moving;
      if (!this.city.moveItem(item, x, y)) {
        this.toast('المكان غير صالح');
        return;
      }
      this.endMode();
      this.select(item);
    }
  }

  cancel() {
    const item = this.moving;
    this.endMode();
    if (item) this.select(item);
  }

  endMode() {
    this.mode = 'idle';
    this.type = null;
    this.moving = null;
    this.target = null;
    this.ghost.clear();
    this.actions.hide();
  }
    }
