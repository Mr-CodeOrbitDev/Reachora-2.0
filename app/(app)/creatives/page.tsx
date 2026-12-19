"use client";
import { useState } from "react";
import { useAccount } from "@/components/Shell";
import { api, useApi, cx } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { Skeleton } from "@/components/Skeleton";
import { Empty, Icon, PageHead } from "@/components/ui";

export default function Creatives() {
  const { account } = useAccount();
  const { t } = useI18n();
  const { data, error, loading, reload } = useApi(account ? `/api/meta/images?account=${account}` : null);
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  async function upload(file: File) {
    setBusy(true); setMsg("");
    try { const fd = new FormData(); fd.append("file", file); fd.append("account", account); await api("/api/meta/images", undefined, fd); reload(); } catch (e: any) { setMsg(e.message); }
    setBusy(false);
  }
  const imgs: any[] = data?.data || [];
  return (
    <>
      <PageHead title={t("cr.title")} sub={t("cr.sub")} />
      {(error || msg) && <p className="alert-bad">{error || msg}</p>}
      <label className={cx("flex min-h-[88px] cursor-pointer items-center justify-center gap-3 rounded-xl2 border-2 border-dashed border-line bg-white text-sm font-semibold text-ink-soft transition-colors hover:border-azure hover:text-azure", (busy || !account) && "pointer-events-none opacity-60")}>
        <Icon n="upload" size={22} />{busy ? t("cr.uploading") : t("cr.upload")}
        <input type="file" accept="image/*" disabled={busy || !account} className="sr-only" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
      </label>
      {loading && !data && <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="aspect-square rounded-xl2" />)}</div>}
      {!loading && imgs.length === 0 && <Empty icon="creatives" text={t("cr.empty")} />}
      <div className="stagger grid grid-cols-2 gap-3 md:grid-cols-4">{imgs.map((i) => (
        <div key={i.hash} className="card overflow-hidden"><img src={i.url} alt={i.name} className="aspect-square w-full object-cover" /><p className="truncate px-3 py-2.5 text-xs font-medium text-ink-soft">{i.name}</p></div>))}</div>
    </>
  );
}
