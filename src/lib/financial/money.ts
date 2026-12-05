export type MoneyPaise = bigint;

export function parseMoneyPaise(value: string | number | bigint): MoneyPaise {
  const text = String(value).trim();
  if (!/^\d+(\.\d{1,2})?$/.test(text)) throw new Error("Money must be a non-negative INR amount with at most two decimals.");
  const [rupees, fraction = ""] = text.split(".");
  return BigInt(rupees) * BigInt(100) + BigInt((fraction + "00").slice(0, 2));
}

export function serializeMoneyPaise(value: MoneyPaise): string {
  if (value < BigInt(0)) throw new Error("Money cannot be negative.");
  return `${value / BigInt(100)}.${(value % BigInt(100)).toString().padStart(2, "0")}`;
}
