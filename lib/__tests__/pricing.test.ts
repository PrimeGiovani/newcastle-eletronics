import { test } from "node:test";
import assert from "node:assert/strict";
import { computeTotals, couponDiscount, isPurchasable } from "../pricing.ts";
import { products, coupons } from "../seed-data.ts";

const bySku = (sku: string) => products.find((p) => p.sku === sku)!;
const ac3t = bySku("NC-24CF"); // on sale: ₦978,000 → ₦831,000 (after the 15% price rise, Dec 2026)
const soundbar = bySku("NC-2041"); // ₦115,000 (+20%)

test("sale items are 15% off the original price", () => {
  assert.equal(ac3t.compareAtPrice, 978_000);
  assert.equal(ac3t.price, 831_000);
  for (const sku of ["NC-18CFIN-TB", "NC-18CFIN-GT", "NC-1818", "NC-9001G", "NC-E017-B"]) {
    const p = bySku(sku);
    // prices are rounded to the nearest ₦1,000, so the sale price is within ₦1,000 of exactly 15% off
    assert.ok(Math.abs(p.price - p.compareAtPrice! * 0.85) <= 1_000, sku);
    assert.equal(p.price % 1_000, 0, sku);
  }
});
test("best sellers and new arrivals", () => {
  assert.deepEqual(
    products
      .filter((p) => p.isBestSeller)
      .map((p) => p.sku)
      .sort(),
    ["NC-2041", "NC-5001-NEW", "NC-E010"],
  );
  assert.ok(products.filter((p) => p.isNew).every((p) => p.categorySlug === "gas-hobs"));
});
test("solar is coming soon, price on request, not purchasable", () => {
  const solar = products.filter((p) => p.parentCategorySlug === "solar-solutions");
  assert.equal(solar.length, 12);
  assert.ok(solar.every((p) => p.comingSoon && p.priceOnRequest && !isPurchasable(p)));
  assert.ok(isPurchasable(soundbar));
});
test("percent coupon is capped by max discount", () => {
  assert.deepEqual(couponDiscount(coupons[0], 2_000_000), { discount: 50_000 });
});
test("delivery under ₦1M is arranged later; ₦1M+ is free in every state; pickup always free", () => {
  const small = computeTotals({ lines: [{ product: soundbar, quantity: 1 }], method: "standard", coupon: null });
  assert.equal(small.shippingFee, 0);
  assert.equal(small.shippingToBeArranged, true);
  assert.equal(small.total, 115_000);
  const big = computeTotals({ lines: [{ product: ac3t, quantity: 3 }], method: "standard", coupon: null, state: "Lagos" }); // ₦2,493,000
  assert.equal(big.freeShipping, true);
  assert.equal(big.shippingToBeArranged, false);
  const bigOutside = computeTotals({ lines: [{ product: ac3t, quantity: 3 }], method: "standard", coupon: null, state: "Rivers" });
  assert.equal(bigOutside.freeShipping, true);
  assert.equal(bigOutside.shippingToBeArranged, false);
  const pickup = computeTotals({ lines: [{ product: soundbar, quantity: 1 }], method: "pickup", coupon: null });
  assert.equal(pickup.shippingToBeArranged, false);
  assert.equal(pickup.shippingFee, 0);
});
