"use client";
import { money } from "@/lib/meta";
import { useAccount } from "@/components/Shell";
import { useI18n } from "@/lib/i18n";
// Shows an amount in the ad account currency, plus an approximate taka value when the account is in USD.
export default function Money({ n, bdt = true }: { n: number; bdt?: boolean }) {
  const { currency } = useAccount();
  const { rate } = useI18n();
  return <>{money(n, currency)}{bdt && currency === "USD" && n > 0 && <small className="ml-1 text-xs font-normal opacity-70">≈ ৳{Math.round(n * rate).toLocaleString("en-US")}</small>}</>;
}
