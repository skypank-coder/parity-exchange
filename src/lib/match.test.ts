// Unit tests for the PURE matcher. Run: npm run test
import { test } from "node:test";
import assert from "node:assert/strict";
import { matchCross, type RestingOrder } from "./match";

const r = (
  id: string,
  side: "buy" | "sell",
  price: number,
  qty: number,
  created_at: string,
  qty_filled = 0,
): RestingOrder => ({ id, user_id: `u-${id}`, side, limit_price: price, qty, qty_filled, created_at });

test("buy crosses cheapest asks first (price priority)", () => {
  const book = [r("a", "sell", 60, 5, "t1"), r("b", "sell", 55, 5, "t2"), r("c", "sell", 58, 5, "t3")];
  const { fills, remaining } = matchCross({ side: "buy", outcome: "yes", limit_price: 60, qty: 12 }, book);
  assert.equal(remaining, 0);
  assert.deepEqual(
    fills.map((f) => [f.maker_order_id, f.price, f.qty]),
    [["b", 55, 5], ["c", 58, 5], ["a", 60, 2]],
  );
});

test("does not cross beyond the limit price", () => {
  const book = [r("a", "sell", 70, 5, "t1")];
  const { fills, remaining } = matchCross({ side: "buy", outcome: "yes", limit_price: 60, qty: 5 }, book);
  assert.equal(fills.length, 0);
  assert.equal(remaining, 5);
});

test("sell crosses highest bids first", () => {
  const book = [r("a", "buy", 40, 5, "t1"), r("b", "buy", 45, 5, "t2")];
  const { fills, remaining } = matchCross({ side: "sell", outcome: "yes", limit_price: 40, qty: 6 }, book);
  assert.equal(remaining, 0);
  assert.deepEqual(fills.map((f) => [f.maker_order_id, f.price, f.qty]), [["b", 45, 5], ["a", 40, 1]]);
});

test("time priority breaks price ties (oldest first)", () => {
  const book = [r("new", "sell", 50, 5, "t2"), r("old", "sell", 50, 5, "t1")];
  const { fills } = matchCross({ side: "buy", outcome: "yes", limit_price: 50, qty: 3 }, book);
  assert.equal(fills[0].maker_order_id, "old");
});

test("respects partially filled resting remainder", () => {
  const book = [r("a", "sell", 50, 10, "t1", 7)]; // only 3 left
  const { fills, remaining } = matchCross({ side: "buy", outcome: "yes", limit_price: 50, qty: 5 }, book);
  assert.equal(fills[0].qty, 3);
  assert.equal(remaining, 2);
});

test("ignores same-side and exhausted orders", () => {
  const book = [r("same", "buy", 50, 5, "t1"), r("done", "sell", 50, 5, "t2", 5)];
  const { fills, remaining } = matchCross({ side: "buy", outcome: "yes", limit_price: 50, qty: 5 }, book);
  assert.equal(fills.length, 0);
  assert.equal(remaining, 5);
});
