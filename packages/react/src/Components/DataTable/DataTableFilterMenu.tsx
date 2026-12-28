// ** External Imports
import { isDate, isNumber } from "es-toolkit/compat";
import { useMemo, useRef, useState } from "react";

// ** Core Imports
import {
  flattenDataTableFilterOptionValues,
  getFieldOverlayControlSize,
  resolveFieldOverlay,
  setDataTableFilterDraftAll,
  toDataTableRangeDate,
  toggleDataTableFilterDraft,
  type DataTableColumnRange,
  type DataTableColumnRangeType,
  type DataTableFilterOption,
  type FieldOverlayMode,
} from "@bridge-ui/core/Domain";
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useResolveMessage } from "@/Adapters/I18n";
import { Button } from "@/Components/Button";
import { Checkbox } from "@/Components/Checkbox";
import { DataTableFilterOptions } from "@/Components/DataTable/DataTableFilterOptions";
import { DateField } from "@/Components/DateField";
import { FieldOverlay } from "@/Components/FieldOverlay";
import { ControlGroupReset } from "@/Components/FormControl/ControlGroupReset";
import { Icon } from "@/Components/Icon";
import { NumberField } from "@/Components/NumberField";
import { TextField } from "@/Components/TextField";
import { derived, useBreakpoint } from "@/Utils";

/**
 * Internal column filter overlay. Not part of the public API.
 */
export function DataTableFilterMenu({
  range,
  active,
  values,
  onApply,
  options,
  columnId,
  multiple,
  rangeValue,
  searchable,
  searchValue,
  overlay = "auto",
}: {
  active: boolean;
  columnId: string;
  multiple: boolean;
  onApply: (
    values: string[],
    query: string,
    range: DataTableColumnRange,
  ) => void;
  options: DataTableFilterOption[];
  overlay?: FieldOverlayMode;
  range?: DataTableColumnRangeType;
  rangeValue: DataTableColumnRange;
  searchable: boolean;
  searchValue: string;
  values: string[];
}) {
  const breakpoint = useBreakpoint();
  const [query, setQuery] = useState("");
  const [show, setShow] = useState(false);
  const resolveMessage = useResolveMessage();
  const [draft, setDraft] = useState<string[]>([]);
  const [rangeDraft, setRangeDraft] = useState<DataTableColumnRange>({});
  const triggerRef = useRef<HTMLButtonElement>(null);

  const rangeDates = useMemo(() => {
    return {
      to: toDataTableRangeDate(rangeDraft.to),
      from: toDataTableRangeDate(rangeDraft.from),
    };
  }, [rangeDraft]);

  const optionValues = derived(() => {
    return flattenDataTableFilterOptionValues(options);
  });

  const controlSize = derived(() => {
    return getFieldOverlayControlSize(
      resolveFieldOverlay(overlay, breakpoint.mobile),
    );
  });

  const allSelected = derived(() => {
    return (
      optionValues.length > 0 &&
      optionValues.every((value) => {
        return draft.includes(value);
      })
    );
  });

  const allIndeterminate = derived(() => {
    return (
      optionValues.some((value) => {
        return draft.includes(value);
      }) && !allSelected
    );
  });

  function syncDraft() {
    setQuery(searchValue);
    setDraft([...values]);
    setRangeDraft({ ...rangeValue });
  }

  function setRangeEnd(end: keyof DataTableColumnRange, value: unknown) {
    setRangeDraft((current) => {
      return {
        ...current,
        [end]: isDate(value) || isNumber(value) ? value : undefined,
      };
    });
  }

  function renderRangeField(end: keyof DataTableColumnRange) {
    const value = rangeDraft[end];
    const label = resolveMessage(end === "from" ? "From" : "To");

    if (range === "date") {
      return (
        <DateField
          clearable
          label={label}
          hideErrorMessage
          size={controlSize}
          value={rangeDates[end]}
          onChange={(next) => {
            setRangeEnd(end, next);
          }}
        />
      );
    }

    return (
      <NumberField
        label={label}
        hideErrorMessage
        size={controlSize}
        value={isNumber(value) ? value : null}
        onChange={(next) => {
          setRangeEnd(end, next);
        }}
      />
    );
  }

  return (
    <span className="relative z-2 inline-flex items-center leading-none">
      <button
        type="button"
        ref={triggerRef}
        aria-pressed={active}
        aria-label={resolveMessage("Filter column")}
        onClick={() => {
          setShow((open) => {
            if (!open) {
              syncDraft();
            }

            return !open;
          });
        }}
        className={cn({
          "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm leading-none hover:bg-dark-500/10 dark:hover:bg-dark-500/15": true,
          "bg-dark-500/10 dark:bg-dark-500/15": active,
        })}
      >
        <Icon size="sm" icon="filter" />
      </button>

      <FieldOverlay
        show={show}
        overlay={overlay}
        onShowChange={(next) => {
          if (next) {
            syncDraft();
          }

          setShow(next);
        }}
        customProps={{
          menu: {
            placement: "bottom",
            anchorEl: triggerRef,
          },
        }}
      >
        <div className="min-w-52 overflow-hidden rounded-md bg-white px-1 pb-0.5 pt-2.5 shadow-lg ring-1 ring-black/5 dark:bg-dark-800 dark:ring-white/10">
          {searchable ? (
            <div className="px-1 pb-1.5">
              <TextField
                value={query}
                hideErrorMessage
                size={controlSize}
                startIcon="search"
                aria-label={resolveMessage("Search")}
                placeholder={resolveMessage("Search")}
                onChange={(event) => {
                  setQuery(event.target.value);
                }}
              />
            </div>
          ) : null}

          {range ? (
            <div className="flex flex-col gap-2 px-1 pb-2.5">
              {renderRangeField("from")}
              {renderRangeField("to")}
            </div>
          ) : null}

          {options.length > 0 ? (
            <div className="flex max-h-60 flex-col gap-0.5 overflow-y-auto overscroll-contain pb-2 bridge-soft-scrollbar">
              {multiple && optionValues.length > 0 ? (
                <div
                  role="menuitemcheckbox"
                  aria-checked={allSelected}
                  className="flex w-full cursor-pointer items-center rounded-md px-2 py-1.5 text-start hover:bg-black/5 dark:hover:bg-white/10"
                  onClick={() => {
                    setDraft((current) => {
                      return setDataTableFilterDraftAll(
                        current,
                        optionValues,
                        !allSelected,
                      );
                    });
                  }}
                >
                  <ControlGroupReset>
                    <Checkbox
                      hideErrorMessage
                      variant="default"
                      size={controlSize}
                      checked={allSelected}
                      indeterminate={allIndeterminate}
                      classes={{ root: "pointer-events-none" }}
                      endLabel={resolveMessage("Select all items")}
                    />
                  </ControlGroupReset>
                </div>
              ) : null}

              <DataTableFilterOptions
                draft={draft}
                options={options}
                size={controlSize}
                multiple={multiple}
                name={`filter-${columnId}`}
                onToggle={(value, selected) => {
                  setDraft((current) => {
                    return toggleDataTableFilterDraft(
                      current,
                      value,
                      selected,
                      multiple,
                    );
                  });
                }}
              />
            </div>
          ) : null}

          <div className="flex justify-end gap-2 border-t border-dark-200 px-2 pb-1 pt-1.5 dark:border-dark-700">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setDraft([]);
                setQuery("");
                setRangeDraft({});
              }}
            >
              {resolveMessage("Reset")}
            </Button>

            <Button
              size="sm"
              onClick={() => {
                onApply(draft, query, rangeDraft);
                setShow(false);
              }}
            >
              {resolveMessage("OK")}
            </Button>
          </div>
        </div>
      </FieldOverlay>
    </span>
  );
}
