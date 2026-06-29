// Display helpers. Balances are stored in cents; contract prices are 1..99c.
export const usd = (cents: number) =>
  `$${(cents / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const pricec = (n: number) => `${n}¢`;

export const qtyFmt = (n: number) => n.toLocaleString("en-US");

export const timeFmt = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-US", { hour12: false });
