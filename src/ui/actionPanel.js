import { FONT } from '../data/config.js';
import Button from './button.js';

export default class ActionPanel {
  constructor(scene) {
    this.handlers = [];
    this.bg = scene.add.rectangle(990, 478, 280, 190, 0x14201a, 0.9)
      .setOrigin(0).setDepth(9).setVisible(false);
    this.title = scene.add.text(1130, 496, '', {
      fontFamily: FONT, fontSize: '22px', color: '#e0c26a'
    }).setOrigin(0.5).setDepth(12).setVisible(false);
    this.buttons = [0, 1, 2].map(i => {
      const b = new Button(scene, 1000, 516 + i * 50, 260, 44, '', 0x3d6b52, () => {
        if (this.handlers[i]) this.handlers[i]();
      });
      b.hide();
      return b;
    });
  }

  show(title, items) {
    this.bg.setVisible(true);
    this.title.setText(title).setVisible(true);
    this.handlers = items.map(it => it.onClick);
    this.buttons.forEach((b, i) => {
      if (items[i]) {
        b.setLabel(items[i].label);
        b.show();
      } else {
        b.hide();
      }
    });
  }

  hide() {
    this.handlers = [];
    this.bg.setVisible(false);
    this.title.setVisible(false);
    this.buttons.forEach(b => b.hide());
  }
}
