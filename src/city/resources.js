import { START } from '../data/config.js';

export default class Resources {
  constructor(saved) {
    this.stock = { gold: START.gold, wheat: START.wheat };
    if (saved) {
      this.stock.gold = saved.gold ?? this.stock.gold;
      this.stock.wheat = saved.wheat ?? this.stock.wheat;
    }
  }

  get(key) { return this.stock[key]; }
  add(key, amount) { this.stock[key] += amount; }
  canAfford(gold) { return this.stock.gold >= gold; }

  spend(gold) {
    if (this.stock.gold < gold) return false;
    this.stock.gold -= gold;
    return true;
  }

  take(key, amount) {
    const taken = Math.min(amount, Math.floor(this.stock[key]));
    this.stock[key] -= taken;
    return taken;
  }
}
