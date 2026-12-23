// ** External Imports
import { describe, expect, test, vi } from "vitest";

// ** Local Imports
import { createNativeDateAdapter, type DateAdapter } from "@/Adapters/date";
import { withDateAdapterCache } from "@/Adapters/dateCache";

describe("withDateAdapterCache", () => {
  test("it should return the same wrapper for the same adapter", () => {
    const adapter = createNativeDateAdapter();

    expect(withDateAdapterCache(adapter)).toBe(withDateAdapterCache(adapter));
  });

  test("it should read each instant once per zone", () => {
    const adapter = createNativeDateAdapter();
    const getYear = vi.spyOn(adapter, "getYear");
    const cached = withDateAdapterCache(adapter);
    const date = new Date("2024-01-15T02:00:00.000Z");

    for (let read = 0; read < 10; read += 1) {
      cached.getYear(date, "Asia/Tokyo");
      cached.getYear(new Date(date), "Asia/Tokyo");
    }

    expect(getYear).toHaveBeenCalledTimes(1);
  });

  test("it should keep the reads of one instant apart by zone", () => {
    const cached = withDateAdapterCache(createNativeDateAdapter());
    const date = new Date("2024-01-15T02:00:00.000Z");

    expect(cached.getDate(date, "Asia/Tokyo")).toBe(15);
    expect(cached.getHours(date, "Asia/Tokyo")).toBe(11);
    expect(cached.getDate(date, "America/Sao_Paulo")).toBe(14);
    expect(cached.getHours(date, "America/Sao_Paulo")).toBe(23);
  });

  test("it should drop the cached reads when the default zone changes", () => {
    const cached = withDateAdapterCache(createNativeDateAdapter());
    const date = new Date("2024-01-15T02:00:00.000Z");

    cached.setTimeZone?.("Asia/Tokyo");
    expect(cached.getDate(date)).toBe(15);
    cached.setTimeZone?.("America/Sao_Paulo");
    expect(cached.getDate(date)).toBe(14);
  });

  test("it should cache comparisons by both instants", () => {
    const adapter = createNativeDateAdapter();
    const isSameDay = vi.spyOn(adapter, "isSameDay");
    const cached = withDateAdapterCache(adapter);
    const morning = new Date("2024-01-15T10:00:00.000Z");
    const evening = new Date("2024-01-15T20:00:00.000Z");
    const nextDay = new Date("2024-01-16T10:00:00.000Z");

    expect(cached.isSameDay(morning, evening, "UTC")).toBe(true);
    expect(cached.isSameDay(morning, evening, "UTC")).toBe(true);
    expect(cached.isSameDay(morning, nextDay, "UTC")).toBe(false);
    expect(isSameDay).toHaveBeenCalledTimes(2);
  });

  test("it should skip the cache for invalid dates", () => {
    const adapter = createNativeDateAdapter();
    const getYear = vi.spyOn(adapter, "getYear");
    const cached = withDateAdapterCache(adapter);
    const invalid = new Date(Number.NaN);

    cached.getYear(invalid);
    cached.getYear(invalid);

    expect(getYear).toHaveBeenCalledTimes(2);
  });

  test("it should keep the methods of class adapters", () => {
    class ClassAdapter {
      private readonly offset = 1;

      getYear(date: Date) {
        return date.getUTCFullYear() + this.offset;
      }

      getMonthNames() {
        return ["January"];
      }
    }

    const cached = withDateAdapterCache(
      new ClassAdapter() as unknown as ReturnType<
        typeof createNativeDateAdapter
      >,
    );

    expect(cached.getMonthNames()).toEqual(["January"]);
    expect(cached.getYear(new Date("2024-01-15T02:00:00.000Z"))).toBe(2025);
  });
  test("it should skip the cache for dates that are not native", () => {
    const adapter = createNativeDateAdapter();
    const getHours = vi.fn((date: { hour: number }) => date.hour);
    const cached = withDateAdapterCache({
      ...adapter,
      getHours,
    } as unknown as DateAdapter<{ hour: number }>);
    const tokyo = { hour: 11, valueOf: () => 0 };
    const saoPaulo = { hour: 23, valueOf: () => 0 };

    expect(cached.getHours(tokyo, "UTC")).toBe(11);
    expect(cached.getHours(saoPaulo, "UTC")).toBe(23);
  });

  test("it should not read the timestamp of dates that are not native", () => {
    const adapter = createNativeDateAdapter();
    const cached = withDateAdapterCache({
      ...adapter,
      getYear: () => 2024,
    } as unknown as DateAdapter<object>);
    const plainDate = {
      valueOf() {
        throw new TypeError("no valueOf");
      },
    };

    expect(cached.getYear(plainDate, "UTC")).toBe(2024);
  });

  test("it should skip the cache until the default zone is known", () => {
    const adapter = createNativeDateAdapter();
    const cached = withDateAdapterCache(adapter);
    const date = new Date("2024-01-15T02:00:00.000Z");

    adapter.setTimeZone?.("Asia/Tokyo");
    expect(cached.getDate(date)).toBe(15);
    adapter.setTimeZone?.("America/Sao_Paulo");
    expect(cached.getDate(date)).toBe(14);
  });

  test("it should return fresh days from a cached month grid", () => {
    const cached = withDateAdapterCache(createNativeDateAdapter());
    const view = new Date("2024-01-15T12:00:00.000Z");
    const first = cached.getCalendarDays(view, 0, "UTC");

    first[0]?.setUTCFullYear(1999);

    const second = cached.getCalendarDays(view, 0, "UTC");

    expect(second).toHaveLength(first.length);
    expect(second[0]).not.toBe(first[0]);
    expect(second[0]?.getUTCFullYear()).toBe(2023);
  });

  test("it should wrap frozen adapters", () => {
    const cached = withDateAdapterCache(
      Object.freeze(createNativeDateAdapter()),
    );
    const date = new Date("2024-01-15T02:00:00.000Z");

    expect(cached.getYear(date, "UTC")).toBe(2024);
    expect(cached.getMonthNames()).toHaveLength(12);
  });

  test("it should read the private fields of class adapters", () => {
    class PrivateAdapter {
      #zone = "UTC";

      get zone() {
        return this.#zone;
      }

      getYear(date: Date) {
        return Number(this.#zone === "UTC") + date.getUTCFullYear();
      }
    }

    const cached = withDateAdapterCache(
      new PrivateAdapter() as unknown as DateAdapter<Date> & { zone: string },
    ) as DateAdapter<Date> & { zone: string };

    expect(cached.zone).toBe("UTC");
    expect(cached.getYear(new Date("2024-01-15T02:00:00.000Z"))).toBe(2025);
  });
});
