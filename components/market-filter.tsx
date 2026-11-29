"use client";

import { useRouter, useSearchParams } from "next/navigation";

export function MarketFilter({ markets }: { markets: { slug: string; name: string }[] }) {
  const router = useRouter();
  const params = useSearchParams();

  return (
    <label className="select-wrap">
      <span className="sr-only">Filter pasar</span>
      <select
        value={params.get("market") ?? "SEMUA"}
        onChange={(event) => {
          const next = new URLSearchParams(params.toString());
          if (event.target.value === "SEMUA") next.delete("market");
          else next.set("market", event.target.value);
          router.push(`/harga?${next.toString()}`);
        }}
      >
        <option value="SEMUA">Semua pasar</option>
        {markets.map((market) => (
          <option value={market.slug} key={market.slug}>{market.name}</option>
        ))}
      </select>
    </label>
  );
}
