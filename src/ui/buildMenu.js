import { BUILDINGS } from '../data/buildings.js';
import { FONT } from '../data/config.js';
import Button from './button.js';

const ORDER = ['well', 'farm', 'house', 'barracks', 'wall', 'trade'];

export default class BuildMenu {
  constructor(scene, city, onPick) {
    this.city = city;
    scene.add.rectangle(980, 70, 300, 650, 0x14201a).setOrigin(0).setDepth(8);
    this.rows = ORDER.map((type, i) => {
      const def = BUILDINGS[type];
      const y = 90 + i * 60;
      const btn = new Button(scene, 990, y, 280, 54, '', 0x2f4a3a, () => onPick(type));
      const name = scene.add.text(1262, y + 27, def.name, {
        fontFamily: FONT, fontSize: '22px', color: '#ffffff'
      }).setOrigin(1, 0.5).setDepth(12);
      scene.add.text(1002, y + 27, String(def.cost), {
        fontFamily: FONT, fontSize: '22px', color: '#ffd84d'
      }).setOrigin(0, 0.5).setDepth(12);
      return { type, btn, name, last: def.name };
    });
  }

  update() {
    const gold = this.city.resources.get('gold');
    this.rows.forEach(row => {
      const def = BUILDINGS[row.type];
      const label = def.limit != null
        ? `${def.name} ${this.city.count(row.type)}/${def.limit}`
        : def.name;
      if (row.last !== label) {
        row.last = label;
        row.name.setText(label);
      }
      const dim = gold < def.cost || this.city.atLimit(row.type);
      row.btn.setDim(dim);
      row.name.setAlpha(dim ? 0.5 : 1);
    });
  }
}
