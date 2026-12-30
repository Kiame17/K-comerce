export const currencyFormatter = new Intl.NumberFormat("pt-AO", {
  style: "currency",
  currency: "AOA",
  maximumFractionDigits: 0,
});

export function formatAoa(amount: number): string {
  if (!Number.isSafeInteger(amount)) {
    throw new Error("AOA amounts must be safe integers.");
  }

  return currencyFormatter.format(amount);
}
