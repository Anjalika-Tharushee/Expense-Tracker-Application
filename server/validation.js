export const CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Health",
  "Other"
];

export function validateExpense(input) {
  const errors = {};

  if (typeof input?.title !== "string" || !input.title.trim()) {
    errors.title = "Enter an expense title.";
  } else if (input.title.trim().length > 120) {
    errors.title = "Title must be 120 characters or fewer.";
  }

  const rawAmount = typeof input?.amount === "string"
    ? input.amount.trim()
    : String(input?.amount);
  const amount = Number(rawAmount);
  if (!Number.isFinite(amount) || amount <= 0) {
    errors.amount = "Enter an amount greater than zero.";
  } else if (!/^(?:\d+|\d*\.\d{1,2})$/.test(rawAmount)) {
    errors.amount = "Amount can have up to two decimal places.";
  } else if (amount > 9999999999.99) {
    errors.amount = "Amount is too large.";
  }

  if (!CATEGORIES.includes(input?.category)) {
    errors.category = "Choose a valid category.";
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  return {
    value: {
      title: input.title.trim(),
      amount: amount.toFixed(2),
      category: input.category
    }
  };
}
