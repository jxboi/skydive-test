// Store snapshots, December 2026. Each pack is [price, quantity, label].
export const markets = ["Singapore", "Johor Bahru", "China"];
export const currencies = ["SGD", "MYR", "CNY"];
export const symbols = ["S$", "RM ", "¥"];
export const rates = [1, 3.2159, 5.1501];
const sg = [
  "https://www.fairprice.com.sg/product/nutella-hazelnut-spread-350g-13206006",
  "https://www.fairprice.com.sg/product/colgate-triple-action-toothpaste---original-mint-13164012",
  "https://www.fairprice.com.sg/product/13151864",
  "https://www.fairprice.com.sg/product/bcrs-coca-cola-can-drink-zero-sugar-4-x-320ml-13281361",
  "https://www.fairprice.com.sg/product/barilla-italian-pasta-spaghetti-no-5-500g-13165420",
  "https://www.fairprice.com.sg/product/oreo-cookie-sandwich-biscuit-original-11-per-pack-13196749",
  "https://www.fairprice.com.sg/product/colgate-fresh-cool-mint-toothpaste-maximum-cavity-protection-180-g-90088628",
  "https://www.fairprice.com.sg/product/tabasco-sauce-pepper-60ml-60ml-129206",
];
const jb = [
  "https://www.foodpanda.my/shop/hp23/lotuss-plentong/campaign/banner-6b192508864ac0ff2201e41d",
  "https://www.foodpanda.my/shop/j5dc/watsons-mid-valley-megamall-southkey",
  "https://www.foodpanda.my/darkstore/l9dq/pandamart-johor-bharu/product/1377998997",
  "https://www.foodpanda.my/darkstore/l9dq/pandamart-johor-bharu/product/1377998863",
  "https://www.foodpanda.my/zh/darkstore/l9dq/pandamart-johor-bharu/product/1634860294",
  "https://www.foodpanda.my/darkstore/l9dq/pandamart-johor-bharu/product/1618075647",
  "https://www.foodpanda.my/darkstore/l9dq/pandamart-johor-bharu/product/1377997981",
  "https://www.foodpanda.my/zh/shop/ylna/lotuss-ksl-city/category/05ad6738-e080-4d89-a0f3-2fb9a2c99f7d",
];
const entries = [
  [
    "Nutella Hazelnut Spread",
    "Groceries",
    "能多益榛子酱",
    350,
    "g",
    [6.45, 350],
    [15.99, 350],
    [47, 350],
    2055,
    "Lotus’s Plentong",
  ],
  [
    "Colgate Triple Action",
    "Personal care",
    "高露洁三效牙膏",
    175,
    "g",
    [7.4, 350, "2 × 175 g"],
    [18.89, 350, "2 × 175 g"],
    [19, 180],
    1969,
    "Watsons Southkey",
    "China · Cool Triple Mint",
  ],
  [
    "Nescafé Gold Original",
    "Drinks",
    "雀巢金牌咖啡",
    100,
    "g",
    [19.95, 200],
    [29.9, 100],
    [112, 200],
    6216,
  ],
  [
    "Coca-Cola Zero Sugar",
    "Drinks",
    "零度可口可乐",
    320,
    "ml",
    [4, 1280, "4 × 320 ml"],
    [7.75, 1280, "4 × 320 ml"],
    [18, 1980, "6 × 330 ml"],
    6313,
  ],
  [
    "Barilla Spaghetti No. 5",
    "Groceries",
    "百味来意大利面5号",
    500,
    "g",
    [3.88, 500],
    [8.4, 500],
    [19.9, 500],
    498,
    null,
    "FairPrice · In-store only",
  ],
  [
    "Oreo Original Cookies",
    "Snacks",
    "奥利奥原味饼干",
    100,
    "g",
    [2.25, 313.5, "11 × 28.5 g"],
    [16.8, 496.8, "18 × 27.6 g"],
    [7.5, 97],
    12307,
    null,
    "FairPrice · Unavailable online",
  ],
  [
    "Colgate Cavity Protection",
    "Personal care",
    "高露洁防蛀牙膏",
    100,
    "g",
    [3.99, 100],
    [14.99, 250],
    [35, 130],
    1960,
    null,
  ],
  [
    "Tabasco Pepper Sauce",
    "Groceries",
    "辣椒仔原味辣椒酱",
    60,
    "ml",
    [3.15, 60],
    [9.79, 150],
    [59, 150],
    2635,
    "Lotus’s KSL City",
  ],
];
export const catalog = entries.map(
  (
    [name, category, chinese, amount, unit, s, m, c, id, store, note],
    index,
  ) => {
    const offers = [s, m, c].map(([price, quantity, label], i) => ({
      price,
      size: label || quantity + " " + unit,
      store: ["FairPrice", store || "pandamart JB", "GZ Grocery"][i],
      url: [
        sg[index],
        jb[index],
        "https://www.gzgrocery.cn/index.php?route=product/product&product_id=" +
          id,
      ][i],
      sgd: (price * amount) / quantity / rates[i],
    }));
    const prices = offers.map((o) => o.sgd);
    const low = Math.min(...prices);
    const keywords =
      category === "Personal care"
        ? "toothpaste mint"
        : [
            "chocolate",
            "",
            "coffee instant",
            "coke soda",
            "pasta",
            "biscuits",
            "",
            "hot sauce",
          ][index];
    return {
      name,
      category,
      chinese,
      offers,
      note,
      keywords,
      index,
      size: amount + " " + unit,
      low,
      best: prices.indexOf(low),
      gap: Math.round(100 * (1 - low / Math.max(...prices))),
    };
  },
);
