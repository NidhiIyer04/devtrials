import type { DebugTrial } from './types';

// ─────────────────────────────────────────────────────────────
// TRIAL 001 · THE POTION SHOP
// Four hidden bugs. The player is told none of them.
// ─────────────────────────────────────────────────────────────

const catalog = `// The Apothecary's price list. Prices are in gold.

const CATALOG = {
  healing: { name: 'Healing Potion', price: 12.1 },
  mana: { name: 'Mana Potion', price: 7.3 },
  strength: { name: 'Strength Potion', price: 19.99 },
  invisibility: { name: 'Invisibility Potion', price: 45.5 },
};

function priceOf(potion) {
  const item = CATALOG[potion];
  if (!item) {
    throw new Error(\`Unknown potion: \${potion}\`);
  }
  return item.price;
}

module.exports = { CATALOG, priceOf };
`;

const shop = `const { createInventory } = require('./inventory');

// Creates a shop with some potions on the shelves and some gold in the chest.
function createShop(stock = {}, gold = 0) {
  return {
    inventory: createInventory(stock),
    gold,
    orders: [],
    nextOrderId: 1001,
  };
}

module.exports = { createShop };
`;

const inventoryBuggy = `// Tracks how many of each potion are on the shelves.

function createInventory(initialStock = {}) {
  const shelves = { ...initialStock };

  return {
    count(potion) {
      return shelves[potion] || 0;
    },

    restock(potion, quantity) {
      shelves[potion] = this.count(potion) + quantity;
    },

    // Called when potions are sold.
    take(potion, quantity) {
      shelves[potion] = this.count(potion) - quantity;
    },

    snapshot() {
      return { ...shelves };
    },
  };
}

module.exports = { createInventory };
`;

const inventoryFixed = inventoryBuggy.replace(
  `    take(potion, quantity) {
      shelves[potion] = this.count(potion) - quantity;
    },`,
  `    take(potion, quantity) {
      const available = this.count(potion);
      if (quantity > available) {
        throw new Error(\`Only \${available} \${potion} left on the shelf\`);
      }
      shelves[potion] = available - quantity;
    },`,
);

const discountsBuggy = `// Coupon codes the shop hands out at festivals.

const COUPONS = {
  HALFMOON: 0.5, // 50% off
  HERBALIST: 0.2, // 20% off
  WELCOME10: 0.1, // 10% off
};

// The owner's rule: one coupon per order. If a customer brings several,
// only the best one counts.
function applyCoupons(subtotal, codes = []) {
  let total = subtotal;
  for (const code of codes) {
    const rate = COUPONS[code];
    if (rate) {
      total = total - total * rate;
    }
  }
  return total;
}

module.exports = { COUPONS, applyCoupons };
`;

const discountsFixed = discountsBuggy.replace(
  `function applyCoupons(subtotal, codes = []) {
  let total = subtotal;
  for (const code of codes) {
    const rate = COUPONS[code];
    if (rate) {
      total = total - total * rate;
    }
  }
  return total;
}`,
  `function applyCoupons(subtotal, codes = []) {
  let best = 0;
  for (const code of codes) {
    const rate = COUPONS[code] || 0;
    if (rate > best) {
      best = rate;
    }
  }
  return subtotal - subtotal * best;
}`,
);

const checkoutBuggy = `const { priceOf } = require('./catalog');
const { applyCoupons } = require('./discounts');

// Sells potions to a customer: takes them off the shelf, puts the gold
// in the chest, and records the order.
function checkout(shop, customer, items, coupons = []) {
  let subtotal = 0;
  for (const item of items) {
    subtotal += priceOf(item.potion) * item.quantity;
  }
  const total = applyCoupons(subtotal, coupons);

  for (const item of items) {
    shop.inventory.take(item.potion, item.quantity);
  }

  shop.gold += total;

  const order = {
    id: shop.nextOrderId++,
    customer,
    items,
    total,
    status: 'paid',
  };
  shop.orders.push(order);
  return order;
}

module.exports = { checkout };
`;

const checkoutFixed = checkoutBuggy
  .replace(
    'const total = applyCoupons(subtotal, coupons);',
    '// Gold is counted to two decimal places, like real money.\n  const total = Math.round(applyCoupons(subtotal, coupons) * 100) / 100;',
  )
  .replace('shop.gold += total;', 'shop.gold = Math.round((shop.gold + total) * 100) / 100;');

const ordersBuggy = `// Cancels an order: the customer gets their gold back,
// and the potions go back on the shelf.

function cancelOrder(shop, orderId) {
  const order = shop.orders.find((o) => o.id === orderId);
  if (!order) {
    throw new Error(\`No order with id \${orderId}\`);
  }

  shop.gold -= order.total;
  for (const item of order.items) {
    shop.inventory.restock(item.potion, item.quantity);
  }

  order.status = 'cancelled';
  return order;
}

module.exports = { cancelOrder };
`;

const ordersFixed = ordersBuggy.replace(
  `  if (!order) {
    throw new Error(\`No order with id \${orderId}\`);
  }
`,
  `  if (!order) {
    throw new Error(\`No order with id \${orderId}\`);
  }
  if (order.status === 'cancelled') {
    throw new Error(\`Order \${orderId} is already cancelled\`);
  }
`,
);

const inventoryTest = `const { createInventory } = require('../inventory');

test('starts with the stock it was given', () => {
  const inventory = createInventory({ healing: 4 });
  expect(inventory.count('healing')).toBe(4);
});

test('restocking adds potions to the shelf', () => {
  const inventory = createInventory({ mana: 2 });
  inventory.restock('mana', 3);
  expect(inventory.count('mana')).toBe(5);
});
`;

const checkoutTest = `const { createShop } = require('../shop');
const { checkout } = require('../checkout');

test('selling a healing potion earns gold', () => {
  const shop = createShop({ healing: 5 });
  checkout(shop, 'Mira', [{ potion: 'healing', quantity: 1 }]);
  expect(shop.gold).toBe(12.1);
  expect(shop.inventory.count('healing')).toBe(4);
});

test('orders get increasing ids', () => {
  const shop = createShop({ mana: 5 });
  const first = checkout(shop, 'Ola', [{ potion: 'mana', quantity: 1 }]);
  const second = checkout(shop, 'Fen', [{ potion: 'mana', quantity: 1 }]);
  expect(second.id).toBe(first.id + 1);
});

// Tip: write tests that prove what's broken, then fix the code until they pass.
// New test files go in tests/ and must end in .test.js
`;

const sealedTests = `const { createShop } = require('../shop');
const { checkout } = require('../checkout');
const { cancelOrder } = require('../orders');

const attempt = (fn) => {
  try {
    return fn();
  } catch (e) {
    return undefined;
  }
};

test('[bug:negative-stock] refuses to sell potions that are not on the shelf', () => {
  const shop = createShop({ strength: 2 });
  attempt(() => checkout(shop, 'Ivo', [{ potion: 'strength', quantity: 5 }]));
  expect(shop.inventory.count('strength')).toBe(2);
  expect(shop.gold).toBe(0);
});

test('[bug:coupon-stacking] only the best coupon applies', () => {
  const shop = createShop({ invisibility: 10 });
  const twice = checkout(shop, 'Fen', [{ potion: 'invisibility', quantity: 2 }], ['HALFMOON', 'HALFMOON']);
  expect(twice.total).toBeCloseTo(45.5);
  const mixed = checkout(shop, 'Fen', [{ potion: 'invisibility', quantity: 2 }], ['WELCOME10', 'HALFMOON', 'HERBALIST']);
  expect(mixed.total).toBeCloseTo(45.5);
});

test('[bug:double-refund] an order can only be refunded once', () => {
  const shop = createShop({ mana: 5 }, 100);
  const order = checkout(shop, 'Bram', [{ potion: 'mana', quantity: 2 }]);
  attempt(() => cancelOrder(shop, order.id));
  attempt(() => cancelOrder(shop, order.id));
  attempt(() => cancelOrder(shop, order.id));
  expect(shop.gold).toBeCloseTo(100);
  expect(shop.inventory.count('mana')).toBe(5);
});

test('[bug:float-gold] gold is counted exactly, to two decimal places', () => {
  const shop = createShop({ strength: 10, mana: 10, healing: 10 });
  const order = checkout(shop, 'Ivo', [{ potion: 'strength', quantity: 5 }]);
  expect(order.total).toBe(99.95);

  const other = createShop({ mana: 10, healing: 10 });
  checkout(other, 'Ola', [{ potion: 'mana', quantity: 3 }]);
  checkout(other, 'Ola', [{ potion: 'healing', quantity: 3 }]);
  expect(other.gold).toBe(58.2);
});

test('[regression] the very last potion on the shelf can be sold', () => {
  const shop = createShop({ healing: 1 });
  checkout(shop, 'Mira', [{ potion: 'healing', quantity: 1 }]);
  expect(shop.inventory.count('healing')).toBe(0);
  expect(shop.gold).toBeCloseTo(12.1);
});

test('[regression] a single coupon still gives its discount', () => {
  const shop = createShop({ invisibility: 1 });
  const order = checkout(shop, 'Tam', [{ potion: 'invisibility', quantity: 1 }], ['WELCOME10']);
  expect(order.total).toBeCloseTo(40.95);
});

test('[regression] cancelling an order refunds it and restocks the shelf', () => {
  const shop = createShop({ mana: 4 }, 50);
  const order = checkout(shop, 'Bram', [{ potion: 'mana', quantity: 2 }]);
  cancelOrder(shop, order.id);
  expect(shop.gold).toBeCloseTo(50);
  expect(shop.inventory.count('mana')).toBe(4);
});

test('[regression] unknown potions are rejected', () => {
  const shop = createShop({ healing: 1 });
  expect(() => checkout(shop, 'Zed', [{ potion: 'dragon-tears', quantity: 1 }])).toThrow();
});

test('[regression] an order with several potions totals correctly', () => {
  const shop = createShop({ healing: 3, strength: 3 });
  const order = checkout(shop, 'Rua', [
    { potion: 'healing', quantity: 2 },
    { potion: 'strength', quantity: 1 },
  ]);
  expect(order.total).toBeCloseTo(44.19);
  expect(shop.inventory.count('healing')).toBe(1);
});
`;

const header = `const { createShop } = require('./shop');
const { checkout } = require('./checkout');
const { cancelOrder } = require('./orders');
const show = (label, value) => console.log(label.padEnd(22, ' '), value);
`;

export const potionShop: DebugTrial = {
  id: 'potion-shop',
  code: '01',
  label: 'TRIAL_001',
  title: 'The Potion Shop',
  circle: 'Circle I · The Market District',
  kind: 'debug',
  difficulty: 'Initiate',
  skills: ['Debugging', 'Testing'],
  minutes: 25,
  dir: 'potion-shop',
  brief: [
    'The Apothecary on Lantern Street has been losing money.',
    'The inventory records don\'t add up, and customers have started complaining.',
    '',
    'The owner wants answers.',
    '',
    'Investigate the system. Find out what\'s happening.',
    'Prove every problem with a test. Fix it without breaking anything else.',
  ],
  objectives: [
    { text: 'Investigate: read the code and the shop\'s logs', check: 'read' },
    { text: 'Reproduce what customers reported', check: 'reproduce' },
    { text: 'Prove each bug with a failing test', check: 'proven' },
    { text: 'Fix the bugs without regressions', check: 'fixed' },
    { text: 'ship when you are confident', check: 'shipped' },
  ],
  files: {
    'catalog.js': catalog,
    'shop.js': shop,
    'inventory.js': inventoryBuggy,
    'discounts.js': discountsBuggy,
    'checkout.js': checkoutBuggy,
    'orders.js': ordersBuggy,
    'tests/inventory.test.js': inventoryTest,
    'tests/checkout.test.js': checkoutTest,
  },
  bugs: [
    {
      id: 'negative-stock',
      title: 'The shop sells potions it doesn\'t have',
      file: 'inventory.js',
      fixedContent: inventoryFixed,
      explanation: 'take() subtracts without checking the shelf, so stock goes negative and customers pay for potions that don\'t exist. Refuse the sale when quantity > available (careful: >= would refuse to sell the last potion).',
    },
    {
      id: 'coupon-stacking',
      title: 'Coupons stack',
      file: 'discounts.js',
      fixedContent: discountsFixed,
      explanation: 'The comment says "one coupon per order, the best one wins", but the loop applies every coupon, including the same one twice. Two HALFMOONs make 75% off. Pick the best rate once.',
    },
    {
      id: 'double-refund',
      title: 'An order can be refunded again and again',
      file: 'orders.js',
      fixedContent: ordersFixed,
      explanation: 'cancelOrder() never checks whether the order is already cancelled, so every repeat cancel refunds the gold again and restocks potions that were never returned.',
    },
    {
      id: 'float-gold',
      title: 'Gold is counted in floating-point dust',
      file: 'checkout.js',
      fixedContent: checkoutFixed,
      explanation: 'Decimal prices like 19.99 can\'t be stored exactly in binary floating point, so 19.99 × 5 = 99.94999999999999. Money should be rounded to two places (or kept in whole copper coins).',
    },
  ],
  sealedTests,
  clearAt: 3,
  logs: [
    '[day 1 09:02]  order 1001   Mira   healing ×1                         12.1 gold',
    '[day 1 09:40]  order 1002   Ola    mana ×3, healing ×3                58.199999999999996 gold',
    '[day 1 10:15]  order 1003   Fen    invisibility ×2   HALFMOON,HALFMOON  22.75 gold',
    '[day 1 11:05]  order 1004   Ivo    strength ×5                        99.94999999999999 gold',
    '[day 1 11:05]  WARN         shelf count for strength is now -3',
    '[day 1 13:30]  order 1005   Bram   mana ×2                            14.6 gold',
    '[day 1 13:42]  cancel 1005  refund 14.6 gold',
    '[day 1 13:42]  cancel 1005  refund 14.6 gold',
    '[day 1 13:43]  cancel 1005  refund 14.6 gold',
    '[day 1 16:00]  complaint    Ola:  "My receipt says 58.199999999999996 gold. Am I being charged for dust?"',
    '[day 1 16:20]  complaint    Ivo:  "Paid for five strength potions. Got two. The shopkeeper says the shelf owes me three."',
    '[day 1 17:00]  closing      The owner counted the chest twice, then sat down quietly.',
  ],
  scenarios: {
    '1001': {
      description: 'Mira buys one healing potion',
      script: `${header}
const shop = createShop({ healing: 5 });
const order = checkout(shop, 'Mira', [{ potion: 'healing', quantity: 1 }]);
show('Order total:', order.total + ' gold');
show('Healing left:', shop.inventory.count('healing'));
show('Gold in chest:', shop.gold);
`,
    },
    '1002': {
      description: 'Ola buys three mana and three healing potions',
      script: `${header}
const shop = createShop({ mana: 10, healing: 10 });
const a = checkout(shop, 'Ola', [{ potion: 'mana', quantity: 3 }]);
show('Mana ×3 total:', a.total);
const b = checkout(shop, 'Ola', [{ potion: 'healing', quantity: 3 }]);
show('Healing ×3 total:', b.total);
show('Gold in chest:', shop.gold);
`,
    },
    '1003': {
      description: 'Fen buys two invisibility potions with two HALFMOON coupons',
      script: `${header}
const shop = createShop({ invisibility: 5 });
show('Full price:', 45.5 * 2 + ' gold');
const order = checkout(shop, 'Fen', [{ potion: 'invisibility', quantity: 2 }], ['HALFMOON', 'HALFMOON']);
show('Coupons used:', 'HALFMOON, HALFMOON');
show('Fen paid:', order.total + ' gold');
`,
    },
    '1004': {
      description: 'Ivo buys five strength potions. The shelf has two.',
      script: `${header}
const shop = createShop({ strength: 2 });
show('Strength on shelf:', shop.inventory.count('strength'));
try {
  const order = checkout(shop, 'Ivo', [{ potion: 'strength', quantity: 5 }]);
  show('Order paid:', order.total + ' gold');
} catch (e) {
  show('Order refused:', e.message);
}
show('Strength on shelf:', shop.inventory.count('strength'));
show('Gold in chest:', shop.gold);
`,
    },
    '1005': {
      description: 'Bram buys two mana potions, then cancels. Three times.',
      script: `${header}
const shop = createShop({ mana: 5 }, 100);
show('Gold before:', shop.gold);
const order = checkout(shop, 'Bram', [{ potion: 'mana', quantity: 2 }]);
show('After purchase:', shop.gold + ' gold, ' + shop.inventory.count('mana') + ' mana');
for (let i = 1; i <= 3; i++) {
  try {
    cancelOrder(shop, order.id);
    show('After cancel #' + i + ':', shop.gold + ' gold, ' + shop.inventory.count('mana') + ' mana');
  } catch (e) {
    show('Cancel #' + i + ' refused:', e.message);
  }
}
`,
    },
  },
  inspect: {
    shop: {
      description: 'Replays day 1 and shows the shop at closing time',
      script: `${header}
const shop = createShop({ healing: 6, mana: 8, strength: 2, invisibility: 4 });
const attempt = (fn) => { try { fn(); } catch (e) { console.log('  ! ' + e.message); } };
attempt(() => checkout(shop, 'Mira', [{ potion: 'healing', quantity: 1 }]));
attempt(() => checkout(shop, 'Ola', [{ potion: 'mana', quantity: 3 }, { potion: 'healing', quantity: 3 }]));
attempt(() => checkout(shop, 'Fen', [{ potion: 'invisibility', quantity: 2 }], ['HALFMOON', 'HALFMOON']));
attempt(() => checkout(shop, 'Ivo', [{ potion: 'strength', quantity: 5 }]));
attempt(() => checkout(shop, 'Bram', [{ potion: 'mana', quantity: 2 }]));
const bram = shop.orders.find((o) => o.customer === 'Bram');
if (bram) { attempt(() => cancelOrder(shop, bram.id)); attempt(() => cancelOrder(shop, bram.id)); attempt(() => cancelOrder(shop, bram.id)); }
console.log('SHELVES');
for (const [potion, count] of Object.entries(shop.inventory.snapshot())) {
  console.log('  ' + potion.padEnd(14, ' ') + String(count).padStart(4, ' '));
}
console.log('');
show('GOLD IN CHEST', shop.gold);
show('ORDERS RECORDED', shop.orders.length);
`,
    },
  },
  hints: [
    { level: 'nudge', cost: 1, text: 'Customers left clues. Read the shop\'s ledger with `logs`.' },
    { level: 'nudge', cost: 1, text: 'Try `reproduce 1004`, then `reproduce 1005`. Count carefully.' },
    { level: 'direction', cost: 3, text: 'Gold leaks in two places: how coupons combine, and what happens when the same order is cancelled more than once.' },
    { level: 'direction', cost: 3, text: 'Look at the receipts in the ledger. Is every total a number a shopkeeper would write?' },
    { level: 'concept', cost: 5, text: 'Floating-point numbers can\'t store most decimals exactly. Money is usually kept in whole units (copper, cents) or rounded at every step.' },
  ],
};
