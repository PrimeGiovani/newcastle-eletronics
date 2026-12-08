import { test } from "node:test";
import assert from "node:assert/strict";
import { checkoutSchema, leadSchema, reviewSchema, addressSchema } from "../validation.ts";
import { normalizePhone, shippingQuote, STATES } from "../nigeria.ts";

const customer = { email: " Ada@Example.com ", fullName: "Ada Obi", phone: "08031234567" };
const items = [{ productId: "p1", quantity: 1 }];
const address = { fullName: "Ada Obi", phone: "08031234567", line1: "12 Marina Road", city: "Lagos", lga: "Ikeja", state: STATES[0].name };

test("normalizePhone accepts Nigerian and international numbers, rejects junk", () => {
  assert.ok(normalizePhone("08031234567"));
  assert.ok(normalizePhone("+447700900123"));
  assert.equal(normalizePhone("abc"), null);
  assert.equal(normalizePhone("123"), null);
});

test("checkout: delivery requires an address, pickup does not", () => {
  assert.equal(checkoutSchema.safeParse({ customer, deliveryMethod: "standard", items }).success, false);
  assert.equal(checkoutSchema.safeParse({ customer, deliveryMethod: "pickup", items }).success, true);
  assert.equal(checkoutSchema.safeParse({ customer, deliveryMethod: "standard", shipping: address, items }).success, true);
});

test("checkout: email is lowercased, coupon uppercased", () => {
  const r = checkoutSchema.parse({ customer, deliveryMethod: "pickup", couponCode: "save10", items });
  assert.equal(r.customer.email, "ada@example.com");
  assert.equal(r.couponCode, "SAVE10");
});

test("checkout: pay-in-store only with pickup", () => {
  assert.equal(
    checkoutSchema.safeParse({ customer, deliveryMethod: "standard", shipping: address, paymentMethod: "in_store", items }).success,
    false,
  );
  assert.equal(checkoutSchema.safeParse({ customer, deliveryMethod: "pickup", paymentMethod: "in_store", items }).success, true);
});

test("checkout: rejects empty carts and absurd quantities", () => {
  assert.equal(checkoutSchema.safeParse({ customer, deliveryMethod: "pickup", items: [] }).success, false);
  assert.equal(checkoutSchema.safeParse({ customer, deliveryMethod: "pickup", items: [{ productId: "p1", quantity: 51 }] }).success, false);
  assert.equal(checkoutSchema.safeParse({ customer, deliveryMethod: "pickup", items: [{ productId: "p1", quantity: 0 }] }).success, false);
});

test("address: unknown state is rejected", () => {
  assert.equal(addressSchema.safeParse({ ...address, state: "Atlantis" }).success, false);
});

test("lead: newsletter needs only email; honeypot must stay empty", () => {
  assert.equal(leadSchema.safeParse({ type: "newsletter", email: "a@b.co" }).success, true);
  assert.equal(leadSchema.safeParse({ type: "newsletter" }).success, false);
  assert.equal(leadSchema.safeParse({ type: "contact", name: "Ada", phone: "08031234567", website: "spam" }).success, false);
});

test("review: rating 1-5 and minimum body length", () => {
  assert.equal(reviewSchema.safeParse({ productId: "p1", rating: 6, body: "long enough text" }).success, false);
  assert.equal(reviewSchema.safeParse({ productId: "p1", rating: 5, body: "short" }).success, false);
  assert.equal(reviewSchema.safeParse({ productId: "p1", rating: "4", body: "long enough text" }).success, true);
});

test("shipping: free at or above the threshold, pickup always free", () => {
  assert.equal(shippingQuote(1_000_000, "standard", "Lagos").fee, 0);
  assert.equal(shippingQuote(1_000, "pickup").fee, 0);
});
