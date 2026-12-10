import Phaser from 'phaser';

export default class CityScene extends Phaser.Scene {
  constructor() {
    super('CityScene');
  }

  create() {
    this.add.rectangle(640, 360, 1100, 560, 0xc9b27c);
    this.add.text(640, 60, 'المدينة المنورة', { fontSize: '40px', color: '#ffffff' }).setOrigin(0.5);
    this.add.text(640, 360, 'المرحلة 1: البناء يشتغل ✅', { fontSize: '32px', color: '#333333' }).setOrigin(0.5);
  }
}
