// ** External Imports
import { describe, expect, test } from "vitest";

// ** Local Imports
import { createNativeDateAdapter } from "@/Adapters/date";
import {
  CALENDAR_YEAR_PAGE_SIZE,
  applyDateSelection,
  calendarPanelViewFromGranularity,
  canPreviewCalendarRange,
  clampCalendarPanelView,
  createCalendarWheelNavigator,
  dateFromYear,
  dateFromYearMonth,
  formatDatePickerModel,
  getCalendarNavigationMessage,
  getCalendarYearPageStart,
  isCalendarMonthPanelHidden,
  isCalendarPanelDateDisabled,
  isCalendarYearPanelHidden,
  isDateDisabled,
  isDateInRangePreview,
  isDateSelected,
  normalizeCalendarWheelDelta,
  normalizeDateToGranularity,
  resolveCalendarDayInteractionState,
  resolveCalendarFocusDate,
  resolveCalendarMonthSelection,
  resolveCalendarNavigation,
  resolveCalendarPanelCell,
  resolveCalendarPanelView,
  resolveCalendarYearSelection,
  resolveDatePickerMode,
  resolveStartOfWeek,
  sortDateRangeValue,
} from "@/Domain/date";

const adapter = createNativeDateAdapter();

describe("resolveDatePickerMode", () => {
  test("it should default to single", () => {
    expect(resolveDatePickerMode()).toBe("single");
  });

  test("it should prefer range over multiple", () => {
    expect(resolveDatePickerMode({ range: true, multiple: true })).toBe(
      "range",
    );
  });
});

describe("applyDateSelection", () => {
  test("it should replace single values", () => {
    const next = adapter.parse("2021-05-21")!;

    expect(
      applyDateSelection({
        next,
        adapter,
        mode: "single",
        value: adapter.parse("2021-01-01"),
      }),
    ).toBe(next);
  });

  test("it should toggle multiple values", () => {
    const first = adapter.parse("2021-05-21")!;
    const second = adapter.parse("2021-05-22")!;

    const withFirst = applyDateSelection({
      adapter,
      next: first,
      value: null,
      mode: "multiple",
    });

    expect(withFirst).toEqual([first]);

    const withBoth = applyDateSelection({
      adapter,
      next: second,
      mode: "multiple",
      value: withFirst,
    });

    expect(withBoth).toEqual([first, second]);

    const withoutFirst = applyDateSelection({
      adapter,
      next: first,
      value: withBoth,
      mode: "multiple",
    });

    expect(withoutFirst).toEqual([second]);
  });

  test("it should build and restart ranges", () => {
    const start = adapter.parse("2021-05-10")!;
    const end = adapter.parse("2021-05-20")!;
    const restart = adapter.parse("2021-06-01")!;

    const incomplete = applyDateSelection({
      adapter,
      next: start,
      value: null,
      mode: "range",
    });

    expect(incomplete).toEqual([start, start]);

    const complete = applyDateSelection({
      adapter,
      next: end,
      mode: "range",
      value: incomplete,
    });

    expect(complete).toEqual([start, end]);

    const nextRange = applyDateSelection({
      adapter,
      mode: "range",
      next: restart,
      value: complete,
    });

    expect(nextRange).toEqual([restart, restart]);
  });

  test("it should commit month-start dates at month granularity", () => {
    const midMonth = adapter.parse("2021-05-21")!;

    expect(
      applyDateSelection({
        adapter,
        value: null,
        next: midMonth,
        mode: "single",
        granularity: "month",
      }),
    ).toEqual(adapter.parse("2021-05-01"));
  });
});

describe("isDateDisabled / isDateSelected", () => {
  const day = adapter.parse("2021-05-21")!;

  test("it should respect min and max dates", () => {
    expect(
      isDateDisabled(day, {
        adapter,
        minDate: adapter.parse("2021-05-22")!,
      }),
    ).toBe(true);

    expect(
      isDateDisabled(day, {
        adapter,
        maxDate: adapter.parse("2021-05-20")!,
      }),
    ).toBe(true);
  });

  test("it should match disableDates lists", () => {
    expect(
      isDateDisabled(day, {
        adapter,
        disableDates: [day],
      }),
    ).toBe(true);
  });

  test("it should detect selected days", () => {
    expect(
      isDateSelected({
        adapter,
        date: day,
        value: day,
        mode: "single",
      }),
    ).toBe(true);

    expect(
      isDateSelected({
        adapter,
        date: day,
        mode: "range",
        value: [adapter.parse("2021-05-10")!, adapter.parse("2021-05-25")!],
      }),
    ).toBe(true);
  });

  test("it should compare min and max at month granularity", () => {
    const march = adapter.parse("2021-03-20")!;

    expect(
      isDateDisabled(march, {
        adapter,
        granularity: "month",
        maxDate: adapter.parse("2021-03-15")!,
      }),
    ).toBe(false);

    expect(
      isDateDisabled(adapter.parse("2021-04-01")!, {
        adapter,
        granularity: "month",
        maxDate: adapter.parse("2021-03-15")!,
      }),
    ).toBe(true);
  });

  test("it should select a whole month from a mid-month value", () => {
    expect(
      isDateSelected({
        adapter,
        mode: "single",
        granularity: "month",
        date: adapter.parse("2021-05-01")!,
        value: adapter.parse("2021-05-21")!,
      }),
    ).toBe(true);
  });
});

describe("sortDateRangeValue / resolveStartOfWeek", () => {
  test("it should sort inverted ranges", () => {
    const start = adapter.parse("2021-05-20")!;
    const end = adapter.parse("2021-05-10")!;

    expect(sortDateRangeValue([start, end], adapter)).toEqual([end, start]);
  });

  test("it should normalize start of week", () => {
    expect(resolveStartOfWeek(7)).toBe(0);
    expect(resolveStartOfWeek(-1)).toBe(6);
  });
});

describe("resolveCalendarDayInteractionState / isDateInRangePreview", () => {
  test("it should resolve interaction priority", () => {
    expect(
      resolveCalendarDayInteractionState({
        disabled: true,
        selected: true,
      }),
    ).toBe("disabled");

    expect(
      resolveCalendarDayInteractionState({
        readOnly: true,
        selected: true,
      }),
    ).toBe("disabled");

    expect(
      resolveCalendarDayInteractionState({
        selected: true,
      }),
    ).toBe("selected");

    expect(resolveCalendarDayInteractionState()).toBe("base");
  });

  test("it should preview days between anchor and hover in an incomplete range", () => {
    const start = adapter.parse("2021-05-10")!;
    const mid = adapter.parse("2021-05-15")!;
    const previewDate = adapter.parse("2021-05-20")!;
    const outside = adapter.parse("2021-05-25")!;

    expect(
      isDateInRangePreview({
        adapter,
        date: mid,
        previewDate,
        value: [start, start],
      }),
    ).toBe(true);

    expect(
      isDateInRangePreview({
        adapter,
        previewDate,
        date: outside,
        value: [start, start],
      }),
    ).toBe(false);

    expect(
      isDateInRangePreview({
        adapter,
        date: mid,
        previewDate,
        value: [start, previewDate],
      }),
    ).toBe(false);
  });
});

describe("calendar granularity", () => {
  test("it should map granularity to the commit panel", () => {
    expect(calendarPanelViewFromGranularity("day")).toBe("date");
    expect(calendarPanelViewFromGranularity("month")).toBe("month");
    expect(calendarPanelViewFromGranularity("year")).toBe("year");
  });

  test("it should clamp views deeper than granularity", () => {
    expect(clampCalendarPanelView("date", "month")).toBe("month");
    expect(clampCalendarPanelView("month", "year")).toBe("year");
    expect(clampCalendarPanelView("year", "month")).toBe("year");
  });

  test("it should keep the commit panel visible when hide flags match granularity", () => {
    expect(
      resolveCalendarPanelView({
        view: "month",
        hideMonths: true,
        granularity: "month",
      }),
    ).toBe("month");

    expect(
      resolveCalendarPanelView({
        view: "year",
        hideYears: true,
        granularity: "year",
      }),
    ).toBe("year");

    expect(isCalendarMonthPanelHidden({ hideMonths: true })).toBe(true);
    expect(
      isCalendarMonthPanelHidden({
        hideMonths: true,
        granularity: "month",
      }),
    ).toBe(false);
    expect(
      isCalendarYearPanelHidden({
        hideYears: true,
        granularity: "year",
      }),
    ).toBe(false);
  });

  test("it should normalize dates on commit", () => {
    const mid = adapter.parse("2021-05-21")!;

    expect(normalizeDateToGranularity(mid, "month", adapter)).toEqual(
      adapter.parse("2021-05-01"),
    );
    expect(normalizeDateToGranularity(mid, "year", adapter)).toEqual(
      adapter.parse("2021-01-01"),
    );
    expect(dateFromYearMonth({ adapter, month: 4, year: 2021 })).toEqual(
      adapter.parse("2021-05-01"),
    );
    expect(dateFromYear({ adapter, year: 2021 })).toEqual(
      adapter.parse("2021-01-01"),
    );
  });

  test("it should format picker models at month and year granularity", () => {
    const may = adapter.parse("2021-05-21")!;

    adapter.setLocale?.("en-US");
    expect(formatDatePickerModel(may, adapter, undefined, "month")).toBe(
      "May 2021",
    );
    expect(formatDatePickerModel(may, adapter, undefined, "year")).toBe("2021");
    expect(
      formatDatePickerModel(
        [adapter.parse("2021-05-01")!, adapter.parse("2021-09-01")!],
        adapter,
        undefined,
        "month",
      ),
    ).toMatch(/May 2021.+Sep(tember)? 2021/);
  });
});

describe("getCalendarYearPageStart", () => {
  test("it should center the year in the page", () => {
    expect(getCalendarYearPageStart(2024)).toBe(
      2024 - Math.floor(CALENDAR_YEAR_PAGE_SIZE / 2),
    );
  });

  test("it should never start before year 1", () => {
    expect(getCalendarYearPageStart(3)).toBe(1);
  });
});

describe("resolveCalendarFocusDate", () => {
  test("it should use the first selected date", () => {
    const first = adapter.parse("2021-05-21")!;
    const second = adapter.parse("2021-06-01")!;

    expect(resolveCalendarFocusDate(first, adapter)).toBe(first);
    expect(resolveCalendarFocusDate([first, second], adapter)).toBe(first);
  });

  test("it should fall back to now for empty models", () => {
    expect(resolveCalendarFocusDate(null, adapter)).toBeInstanceOf(Date);
    expect(resolveCalendarFocusDate([], adapter)).toBeInstanceOf(Date);
  });
});

describe("resolveCalendarNavigation", () => {
  const viewDate = adapter.parse("2021-05-01")!;

  test("it should page years in the year view", () => {
    expect(
      resolveCalendarNavigation({
        adapter,
        viewDate,
        view: "year",
        direction: 1,
        yearPageStart: 2010,
      }),
    ).toEqual({ type: "yearPage", yearPageStart: 2025 });
    expect(
      resolveCalendarNavigation({
        adapter,
        viewDate,
        view: "year",
        direction: -1,
        yearPageStart: 10,
      }),
    ).toEqual({ type: "yearPage", yearPageStart: 1 });
  });

  test("it should move one year in the month view", () => {
    const navigation = resolveCalendarNavigation({
      adapter,
      viewDate,
      view: "month",
      direction: -1,
      yearPageStart: 2010,
    });

    expect(navigation.type).toBe("viewDate");
    expect(
      navigation.type === "viewDate" && adapter.getYear(navigation.viewDate),
    ).toBe(2020);
  });

  test("it should move one month in the date view", () => {
    const navigation = resolveCalendarNavigation({
      adapter,
      viewDate,
      view: "date",
      direction: 1,
      yearPageStart: 2010,
    });

    expect(
      navigation.type === "viewDate" && adapter.getMonth(navigation.viewDate),
    ).toBe(5);
  });
});

describe("getCalendarNavigationMessage", () => {
  test("it should name the step of each view", () => {
    expect(getCalendarNavigationMessage("year", -1)).toBe("Previous years");
    expect(getCalendarNavigationMessage("year", 1)).toBe("Next years");
    expect(getCalendarNavigationMessage("month", -1)).toBe("Previous year");
    expect(getCalendarNavigationMessage("month", 1)).toBe("Next year");
    expect(getCalendarNavigationMessage("date", -1)).toBe("Previous month");
    expect(getCalendarNavigationMessage("date", 1)).toBe("Next month");
  });
});

describe("resolveCalendarYearSelection / resolveCalendarMonthSelection", () => {
  const viewDate = adapter.parse("2021-05-01")!;

  test("it should commit the year on year granularity", () => {
    const selection = resolveCalendarYearSelection({
      adapter,
      viewDate,
      year: 2030,
      granularity: "year",
    });

    expect(selection.type).toBe("commit");
    expect(adapter.getYear(selection.viewDate)).toBe(2030);
    expect(
      selection.type === "commit" && adapter.getMonth(selection.date),
    ).toBe(0);
  });

  test("it should open the month panel after a year pick", () => {
    expect(
      resolveCalendarYearSelection({ adapter, viewDate, year: 2030 }),
    ).toMatchObject({ type: "view", view: "month" });
  });

  test("it should skip hidden months after a year pick", () => {
    expect(
      resolveCalendarYearSelection({
        adapter,
        viewDate,
        year: 2030,
        hideMonths: true,
      }),
    ).toMatchObject({ type: "view", view: "date" });
  });

  test("it should commit the month on month granularity", () => {
    const selection = resolveCalendarMonthSelection({
      adapter,
      viewDate,
      month: 8,
      granularity: "month",
    });

    expect(selection.type).toBe("commit");
    expect(
      selection.type === "commit" && adapter.getMonth(selection.date),
    ).toBe(8);
  });

  test("it should open the date panel after a month pick", () => {
    expect(
      resolveCalendarMonthSelection({ adapter, viewDate, month: 8 }),
    ).toMatchObject({ type: "view", view: "date" });
  });
});

describe("normalizeCalendarWheelDelta", () => {
  test("it should use the dominant axis", () => {
    const vertical = { deltaX: 4, deltaY: -30, deltaMode: 0 };
    const horizontal = { deltaX: 40, deltaY: 10, deltaMode: 0 };

    expect(normalizeCalendarWheelDelta(vertical)).toBe(-30);
    expect(normalizeCalendarWheelDelta(horizontal)).toBe(40);
  });

  test("it should convert line and page deltas to pixels", () => {
    const line = { deltaX: 0, deltaY: 3, deltaMode: 1 };
    const page = { deltaX: 0, deltaY: -1, deltaMode: 2 };

    expect(normalizeCalendarWheelDelta(line)).toBe(48);
    expect(normalizeCalendarWheelDelta(page)).toBe(-400);
  });
});

describe("createCalendarWheelNavigator", () => {
  const wheel = (deltaY: number) => {
    return { deltaY, deltaX: 0, deltaMode: 0 };
  };

  const createNavigator = () => {
    let time = 1000;

    const step = createCalendarWheelNavigator({ now: () => time });

    const advance = (ms: number) => {
      time += ms;
    };

    return { step, advance };
  };

  test("it should step once the threshold is reached", () => {
    const { step, advance } = createNavigator();

    expect(step(wheel(30))).toBe(0);

    advance(16);

    expect(step(wheel(30))).toBe(1);
  });

  test("it should step backwards on negative deltas", () => {
    const { step } = createNavigator();

    expect(step(wheel(-100))).toBe(-1);
  });

  test("it should ignore wheel input during the cooldown", () => {
    const { step, advance } = createNavigator();

    expect(step(wheel(100))).toBe(1);

    advance(100);

    expect(step(wheel(100))).toBe(0);

    advance(200);

    expect(step(wheel(100))).toBe(1);
  });

  test("it should discard a partial gesture after a pause", () => {
    const { step, advance } = createNavigator();

    expect(step(wheel(40))).toBe(0);

    advance(300);

    expect(step(wheel(40))).toBe(0);
  });

  test("it should restart accumulation when the direction reverses", () => {
    const { step, advance } = createNavigator();

    expect(step(wheel(40))).toBe(0);

    advance(16);

    expect(step(wheel(-40))).toBe(0);
  });

  test("it should ignore zero deltas", () => {
    const { step, advance } = createNavigator();

    expect(step(wheel(40))).toBe(0);

    advance(16);

    expect(step(wheel(0))).toBe(0);
    expect(step(wheel(10))).toBe(1);
  });
});

describe("isCalendarPanelDateDisabled", () => {
  const date = dateFromYearMonth({ adapter, month: 4, year: 2021 });
  const may = { date, month: 4, year: 2021 };

  test("it should ignore disableDates and disableYears when months only navigate", () => {
    const options = {
      adapter,
      disableDates: date,
      disableYears: [2021],
      mode: "single" as const,
      granularity: "month" as const,
    };

    expect(isCalendarPanelDateDisabled(may, options)).toBe(false);
    expect(
      isCalendarPanelDateDisabled(may, { ...options, selection: null }),
    ).toBe(true);
  });

  test("it should apply the bounds and lists of each panel", () => {
    const base = { adapter, mode: "single" as const };
    const june = dateFromYearMonth({ adapter, month: 5, year: 2021 });
    const nextYear = dateFromYear({ adapter, year: 2022 });

    expect(
      isCalendarPanelDateDisabled(may, {
        ...base,
        minDate: june,
        granularity: "month",
      }),
    ).toBe(true);
    expect(
      isCalendarPanelDateDisabled(may, {
        ...base,
        disableMonths: [4],
        granularity: "month",
      }),
    ).toBe(true);
    expect(
      isCalendarPanelDateDisabled(may, {
        ...base,
        minDate: june,
        granularity: "year",
      }),
    ).toBe(false);
    expect(
      isCalendarPanelDateDisabled(may, {
        ...base,
        minDate: nextYear,
        granularity: "year",
      }),
    ).toBe(true);
  });
});

describe("resolveCalendarPanelCell", () => {
  const year = {
    month: 0,
    year: 2021,
    date: dateFromYear({ adapter, year: 2021 }),
  };
  const base = {
    adapter,
    mode: "single" as const,
    granularity: "year" as const,
  };

  test("it should select the tile of value when the panel only navigates", () => {
    expect(resolveCalendarPanelCell(year, base).selected).toBe(false);
    expect(resolveCalendarPanelCell(year, { ...base, value: 2021 })).toEqual({
      preview: false,
      selected: true,
      disabled: false,
      state: "selected",
    });
  });

  test("it should read the year of the tile below 100, not the one of its date", () => {
    const tile = {
      year: 60,
      month: 0,
      date: dateFromYear({ adapter, year: 60 }),
    };
    const cell = resolveCalendarPanelCell(tile, {
      ...base,
      value: 60,
      minDate: new Date(1950, 0, 1),
    });

    expect(cell.selected).toBe(true);
    expect(cell.disabled).toBe(true);
  });

  test("it should prefer the selection to value when the panel commits", () => {
    const cell = resolveCalendarPanelCell(year, {
      ...base,
      value: 2021,
      selection: null,
    });

    expect(cell.selected).toBe(false);
  });

  test("it should disable read-only tiles", () => {
    const cell = resolveCalendarPanelCell(year, { ...base, readOnly: true });

    expect(cell.disabled).toBe(true);
    expect(cell.state).toBe("disabled");
  });

  test("it should preview the range up to the hovered tile", () => {
    const start = dateFromYear({ adapter, year: 2020 });
    const cell = resolveCalendarPanelCell(year, {
      ...base,
      mode: "range",
      selection: [start, start],
      previewDate: dateFromYear({ adapter, year: 2022 }),
    });

    expect(cell.preview).toBe(true);
  });
});

describe("canPreviewCalendarRange", () => {
  test("it should preview only while the range waits for its end", () => {
    const start = dateFromYearMonth({ adapter, month: 0, year: 2021 });
    const end = dateFromYearMonth({ adapter, month: 5, year: 2021 });
    const base = { adapter, mode: "range" as const };

    expect(canPreviewCalendarRange(base)).toBe(false);
    expect(canPreviewCalendarRange({ ...base, value: [start, end] })).toBe(
      false,
    );
    expect(canPreviewCalendarRange({ ...base, value: [start, start] })).toBe(
      true,
    );
    expect(
      canPreviewCalendarRange({
        ...base,
        granularity: "year",
        value: [start, end],
      }),
    ).toBe(true);
  });
});
