import { TILE, COLS, ROWS, GRID_X, GRID_Y } from '../data/config.js';
import { BUILDINGS } from '../data/buildings.js';

export default class Interaction {
  constructor(scene, city, actions, toast) {
    this.city = city;
    this.actions = actions;
    this.toast = toast;
    this.mode = 'idle';
    this.type = null;
    this.moving = null;
    this.selected = null;
    this.target = null;
    this.ghost = scene.add.graphics().setDepth(5);
    this.highlight = scene.add.graphics().setDepth(4);
    scene.input.on('pointerdown', (pointer, over) => this.onTap(pointer, over));
  }

  currentDef() {
    return this.mode === 'moving' ? this.moving.def : BUILDINGS[this.type];
  }

  onTap(pointer, over) {
    if (over && over.length > 0) return;
    const tx = Math.floor((pointer.x - GRID_X) / TILE);
    const ty = Math.floor((pointer.y - GRID_Y) / TILE);
    if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return;

    if (this.mode === 'idle') {
      const item = this.city.itemAt(tx, ty);
      if (item) this.select(item);
      else this.deselect();
    } else {
      const def = this.currentDef();
      this.target = {
        x: tx - Math.floor((def.w - 1) / 2),
        y: ty - Math.floor((def.h - 1) / 2)
      };
      this.drawGhost();
    }
  }

  drawGhost() {
    const def = this.currentDef();
    const { x, y } = this.target;
    const ignore = this.mode === 'moving' ? this.moving : null;
    const ok = this.city.fits(def, x, y, ignore);
    this.ghost.clear();
    this.ghost.fillStyle(ok ? 0x2ecc40 : 0xe74c3c, 0.5);
    this.ghost.fillRect(GRID_X + x * TILE, GRID_Y + y * TILE, def.w * TILE, def.h * TILE);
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
    this.highlight.strokeRect(
      GRID_X + item.x * TILE, GRID_Y + item.y * TILE,
      item.def.w * TILE, item.def.h * TILE
    );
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
