"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/components/client-api";
import { submissionLabels } from "@/lib/labels";

type SessionInfo = {
  id: string;
  label: string;
  ip: string | null;
  current: boolean;
};

type SubmissionInfo = {
  id: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
  price: number;
  unit: string;
  productName: string;
  productSlug: string;
  marketName: string;
};

type Props = {
  initialProfile: { name: string; email: string };
  security: { verified: boolean; twoFactor: boolean };
  initialSessions: SessionInfo[];
  submissions: SubmissionInfo[];
  logs: Array<{ id: string; action: string; createdAt: string }>;
};

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function AccountPanel({
  initialProfile,
  security,
  initialSessions,
  submissions,
  logs,
}: Props) {
  const router = useRouter();
  const [name, setName] = useState(initialProfile.name);
  const [sessions, setSessions] = useState<SessionInfo[]>(initialSessions);
  const [twoFactor, setTwoFactor] = useState(security.twoFactor);
  const [setup, setSetup] = useState<{ uri: string; secret: string; codes: string[] } | null>(null);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [ok, setOk] = useState(false);

  async function refreshSessions() {
    const response = await api<{ items?: SessionInfo[] }>("/api/sessions");
    setSessions(response.data.items ?? []);
  }

  async function act(url: string, body?: unknown, after?: () => void) {
    setMessage("");
    const response = await api<{ error?: string; message?: string }>(url, "POST", body);
    setOk(response.ok);
    setMessage(response.data.message ?? response.data.error ?? (response.ok ? "Berhasil." : "Gagal."));
    if (response.ok) after?.();
  }

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    const response = await api<{ error?: string }>("/api/profile", "PATCH", { name });
    setOk(response.ok);
    setMessage(response.ok ? "Nama diperbarui." : response.data.error ?? "Gagal.");
    if (response.ok) router.refresh();
  }

  async function startSetup() {
    const response = await api<{
      uri?: string;
      secret?: string;
      recoveryCodes?: string[];
      error?: string;
    }>("/api/auth/2fa/setup", "POST");
    if (response.ok && response.data.uri && response.data.secret && response.data.recoveryCodes) {
      setSetup({
        uri: response.data.uri,
        secret: response.data.secret,
        codes: response.data.recoveryCodes,
      });
      setMessage("");
    } else {
      setOk(false);
      setMessage(response.data.error ?? "Gagal membuat secret 2FA.");
    }
  }

  return (
    <>
      {message ? <div className={`form-message ${ok ? "ok" : "err"}`}>{message}</div> : null}

      <div className="account-grid">
        <section className="panel">
          <h2>Profil</h2>
          <p className="muted-note">{initialProfile.email}</p>
          <form onSubmit={saveProfile}>
            <div className="field">
              <label htmlFor="account-name">Nama</label>
              <input
                id="account-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                minLength={2}
                required
              />
            </div>
            <button type="submit" className="button compact-button">
              Simpan nama
            </button>
          </form>
        </section>

        <section className="panel">
          <h2>Laporan kamu</h2>
          {submissions.length ? (
            <ul className="panel-list report-list">
              {submissions.map((item) => (
                <li key={item.id}>
                  <div>
                    <Link href={`/bahan/${item.productSlug}`}>{item.productName}</Link>
                    <small>{item.marketName} · {rupiah.format(item.price)} / {item.unit}</small>
                  </div>
                  <span className={`status status-${item.status.toLowerCase()}`}>
                    {submissionLabels[item.status]}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted-note">
              Belum ada harga dikirim. <Link href="/kirim-harga" className="text-link">Kirim satu →</Link>
            </p>
          )}
        </section>

        <section className="panel">
          <h2>Keamanan</h2>
          <ul className="panel-list">
            <li>
              <span>Email terverifikasi</span>
              <span>{security.verified ? "Ya" : "Belum"}</span>
            </li>
            <li>
              <span>Autentikasi dua langkah</span>
              <span>{twoFactor ? <span className="badge">Aktif</span> : "Nonaktif"}</span>
            </li>
          </ul>
          {!security.verified ? (
            <Link href="/verifikasi" className="button-secondary panel-action">
              Kirim ulang verifikasi
            </Link>
          ) : null}
          {!twoFactor ? (
            <button type="button" className="button compact-button" onClick={() => void startSetup()}>
              Pasang authenticator
            </button>
          ) : (
            <div className="panel-stack">
              <div className="field">
                <label htmlFor="disable-code">Kode authenticator</label>
                <input
                  id="disable-code"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  inputMode="numeric"
                />
              </div>
              <div className="field">
                <label htmlFor="disable-password">Password</label>
                <input
                  id="disable-password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </div>
              <button
                type="button"
                className="danger-button"
                onClick={() =>
                  void act("/api/auth/2fa/disable", { code, password }, () => {
                    setTwoFactor(false);
                    router.push("/masuk");
                    router.refresh();
                  })
                }
              >
                Lepaskan 2FA
              </button>
            </div>
          )}

          {setup ? (
            <div className="setup-box">
              <p>Pindai URI ini di aplikasi authenticator:</p>
              <code>{setup.uri}</code>
              <p>Atau masukkan secret manual:</p>
              <code>{setup.secret}</code>
              <p>Simpan kode cadangan ini di tempat aman:</p>
              <code className="code-block">{setup.codes.join("\n")}</code>
              <div className="field">
                <label htmlFor="enable-code">Kode dari authenticator</label>
                <input
                  id="enable-code"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  inputMode="numeric"
                />
              </div>
              <button
                type="button"
                className="button compact-button"
                onClick={() =>
                  void act("/api/auth/2fa/enable", { code }, () => {
                    setTwoFactor(true);
                    setSetup(null);
                  })
                }
              >
                Aktifkan 2FA
              </button>
            </div>
          ) : null}
        </section>

        <section className="panel">
          <h2>Sesi aktif</h2>
          <ul className="panel-list">
            {sessions.map((item) => (
              <li key={item.id}>
                <span>{item.label}{item.current ? " (ini)" : ""}</span>
                <span>
                  {item.ip ?? "-"}
                  {!item.current ? (
                    <button
                      type="button"
                      className="text-button"
                      onClick={async () => {
                        await api(`/api/sessions/${item.id}`, "DELETE");
                        await refreshSessions();
                      }}
                    >
                      cabut
                    </button>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="danger-button panel-action"
            onClick={async () => {
              const response = await api("/api/sessions", "DELETE");
              setOk(response.ok);
              setMessage(response.ok ? "Sesi lain dicabut." : "Gagal mencabut sesi.");
              await refreshSessions();
            }}
          >
            Cabut semua sesi lain
          </button>
        </section>

        <section className="panel">
          <h2>Aktivitas terakhir</h2>
          <ul className="panel-list">
            {logs.map((item) => (
              <li key={item.id}>
                <span>{item.action.replaceAll("_", " ").toLowerCase()}</span>
                <span>{new Date(item.createdAt).toLocaleString("id-ID")}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
