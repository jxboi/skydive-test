import products from "./products.json" with { type: "json" };

export const markets = ["Singapore", "Johor Bahru", "China"];
export const currencies = ["SGD", "MYR", "CNY"];
export const symbols = ["S$", "RM ", "¥"];
export const rates = [1, 3.2159, 5.1501];

// Keep market positions stable even when a retailer has no comparable pack.
export const catalog = products.map((product) => {
  const { amount, unit } = product;
  const offers = product.offers.map(
    (offer, i) =>
      offer && {
        ...offer,
        size: offer.label || offer.quantity + " " + unit,
        sgd: (offer.price * amount) / offer.quantity / rates[i],
      },
  );
  const prices = offers.filter(Boolean).map((offer) => offer.sgd);
  const low = Math.min(...prices);
  return {
    ...product,
    offers,
    size: amount + " " + unit,
    low,
    best: offers.findIndex((offer) => offer?.sgd === low),
    gap: Math.round(100 * (1 - low / Math.max(...prices))),
  };
});
