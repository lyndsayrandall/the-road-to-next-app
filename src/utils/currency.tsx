


import { MyBig } from "@/lib/big";


export const toCent = (amount :number) =>
    new MyBig(amount).mul(100).round(2).toNumber();

export const fromCent = (amount: number) =>
    new MyBig(amount).div(100).round(2).toNumber();

// utils/currency.tsx (ensure the file extension is .tsx or .jsx)
const formatter = new Intl.NumberFormat("en-AU", {
  style: "currency",
  currency: "AUD",
  currencyDisplay: "code",
});

export function toCurrencyFromCent(amount: number) {
  return formatter.formatToParts(fromCent(amount)).map((part, i) =>
    part.type === "currency" ? (
      <span key={i} className="font-bold">
        {part.value} $
      </span>
    ) : (
      part.value
    )
  );
}