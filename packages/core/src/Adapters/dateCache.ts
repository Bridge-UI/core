// ** External Imports
import { isFunction, isNil } from "es-toolkit/compat";

// ** Local Imports
import type { DateAdapter } from "@/Adapters/date";

/**
 * Most month grids kept by one cached adapter before they are cleared.
 */
const CALENDAR_DAYS_CACHE_SIZE = 50;

/**
 * Most results kept by one cached adapter before its cache is cleared.
 */
const DATE_ADAPTER_CACHE_SIZE = 5000;

/**
 * Adapter reads that depend only on the instant and the time zone.
 */
const cachedReads = [
  "getDay",
  "getDate",
  "getYear",
  "getHours",
  "getMonth",
  "getMinutes",
  "getSeconds",
] as const;

/**
 * Adapter comparisons that depend only on both instants and the time zone.
 */
const cachedComparisons = [
  "isAfter",
  "isBefore",
  "isSameDay",
  "isSameTime",
  "isSameYear",
  "isSameMonth",
] as const;

/**
 * Cached wrappers by source adapter, so every caller shares one cache.
 */
const cachedAdapters = new WeakMap<object, DateAdapter<unknown>>();

/**
 * Returns the timestamp of `date` when it is a valid native `Date`, or `null`
 * otherwise. Only native dates are cached: they carry no zone of their own,
 * so the instant and the resolved zone decide every read. Zoned objects
 * (Luxon, Day.js `.tz()`, Temporal) are passed through.
 */
function toTimestamp(date: unknown): null | number {
  if (!(date instanceof Date)) {
    return null;
  }

  const timestamp = date.getTime();

  if (Number.isNaN(timestamp)) {
    return null;
  }

  return timestamp;
}

/**
 * Wraps `adapter` so the reads, comparisons and month grids calendars repeat
 * on every render (`getYear`, `getDate`, `isBefore`, `isSameDay`,
 * `getCalendarDays`, …) are computed once per instant and time zone. Zone
 * conversion is slow in every date library, and a calendar reads each
 * visible day many times.
 *
 * Returns the same wrapper for the same adapter. The default zone is tracked
 * through the wrapper's `setTimeZone`, so set it on the wrapper, not on the
 * source adapter. Until it is set, reads without a `timeZone` argument are not
 * cached, since the zone the source adapter uses is unknown.
 */
export function withDateAdapterCache<TDate>(
  adapter: DateAdapter<TDate>,
): DateAdapter<TDate> {
  const existing = cachedAdapters.get(adapter);

  if (!isNil(existing)) {
    return existing as DateAdapter<TDate>;
  }

  const cache = new Map<string, number | boolean>();
  let defaultTimeZone: string | undefined;

  const remember = <TValue extends number | boolean>(
    key: string,
    compute: () => TValue,
  ): TValue => {
    if (cache.has(key)) {
      return cache.get(key) as TValue;
    }

    const value = compute();

    if (cache.size >= DATE_ADAPTER_CACHE_SIZE) {
      cache.clear();
    }

    cache.set(key, value);

    return value;
  };

  const overrides: Partial<DateAdapter<TDate>> = {};

  for (const name of cachedReads) {
    if (!isFunction(adapter[name])) {
      continue;
    }

    const read = adapter[name].bind(adapter);

    overrides[name] = (date: TDate, timeZone?: string) => {
      const timestamp = toTimestamp(date);

      if (timestamp === null) {
        return read(date, timeZone);
      }

      const zone = timeZone ?? defaultTimeZone;

      if (isNil(zone)) {
        return read(date, timeZone);
      }

      return remember(`${name}|${zone}|${timestamp}`, () => {
        return read(date, timeZone);
      });
    };
  }

  for (const name of cachedComparisons) {
    if (!isFunction(adapter[name])) {
      continue;
    }

    const compare = adapter[name].bind(adapter);

    overrides[name] = (a: TDate, b: TDate, timeZone?: string) => {
      const left = toTimestamp(a);
      const right = toTimestamp(b);

      if (left === null || right === null) {
        return compare(a, b, timeZone);
      }

      const zone = timeZone ?? defaultTimeZone;

      if (isNil(zone)) {
        return compare(a, b, timeZone);
      }

      return remember(`${name}|${zone}|${left}|${right}`, () => {
        return compare(a, b, timeZone);
      });
    };
  }

  const calendarDays = new Map<string, number[]>();

  if (isFunction(adapter.getCalendarDays)) {
    const getCalendarDays = adapter.getCalendarDays.bind(adapter);

    overrides.getCalendarDays = (view, startOfWeek, timeZone) => {
      const timestamp = toTimestamp(view);

      if (timestamp === null) {
        return getCalendarDays(view, startOfWeek, timeZone);
      }

      const zone = timeZone ?? defaultTimeZone;

      if (isNil(zone)) {
        return getCalendarDays(view, startOfWeek, timeZone);
      }

      const key = `${zone}|${startOfWeek}|${timestamp}`;
      const cached = calendarDays.get(key);

      // Fresh dates on every call, so a caller mutating a day it received
      // doesn't change the grid of the next render.
      if (!isNil(cached)) {
        return cached.map((day) => {
          return new Date(day) as TDate;
        });
      }

      const days = getCalendarDays(view, startOfWeek, timeZone);
      const timestamps = days.map(toTimestamp);

      if (timestamps.some(isNil)) {
        return days;
      }

      if (calendarDays.size >= CALENDAR_DAYS_CACHE_SIZE) {
        calendarDays.clear();
      }

      calendarDays.set(key, timestamps as number[]);

      return days;
    };
  }

  if (isFunction(adapter.setTimeZone)) {
    const setTimeZone = adapter.setTimeZone.bind(adapter);

    overrides.setTimeZone = (next) => {
      if (next !== defaultTimeZone) {
        defaultTimeZone = next;
        cache.clear();
        calendarDays.clear();
      }

      setTimeZone(next);
    };
  }

  // The proxy target is an empty object inheriting from the adapter, so a
  // frozen adapter doesn't bind the trap to its read-only members. Members
  // are read with the adapter as `this`, which keeps `#private` fields
  // reachable from class getters and methods.
  const wrapper = new Proxy(Object.create(adapter) as DateAdapter<TDate>, {
    get(_target, property) {
      if (Object.hasOwn(overrides, property)) {
        return overrides[property as keyof DateAdapter<TDate>];
      }

      const member = Reflect.get(adapter, property, adapter);

      if (isFunction(member)) {
        return member.bind(adapter);
      }

      return member;
    },
  });

  cachedAdapters.set(adapter, wrapper as DateAdapter<unknown>);

  return wrapper;
}
