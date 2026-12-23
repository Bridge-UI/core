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
 * Returns the timestamp of `date` (`Date`, Day.js, Luxon and Moment all
 * convert to epoch milliseconds), or `null` when it has none.
 */
function toTimestamp(date: unknown): null | number {
  const timestamp = Number(date);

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
 * source adapter.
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

      return remember(`${name}|${zone}|${left}|${right}`, () => {
        return compare(a, b, timeZone);
      });
    };
  }

  const calendarDays = new Map<string, TDate[]>();

  if (isFunction(adapter.getCalendarDays)) {
    const getCalendarDays = adapter.getCalendarDays.bind(adapter);

    overrides.getCalendarDays = (view, startOfWeek, timeZone) => {
      const timestamp = toTimestamp(view);

      if (timestamp === null) {
        return getCalendarDays(view, startOfWeek, timeZone);
      }

      const zone = timeZone ?? defaultTimeZone;
      const key = `${zone}|${startOfWeek}|${timestamp}`;
      const cached = calendarDays.get(key);

      if (!isNil(cached)) {
        return [...cached];
      }

      const days = getCalendarDays(view, startOfWeek, timeZone);

      if (calendarDays.size >= CALENDAR_DAYS_CACHE_SIZE) {
        calendarDays.clear();
      }

      calendarDays.set(key, days);

      return [...days];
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

  // A proxy keeps every other member of the adapter, own or inherited.
  const wrapper = new Proxy(adapter, {
    get(target, property, receiver) {
      if (Object.hasOwn(overrides, property)) {
        return overrides[property as keyof DateAdapter<TDate>];
      }

      const member = Reflect.get(target, property, receiver);

      if (isFunction(member)) {
        return member.bind(target);
      }

      return member;
    },
  });

  cachedAdapters.set(adapter, wrapper as DateAdapter<unknown>);

  return wrapper;
}
