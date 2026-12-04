import test from "node:test";
import assert from "node:assert/strict";
import { validateExpense } from "./validation.js";

test("validates and normalizes a valid expense", () => {
  assert.deepEqual(validateExpense({
    title: "  Lunch ",
    amount: "12.5",
    category: "Food"
  }), {
    value: { title: "Lunch", amount: "12.50", category: "Food" }
  });

  assert.equal(validateExpense({
    title: "Snack",
    amount: "0.29",
    category: "Food"
  }).value.amount, "0.29");
});

test("rejects invalid titles, amounts, and categories", () => {
  const result = validateExpense({
    title: " ",
    amount: "0",
    category: "Not a category"
  });

  assert.deepEqual(Object.keys(result.errors).sort(), [
    "amount",
    "category",
    "title"
  ]);
});

test("rejects amounts with more than two decimal places", () => {
  const result = validateExpense({
    title: "Coffee",
    amount: "1.239",
    category: "Food"
  });

  assert.equal(result.errors.amount, "Amount can have up to two decimal places.");
});
