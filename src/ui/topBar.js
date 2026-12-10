import { FONT } from '../data/config.js';

export default class TopBar {
  constructor(scene, city) {
    this.city = city;
    this.last = {};
    scene.add.rectangle(0, 0, 1280, 70, 0x14201a).setOrigin(0).setDepth(9);
    const style = { fontFamily: FONT, fontSize: '26px', color: '#ffffff' };
    scene.add.text(30, 35, 'المدينة المنورة', { ...style, color: '#e0c26a' })
      .setOrigin(0, 0.5).setDepth(10);
    this.caravan = scene.add.text(820, 35, '', style).setOrigin(1, 0.5).setDepth(10);
    this.wheat = scene.add.text(1050, 35, '', style).setOrigin(1, 0.5).setDepth(10);
    this.gold = scene.add.text(1250, 35, '', { ...style, color: '#ffd84d' })
      .setOrigin(1, 0.5).setDepth(10);
  }

  set(field, value) {
    if (this.last[field] !== value) {
      this.last[field] = value;
      this[field].setText(value);
    }
  }

  update() {
    const r = this.city.resources;
    this.set('gold', `الذهب: ${Math.floor(r.get('gold'))}`);
    this.set('wheat', `القمح: ${Math.floor(r.get('wheat'))}`);
    const c = this.city.caravan;
    this.set('caravan', c ? `القافلة: ${Math.ceil(c.remaining)} ث` : 'القافلة: بالمدينة');
  }
}
