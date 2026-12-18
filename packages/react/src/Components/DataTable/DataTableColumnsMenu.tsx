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
  overlay = "auto",
}: {
  buttonSize?: ButtonProps["size"];
  items: DataTableVisibilityItem[];
  onChange: (hiddenIds: string[]) => void;
  overlay?: FieldOverlayMode;
  showFooter?: boolean;
}) {
  const resolveMessage = useResolveMessage();
  const {
    show,
    onApply,
    onReset,
    isHidden,
    itemRole,
    triggerRef,
    controlSize,
    onShowChange,
    onToggleItem,
    onToggleShow,
    onItemKeyDown,
    overlayCustomProps,
    showFooter: showFooterResolved,
  } = useDataTableColumnsMenu({
    items,
    overlay,
    onChange,
    showFooter,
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
          <div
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

              {items.map((item) => {
                const hidden = isHidden(item);

                return (
                  <ListItem
                    interactive
                    key={item.id}
                    primary={item.label}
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
                      root: { role: "none" },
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
