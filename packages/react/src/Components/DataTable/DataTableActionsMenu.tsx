// ** External Imports
import { Fragment } from "react";

// ** Core Imports
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useResolveMessage } from "@/Adapters/I18n";
import type { ButtonProps } from "@/Components/Button/button.types";
import type {
  DataTableActionContext,
  DataTableActionGroup,
} from "@/Components/DataTable/dataTable.types";
import { DataTableToolbarButton } from "@/Components/DataTable/DataTableToolbarButton";
import { useDataTableActionsMenu } from "@/Components/DataTable/hooks/useDataTableActionsMenu";
import { Icon } from "@/Components/Icon";
import { List } from "@/Components/List";
import { ListItem } from "@/Components/ListItem";
import { ListSection } from "@/Components/ListSection";
import { Menu } from "@/Components/Menu";

/**
 * Internal actions menu of the toolbar. Not part of the public API.
 */
export function DataTableActionsMenu({
  groups,
  buttonSize,
  getContext,
  selectedCount,
}: {
  buttonSize?: ButtonProps["size"];
  getContext: () => DataTableActionContext;
  groups: DataTableActionGroup[];
  selectedCount: number;
}) {
  const resolveMessage = useResolveMessage();
  const {
    show,
    showCount,
    triggerRef,
    isDisabled,
    onShowChange,
    onSelectItem,
    onToggleShow,
    onItemKeyDown,
    onTriggerKeyDown,
  } = useDataTableActionsMenu({ groups, getContext, selectedCount });

  return (
    <span ref={triggerRef} className="inline-flex">
      <DataTableToolbarButton
        size={buttonSize}
        icon="moreHorizontal"
        endIcon="chevronDown"
        onClick={onToggleShow}
        onKeyDown={onTriggerKeyDown}
        label={resolveMessage("Actions")}
        buttonProps={{ "aria-expanded": show, "aria-haspopup": "menu" }}
      >
        {showCount ? (
          <span className="rounded-sm bg-dark-100 px-1 tabular-nums dark:bg-dark-700">
            {selectedCount}
          </span>
        ) : null}
      </DataTableToolbarButton>

      <Menu
        show={show}
        anchorEl={triggerRef}
        placement="bottom-end"
        onShowChange={onShowChange}
        classes={{ content: "p-1" }}
      >
        <List dense size="sm" role="none" classes={{ root: "min-w-44" }}>
          {groups.map((group, groupIndex) => {
            return (
              <Fragment key={groupIndex}>
                {group.title ? (
                  <ListSection
                    title={group.title}
                    customProps={{ root: { role: "none" } }}
                  />
                ) : null}

                {group.items.map((item, itemIndex) => {
                  const disabled = isDisabled(item);

                  return (
                    <ListItem
                      interactive
                      role="menuitem"
                      primary={item.label}
                      key={`${groupIndex}-${itemIndex}`}
                      slots={{
                        start: item.icon ? (
                          <Icon size="sm" icon={item.icon} />
                        ) : undefined,
                      }}
                      classes={{
                        interactive: cn({
                          "cursor-default opacity-50 hover:bg-transparent dark:hover:bg-transparent":
                            disabled,
                          "text-error-600 dark:text-error-400":
                            item.color === "error",
                        }),
                      }}
                      customProps={{
                        root: { role: "none" },
                        interactive: {
                          "aria-disabled": disabled || undefined,
                          onClick: () => {
                            onSelectItem(item);
                          },
                          onKeyDown: (event) => {
                            onItemKeyDown(event, item);
                          },
                        },
                      }}
                    />
                  );
                })}
              </Fragment>
            );
          })}
        </List>
      </Menu>
    </span>
  );
}
