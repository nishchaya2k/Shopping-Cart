/** Rounds to 2 decimals, so adding prices never gives 0.30000000000000004. */
export const roundMoney = (value) => Math.round(value * 100) / 100;

/** Price x quantity for a list of { price, quantity } lines, added up. */
export const sumLines = (lines) =>
  roundMoney(lines.reduce((sum, line) => sum + line.price * line.quantity, 0));

export const countItems = (lines) =>
  lines.reduce((sum, line) => sum + line.quantity, 0);
