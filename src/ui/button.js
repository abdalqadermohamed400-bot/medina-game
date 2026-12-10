import { FONT } from '../data/config.js';

export default class Button {
  constructor(scene, x, y, w, h, label, color, onClick) {
    this.rect = scene.add.rectangle(x, y, w, h, color)
      .setOrigin(0)
      .setStrokeStyle(2, 0xffffff, 0.35)
      .setDepth(10);
    this.text = scene.add.text(x + w / 2, y + h / 2, label, {
      fontFamily: FONT, fontSize: '22px', color: '#ffffff'
    }).setOrigin(0.5).setDepth(11);
    this.rect.setInteractive();
    this.rect.on('pointerdown', () => onClick());
  }

  setLabel(t) {
    if (this.text.text !== t) this.text.setText(t);
  }

  setDim(dim) {
    this.rect.setAlpha(dim ? 0.5 : 1);
    this.text.setAlpha(dim ? 0.5 : 1);
  }

  show() {
    this.rect.setVisible(true);
    this.text.setVisible(true);
    this.rect.setInteractive();
  }

  hide() {
    this.rect.setVisible(false);
    this.text.setVisible(false);
    this.rect.disableInteractive();
  }
}
