import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { catalog, markets, rates } from "../src/catalog.js";

test("each product has a unique favourite ID and photo", () => {
  assert.equal(new Set(catalog.map((p) => p.index)).size, catalog.length);
  for (const p of catalog) {
    assert.ok(
      existsSync(new URL(`../public/${p.index}.jpg`, import.meta.url)),
      p.name,
    );
  }
});

for (const product of catalog) {
  test(product.name, () => {
    const { offers, amount, best, gap, low } = product;
    assert.equal(offers.length, markets.length);
    assert.ok(offers.filter(Boolean).length >= 2);
    assert.ok(amount > 0);
    const costs = offers.map((offer, i) => {
      if (!offer) return null;
      assert.ok(offer.store && offer.price > 0 && offer.quantity > 0);
      assert.equal(new URL(offer.url).protocol, "https:");
      const cost = (offer.price / rates[i]) * (amount / offer.quantity);
      assert.ok(Math.abs(cost - offer.sgd) < 1e-8);
      return cost;
    });
    const available = costs.filter((cost) => cost !== null);
    const cheapest = Math.min(...available);
    assert.equal(costs[best], cheapest);
    assert.ok(Math.abs(cheapest - low) < 1e-8);
    assert.equal(
      gap,
      Math.round(100 * (1 - cheapest / Math.max(...available))),
    );
  });
}
