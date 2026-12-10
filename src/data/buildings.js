export const CENTER = {
  id: 'center', name: 'مركز المدينة', w: 3, h: 3, height: 64, color: 0xe0c26a
};

export const BUILDINGS = {
  well:     { name: 'بئر',         w: 1, h: 1, height: 22, cost: 50,  color: 0x4aa3d9, limit: null },
  farm:     { name: 'مزرعة حنطة', w: 2, h: 2, height: 12, cost: 100, color: 0x9c8a1f, limit: null, produces: { wheat: 0.5 } },
  house:    { name: 'مسكن',        w: 1, h: 1, height: 40, cost: 40,  color: 0xb5835a, limit: 5 },
  barracks: { name: 'ثكنة سيافة', w: 2, h: 2, height: 44, cost: 150, color: 0x8a2f2f, limit: 1 },
  wall:     { name: 'سور',         w: 1, h: 1, height: 28, cost: 10,  color: 0x777777, limit: null },
  trade:    { name: 'بيت تجارة',  w: 2, h: 2, height: 42, cost: 120, color: 0x7a4fa3, limit: 1 }
};
