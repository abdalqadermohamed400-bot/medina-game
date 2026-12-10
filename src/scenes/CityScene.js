import Phaser from 'phaser';
import { TILE, COLS, ROWS, GRID_X, GRID_Y, FONT } from '../data/config.js';
import Resources from '../city/resources.js';
import CityManager from '../city/cityManager.js';
import Interaction from '../city/interaction.js';
import { save, load } from '../city/save.js';
import TopBar from '../ui/topBar.js';
import BuildMenu from '../ui/buildMenu.js';
import ActionPanel from '../ui/actionPanel.js';

export default class CityScene extends Phaser.Scene {
  constructor() {
    super('CityScene');
  }

  create() {
    const saved = load();
    this.resources = new Resources(saved ? saved.stock : null);
    this.drawGround();
    this.city = new CityManager(this, this.resources, saved);
    this.topBar = new TopBar(this, this.city);
    this.actions = new ActionPanel(this);

    this.toastText = this.add.text(500, 693, '', {
      fontFamily: FONT, fontSize: '22px', color: '#ffffff'
    }).setOrigin(0.5).setDepth(20).setAlpha(0);

    this.interaction = new Interaction(this, this.city, this.actions, msg => this.toast(msg));
    this.menu = new BuildMenu(this, this.city, type => this.interaction.startPlacing(type));

    this.events.on('caravan-back', gold => this.toast(`عادت القافلة بـ ${gold} ذهب`));
    this.saveTimer = 0;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) save(this.city.toSave());
    });
  }

  drawGround() {
    const g = this.add.graphics().setDepth(0.5);
    g.fillStyle(0xc9b27c, 1);
    g.fillRect(GRID_X, GRID_Y, COLS * TILE, ROWS * TILE);
    g.lineStyle(1, 0x000000, 0.15);
    for (let i = 0; i <= COLS; i++) {
      g.lineBetween(GRID_X + i * TILE, GRID_Y, GRID_X + i * TILE, GRID_Y + ROWS * TILE);
    }
    for (let j = 0; j <= ROWS; j++) {
      g.lineBetween(GRID_X, GRID_Y + j * TILE, GRID_X + COLS * TILE, GRID_Y + j * TILE);
    }
  }

  toast(msg) {
    this.tweens.killTweensOf(this.toastText);
    this.toastText.setText(msg).setAlpha(1);
    this.tweens.add({ targets: this.toastText, alpha: 0, delay: 1800, duration: 400 });
  }

  update(time, delta) {
    this.city.update(delta);
    this.topBar.update();
    this.menu.update();
    this.saveTimer += delta;
    if (this.city.changed || this.saveTimer > 5000) {
      save(this.city.toSave());
      this.city.changed = false;
      this.saveTimer = 0;
    }
  }
}
