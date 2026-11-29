"use client";

import { useState } from "react";

export function ConfirmButton({ id, initialCount }: { id: string; initialCount: number }) {
  const [count, setCount] = useState(initialCount);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/prices/${id}/confirm`, { method: "POST" });
      const data = (await response.json()) as { error?: string; confirmations?: number };
      if (!response.ok) {
        setMessage(data.error ?? "Gagal mengonfirmasi.");
        return;
      }
      setCount(data.confirmations ?? count + 1);
      setMessage("Terima kasih, harga ini ikut diperbarui.");
    } catch {
      setMessage("Koneksi terputus. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="confirm-control">
      <button type="button" className="confirm-button" disabled={busy} onClick={confirm}>
        {busy ? "Menyimpan…" : "Harga ini masih berlaku ✓"}
      </button>
      <small>{count} konfirmasi</small>
      {message ? <span role="status">{message}</span> : null}
    </div>
  );
}
