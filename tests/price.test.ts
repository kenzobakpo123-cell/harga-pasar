import { describe, expect, it } from "vitest";
import {
  average,
  formatChange,
  median,
  percentageChange,
  priceDirection,
  priceSpread,
  trendPoints,
} from "@/lib/price";

describe("statistik harga", () => {
  it("menghitung rata-rata dan median", () => {
    expect(average([100, 200, 300])).toBe(200);
    expect(average([])).toBeNull();
    expect(median([100, 200, 300, 400])).toBe(250);
    expect(median([])).toBeNull();
  });

  it("menghitung perubahan dengan satu desimal", () => {
    expect(percentageChange(110, 100)).toBe(10);
    expect(percentageChange(95, 100)).toBe(-5);
    expect(percentageChange(100, 0)).toBeNull();
    expect(priceDirection(110, 100)).toBe("up");
    expect(priceDirection(95, 100)).toBe("down");
    expect(priceDirection(100, 100)).toBe("flat");
  });

  it("menampilkan arah perubahan dalam bahasa Indonesia", () => {
    expect(formatChange(10)).toBe("+10,0%");
    expect(formatChange(-2.5)).toBe("−2,5%");
    expect(formatChange(0)).toBe("Stabil");
    expect(formatChange(null)).toBe("—");
  });

  it("menghitung selisih dan titik grafik", () => {
    expect(priceSpread([100, 150, 130])).toBe(50);
    expect(priceSpread([])).toBe(0);
    expect(trendPoints([])).toBe("");
    expect(trendPoints([100, 200], 100, 40)).toBe("0,34 100,6");
    expect(trendPoints([100, 100], 100, 40)).toBe("0,34 100,34");
  });
});
