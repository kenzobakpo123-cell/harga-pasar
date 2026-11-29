"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/components/client-api";

type Item = {
  id: string;
  productName: string;
  marketName: string;
  price: number;
  unit: string;
  note: string | null;
  userName: string;
  createdAt: string;
};

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function ModerationQueue({ items }: { items: Item[] }) {
  const router = useRouter();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  async function decide(id: string, decision: "APPROVED" | "REJECTED") {
    setBusy(id);
    setMessage("");
    const response = await api<{ error?: string }>(`/api/prices/${id}/moderate`, "POST", {
      decision,
      note: notes[id]?.trim() || null,
    });
    setMessage(
      response.ok
        ? decision === "APPROVED" ? "Harga disetujui dan sudah tampil." : "Laporan ditolak."
        : response.data.error ?? "Gagal memproses laporan.",
    );
    setBusy("");
    if (response.ok) router.refresh();
  }

  if (!items.length) {
    return (
      <div className="empty-state">
        <h2>Antrean kosong.</h2>
        <p>Semua laporan sudah ditinjau. Coba lagi nanti.</p>
      </div>
    );
  }

  return (
    <>
      {message ? <div className="form-message">{message}</div> : null}
      <div className="queue-list">
        {items.map((item) => (
          <article className="queue-card" key={item.id}>
            <div className="queue-main">
              <div>
                <span className="eyebrow">{item.marketName}</span>
                <h3>{item.productName}</h3>
                <p className="queue-price">{rupiah.format(item.price)} <span>/ {item.unit}</span></p>
              </div>
              <div className="queue-meta">
                <span>oleh {item.userName}</span>
                <span>{new Date(item.createdAt).toLocaleString("id-ID")}</span>
                {item.note ? <q>{item.note}</q> : null}
              </div>
            </div>
            <div className="queue-actions">
              <input
                aria-label={`Catatan tinjauan untuk ${item.productName}`}
                value={notes[item.id] ?? ""}
                onChange={(event) => setNotes((prev) => ({ ...prev, [item.id]: event.target.value }))}
                placeholder="Catatan tinjauan (opsional)"
                maxLength={240}
              />
              <button
                type="button"
                className="button compact-button"
                disabled={busy === item.id}
                onClick={() => void decide(item.id, "APPROVED")}
              >
                Setujui
              </button>
              <button
                type="button"
                className="danger-button"
                disabled={busy === item.id}
                onClick={() => void decide(item.id, "REJECTED")}
              >
                Tolak
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
