// ** Core Imports
import {
  type DataTableVisibilityItem,
  type FieldOverlayMode,
} from "@bridge-ui/core/Domain";
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useResolveMessage } from "@/Adapters/I18n";
import { Button } from "@/Components/Button";
import type { ButtonProps } from "@/Components/Button/button.types";
import { DataTableToolbarButton } from "@/Components/DataTable/DataTableToolbarButton";
import { useDataTableColumnsMenu } from "@/Components/DataTable/hooks/useDataTableColumnsMenu";
import { FieldOverlay } from "@/Components/FieldOverlay";
import { Icon } from "@/Components/Icon";
import { List } from "@/Components/List";
import { ListItem } from "@/Components/ListItem";
import { ListSection } from "@/Components/ListSection";

/**
 * Internal column visibility overlay. Not part of the public API.
 */
export function DataTableColumnsMenu({
  items,
  onChange,
  showFooter,
  buttonSize,
  reorderable,
  defaultOrder,
  onOrderChange,
  overlay = "auto",
}: {
  buttonSize?: ButtonProps["size"];
  defaultOrder: string[];
  items: DataTableVisibilityItem[];
  onChange: (hiddenIds: string[]) => void;
  onOrderChange?: (order: string[]) => void;
  overlay?: FieldOverlayMode;
  reorderable?: boolean;
  showFooter?: boolean;
}) {
  const resolveMessage = useResolveMessage();
  const {
    show,
    listRef,
    onApply,
    onReset,
    isHidden,
    itemRole,
    triggerRef,
    controlSize,
    announcement,
    onShowChange,
    onToggleItem,
    onToggleShow,
    orderedItems,
    onItemKeyDown,
    onHandleKeyDown,
    overlayCustomProps,
    onHandlePointerDown,
    showFooter: showFooterResolved,
  } = useDataTableColumnsMenu({
    items,
    overlay,
    onChange,
    showFooter,
    reorderable,
    defaultOrder,
    onOrderChange,
  });

  return (
    <span className="relative inline-flex items-center">
      <span ref={triggerRef} className="inline-flex">
        <DataTableToolbarButton
          icon="columns"
          size={buttonSize}
          onClick={onToggleShow}
          label={resolveMessage("Columns")}
        />
      </span>

      <FieldOverlay
        show={show}
        overlay={overlay}
        onShowChange={onShowChange}
        customProps={overlayCustomProps}
      >
        <div
          className={cn({
            "min-w-52 overflow-hidden rounded-md bg-white shadow-lg ring-1 ring-black/5 dark:bg-dark-800 dark:ring-white/10": true,
            "p-1": !showFooterResolved,
            "px-1 pb-0.5 pt-1": showFooterResolved,
          })}
        >
          {reorderable ? (
            <div role="status" className="sr-only">
              {announcement}
            </div>
          ) : null}

          <div
            ref={listRef}
            className={cn({
              "flex max-h-60 flex-col overflow-y-auto overscroll-contain bridge-soft-scrollbar": true,
              "pb-2": showFooterResolved,
            })}
          >
            <List dense role="none" size={controlSize}>
              <ListSection
                title={resolveMessage("Toggle columns")}
                customProps={{ root: { role: "none" } }}
              />

              {orderedItems.map((item) => {
                const hidden = isHidden(item);

                const listItem = (
                  <ListItem
                    interactive
                    primary={item.label}
                    as={reorderable ? "div" : "li"}
                    key={reorderable ? undefined : item.id}
                    slots={{ start: <Icon size="sm" icon="check" /> }}
                    classes={{
                      start: cn({
                        invisible: hidden,
                        "opacity-50": !item.hideable,
                      }),
                      interactive: cn({
                        "cursor-default hover:bg-transparent dark:hover:bg-transparent":
                          !item.hideable,
                      }),
                    }}
                    customProps={{
                      root: {
                        role: "none",
                        className: reorderable ? "min-w-0 flex-1" : undefined,
                        ...(reorderable ? {} : { "data-column-id": item.id }),
                      },
                      interactive: {
                        role: itemRole,
                        "aria-checked": !hidden,
                        "aria-disabled": !item.hideable || undefined,
                        onClick: () => {
                          onToggleItem(item);
                        },
                        onKeyDown: (event) => {
                          onItemKeyDown(event, item);
                        },
                      },
                    }}
                  />
                );

                if (!reorderable) {
                  return listItem;
                }

                return (
                  <li
                    role="none"
                    key={item.id}
                    data-column-id={item.id}
                    className="flex items-center gap-1"
                  >
                    {listItem}

                    <button
                      type="button"
                      data-column-handle=""
                      onKeyDown={(event) => {
                        onHandleKeyDown(event, item);
                      }}
                      onPointerDown={(event) => {
                        onHandlePointerDown(event, item);
                      }}
                      aria-label={resolveMessage("Move {{column}}", {
                        column: item.label,
                      })}
                      className="inline-flex size-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-dark-400 hover:bg-black/5 hover:text-dark-600 focus-visible:outline-2 focus-visible:outline-primary-500 active:cursor-grabbing dark:text-dark-500 dark:hover:bg-white/10 dark:hover:text-dark-300"
                    >
                      <Icon size="sm" icon="gripVertical" />
                    </button>
                  </li>
                );
              })}
            </List>
          </div>

          {showFooterResolved ? (
            <div className="flex justify-end gap-2 border-t border-dark-200 px-2 pb-1 pt-1.5 dark:border-dark-700">
              <Button size="sm" variant="outline" onClick={onReset}>
                {resolveMessage("Reset")}
              </Button>

              <Button size="sm" onClick={onApply}>
                {resolveMessage("OK")}
              </Button>
            </div>
          ) : null}
        </div>
      </FieldOverlay>
    </span>
  );
}
