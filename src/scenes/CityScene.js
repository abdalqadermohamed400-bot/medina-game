import Phaser from 'phaser';
import { COLS, ROWS, FONT } from '../data/config.js';
import Resources from '../city/resources.js';
import CityManager from '../city/cityManager.js';
import Interaction from '../city/interaction.js';
import CameraControl from '../city/cameraControl.js';
import { footprint } from '../city/iso.js';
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

    this.world = this.add.container(0, 0).setDepth(0);
    this.drawGround();
    this.city = new CityManager(this, this.resources, saved);
    this.topBar = new TopBar(this, this.city);
    this.actions = new ActionPanel(this);

    this.toastText = this.add.text(500, 693, '', {
      fontFamily: FONT, fontSize: '22px', color: '#ffffff'
    }).setOrigin(0.5).setDepth(20).setAlpha(0);

    this.interaction = new Interaction(
      this, this.city, this.actions, msg => this.toast(msg), this.world
    );
    this.menu = new BuildMenu(this, this.city, type => this.interaction.startPlacing(type));
    this.camControl = new CameraControl(this, this.world);
    this.world.sort('depth');

    this.events.on('caravan-back', gold => this.toast(`عادت القافلة بـ ${gold} ذهب`));
    this.saveTimer = 0;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) save(this.city.toSave());
    });
  }

  drawGround() {
    const g = this.add.graphics().setDepth(0.5);
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        g.fillStyle((x + y) % 2 === 0 ? 0xc9b27c : 0xbfa66c, 1);
        g.fillPoints(footprint(x, y, 1, 1), true);
      }
    }
    g.lineStyle(2, 0x000000, 0.3);
    g.strokePoints(footprint(0, 0, COLS, ROWS), true);
    this.world.add(g);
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
