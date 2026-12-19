"use client";
import { money } from "@/lib/meta";
import { useAccount } from "@/components/Shell";
import { useI18n } from "@/lib/i18n";
import { useCountUp } from "@/components/ui";
// Shows an amount in the ad account currency, plus an approximate taka value when the account is in USD.
export default function Money({ n, bdt = true, animate = false }: { n: number; bdt?: boolean; animate?: boolean }) {
  const { currency } = useAccount();
  const { rate } = useI18n();
  const v = useCountUp(n, animate);
  return <>{money(v, currency)}{bdt && currency === "USD" && n > 0 && <small className="ml-1.5 text-[0.62em] font-medium opacity-70">≈ ৳{Math.round(v * rate).toLocaleString("en-US")}</small>}</>;
}
