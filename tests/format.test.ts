import { describe, expect, it } from "vitest";
import { formatDate, formatNumber, formatPrice, relativeTime } from "@/lib/format";

describe("format tampilan", () => {
  it("memformat rupiah tanpa spasi", () => {
    expect(formatPrice(12500)).toBe("Rp12.500");
  });

  it("memformat angka dengan titik ribuan", () => {
    expect(formatNumber(1234567)).toBe("1.234.567");
  });

  it("memformat tanggal Indonesia", () => {
    expect(formatDate("2026-11-30T00:00:00.000Z")).toMatch(/30 Nov 2026/);
  });

  it("menampilkan waktu relatif", () => {
    const now = new Date("2026-11-30T12:00:00.000Z").getTime();
    expect(relativeTime("2026-11-30T11:59:30.000Z", now)).toBe("baru saja");
    expect(relativeTime("2026-11-30T11:00:00.000Z", now)).toBe("1 jam lalu");
    expect(relativeTime("2026-11-27T12:00:00.000Z", now)).toBe("3 hari lalu");
  });
});
