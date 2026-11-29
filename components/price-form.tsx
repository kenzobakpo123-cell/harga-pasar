"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type Option = { id: string; name: string; unit?: string; area?: string };

export function PriceForm({
  markets,
  products,
}: {
  markets: Option[];
  products: Option[];
}) {
  const router = useRouter();
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [marketId, setMarketId] = useState(markets[0]?.id ?? "");
  const [price, setPrice] = useState("");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);

  const unit = useMemo(
    () => products.find((product) => product.id === productId)?.unit ?? "per kg",
    [products, productId],
  );

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/prices/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          marketId,
          price: Number(price),
          unit,
          note: note || null,
        }),
      });
      const data = (await response.json()) as { error?: string; message?: string };
      setOk(response.ok);
      setMessage(data.error ?? data.message ?? "Harga terkirim.");
      if (response.ok) {
        setPrice("");
        setNote("");
        window.setTimeout(() => router.push("/akun"), 1200);
      }
    } catch {
      setMessage("Koneksi terputus. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="price-form" onSubmit={submit}>
      <div className="field">
        <label htmlFor="product">Bahan</label>
        <select id="product" value={productId} onChange={(event) => setProductId(event.target.value)} required>
          {products.map((product) => (
            <option value={product.id} key={product.id}>{product.name}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="market">Pasar</label>
        <select id="market" value={marketId} onChange={(event) => setMarketId(event.target.value)} required>
          {markets.map((market) => (
            <option value={market.id} key={market.id}>{market.name} — {market.area}</option>
          ))}
        </select>
      </div>
      <div className="form-two">
        <div className="field">
          <label htmlFor="price">Harga</label>
          <div className="money-input">
            <span>Rp</span>
            <input
              id="price"
              inputMode="numeric"
              type="number"
              min={100}
              max={100000000}
              step={100}
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              placeholder="18000"
              required
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor="unit">Satuan</label>
          <input id="unit" value={unit} readOnly className="readonly" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="note">Catatan <span className="optional">opsional</span></label>
        <textarea
          id="note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={240}
          rows={3}
          placeholder="Misalnya: harga pagi, pedagang di dekat gerbang selatan"
        />
        <small>Maksimal 240 karakter. Jangan tulis nomor telepon atau data pribadi.</small>
      </div>
      {message ? <div className={`form-message ${ok ? "ok" : "err"}`}>{message}</div> : null}
      <button type="submit" className="button wide" disabled={busy || !price}>
        {busy ? "Mengirim…" : "Kirim untuk ditinjau"}
      </button>
    </form>
  );
}
