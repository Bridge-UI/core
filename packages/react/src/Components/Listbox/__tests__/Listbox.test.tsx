// ** External Imports
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { useRef, useState } from "react";
import { afterEach, expect, test, vi } from "vitest";

// ** Core Imports
import { LISTBOX_VIRTUAL_CHILDREN_WARNING } from "@bridge-ui/core/Domain";
import { resetLayerStackForTests } from "@bridge-ui/core/Layer";

// ** Local Imports
import { Listbox } from "@/Components/Listbox";
import type {
  ListboxOption,
  ListboxProps,
} from "@/Components/Listbox/listbox.types";
import { ListItem } from "@/Components/ListItem";
import { ListSection } from "@/Components/ListSection";
import { BridgeUIProvider } from "@/Provider";

afterEach(() => {
  cleanup();
  resetLayerStackForTests();
  document.body.innerHTML = "";
});

const options: ListboxOption[] = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
];

const manyOptions: ListboxOption[] = Array.from(
  { length: 1000 },
  (_, index) => {
    return { value: `${index}`, label: `Option ${index}` };
  },
);

function ControlledListbox({
  initialOpen = false,
  listOptions = options,
}: {
  initialOpen?: boolean;
  listOptions?: ListboxOption[];
}) {
  const [open, setOpen] = useState(initialOpen);
  const anchorRef = useRef<HTMLDivElement>(null);

  return (
    <div>
      <div ref={anchorRef} data-testid="anchor">
        Anchor
      </div>

      <Listbox
        show={open}
        anchorEl={anchorRef}
        options={listOptions}
        onShowChange={setOpen}
        listboxId="test-listbox"
      />
    </div>
  );
}

test("it should put the option id on the element with the option role", async () => {
  render(<ControlledListbox initialOpen />);

  const option = await screen.findByRole("option", { name: "Banana" });

  expect(option.id).toBe("test-listbox-option-1");
  expect(option.closest("li")?.id).toBe("");
  expect(option.closest("li")?.getAttribute("role")).toBe("presentation");
});

test("it should update the option ids when the options change", async () => {
  const { rerender } = render(<ControlledListbox initialOpen />);

  await screen.findByRole("option", { name: "Banana" });

  rerender(<ControlledListbox initialOpen listOptions={[options[1]!]} />);

  expect(screen.getByRole("option", { name: "Banana" }).id).toBe(
    "test-listbox-option-0",
  );
});

test("it should render the listbox when open", async () => {
  render(<ControlledListbox initialOpen />);

  await waitFor(() => {
    expect(screen.getByRole("listbox")).toBeTruthy();
  });

  expect(screen.getByText("Apple")).toBeTruthy();
  expect(screen.getByText("Banana")).toBeTruthy();
});

test("it should call onSelect when an option is clicked", async () => {
  const onSelect = vi.fn();

  function Host() {
    const [open, setOpen] = useState(true);
    const anchorRef = useRef<HTMLDivElement>(null);

    return (
      <div ref={anchorRef}>
        <Listbox
          show={open}
          options={options}
          onSelect={onSelect}
          anchorEl={anchorRef}
          onShowChange={setOpen}
          listboxId="test-listbox"
        />
      </div>
    );
  }

  render(<Host />);

  await waitFor(() => {
    expect(screen.getByText("Banana")).toBeTruthy();
  });

  fireEvent.click(screen.getByText("Banana"));

  expect(onSelect).toHaveBeenCalledWith(
    expect.objectContaining({ label: "Banana", value: "banana" }),
  );
});

test("it should show empty message when there are no options", async () => {
  render(<ControlledListbox initialOpen listOptions={[]} />);

  await waitFor(() => {
    expect(screen.getByText("No options")).toBeTruthy();
  });
});

test("it should show loading progress bar and text when loading", async () => {
  function Host() {
    const anchorRef = useRef<HTMLDivElement>(null);

    return (
      <div ref={anchorRef}>
        <Listbox
          show
          loading
          options={[]}
          anchorEl={anchorRef}
          listboxId="test-listbox"
        />
      </div>
    );
  }

  render(<Host />);

  await waitFor(() => {
    expect(screen.getByText("Loading...")).toBeTruthy();
    expect(document.body.querySelector('[role="progressbar"]')).not.toBeNull();
  });
});

test("it should use loadingMessage when provided", async () => {
  function Host() {
    const anchorRef = useRef<HTMLDivElement>(null);

    return (
      <div ref={anchorRef}>
        <Listbox
          show
          loading
          options={[]}
          anchorEl={anchorRef}
          listboxId="test-listbox"
          loadingMessage="Fetching..."
        />
      </div>
    );
  }

  render(<Host />);

  await waitFor(() => {
    expect(screen.getByText("Fetching...")).toBeTruthy();
  });
});

test("it should mark selected options with aria-selected", async () => {
  function Host() {
    const anchorRef = useRef<HTMLDivElement>(null);

    return (
      <div ref={anchorRef}>
        <Listbox
          show
          options={options}
          anchorEl={anchorRef}
          listboxId="test-listbox"
          isSelected={(value) => value === "apple"}
        />
      </div>
    );
  }

  render(<Host />);

  await waitFor(() => {
    const apple = screen.getByRole("option", { name: "Apple" });

    expect(apple.getAttribute("aria-selected")).toBe("true");
  });
});

test("it should render a scroll container with default max height", async () => {
  function Host() {
    const anchorRef = useRef<HTMLDivElement>(null);

    return (
      <div ref={anchorRef}>
        <Listbox
          show
          options={options}
          anchorEl={anchorRef}
          listboxId="test-listbox"
        />
      </div>
    );
  }

  render(<Host />);

  await waitFor(() => {
    expect(screen.getByRole("listbox")).toBeTruthy();
  });

  const scrollContainer = screen
    .getByRole("listbox")
    .closest(".overflow-y-auto");

  expect(scrollContainer).not.toBeNull();
  expect(scrollContainer?.classList.contains("max-h-60")).toBe(true);
});

test("it should apply size classes to options and empty message", async () => {
  function Host() {
    const anchorRef = useRef<HTMLDivElement>(null);

    return (
      <div ref={anchorRef}>
        <Listbox
          show
          size="xs"
          options={[]}
          anchorEl={anchorRef}
          listboxId="test-listbox"
        />
      </div>
    );
  }

  render(<Host />);

  await waitFor(() => {
    expect(screen.getByText("No options")).toBeTruthy();
  });

  expect(screen.getByText("No options").className).toContain("text-xs");
});

test("it should apply size classes to option rows", async () => {
  function Host() {
    const anchorRef = useRef<HTMLDivElement>(null);

    return (
      <div ref={anchorRef}>
        <Listbox
          show
          size="xs"
          options={options}
          anchorEl={anchorRef}
          listboxId="test-listbox"
        />
      </div>
    );
  }

  render(<Host />);

  await waitFor(() => {
    expect(screen.getByText("Apple")).toBeTruthy();
  });

  const option = screen.getByRole("option", { name: "Apple" });

  expect(option.className).toContain("px-2");
  expect(option.className).toContain("text-xs");
  expect(screen.getByText("Apple").className).toContain("text-xs");
  expect(screen.getByText("Apple").className).toContain("font-medium");
});

test("it should match List item type on default md options", async () => {
  function Host() {
    const anchorRef = useRef<HTMLDivElement>(null);

    return (
      <div ref={anchorRef}>
        <Listbox
          show
          options={options}
          anchorEl={anchorRef}
          listboxId="test-listbox"
        />
      </div>
    );
  }

  render(<Host />);

  await waitFor(() => {
    expect(screen.getByText("Apple")).toBeTruthy();
  });

  const option = screen.getByRole("option", { name: "Apple" });
  const label = screen.getByText("Apple");

  expect(label.className).toContain("text-sm");
  expect(option.className).toContain("text-sm");
  expect(label.className).toContain("font-medium");
  expect(label.className).toContain("leading-normal");
  expect(option.className).not.toContain("leading-none");
});

test("it should render section headers from entries", async () => {
  function Host() {
    const anchorRef = useRef<HTMLDivElement>(null);

    return (
      <div ref={anchorRef}>
        <Listbox
          show
          anchorEl={anchorRef}
          listboxId="test-listbox"
          entries={[
            {
              sticky: true,
              type: "section",
              title: "Fruits",
              options: [{ label: "Apple", value: "apple" }],
            },
            {
              type: "option",
              option: { label: "Other", value: "other" },
            },
          ]}
        />
      </div>
    );
  }

  render(<Host />);

  await waitFor(() => {
    expect(screen.getByText("Fruits")).toBeTruthy();
  });

  expect(screen.getByText("Apple")).toBeTruthy();
  expect(screen.getByText("Other")).toBeTruthy();
  expect(screen.getByText("Fruits").closest("li")?.className).toContain(
    "sticky",
  );
  expect(screen.getByText("Fruits").closest("li")?.getAttribute("role")).toBe(
    "presentation",
  );
});

test("it should render composed ListSection and ListItem children", async () => {
  const onSelect = vi.fn();

  function Host() {
    const anchorRef = useRef<HTMLDivElement>(null);

    return (
      <div ref={anchorRef}>
        <Listbox
          show
          onSelect={onSelect}
          anchorEl={anchorRef}
          listboxId="test-listbox"
          isSelected={(value) => value === "banana"}
        >
          <ListSection sticky title="Fruits" />
          <ListItem value="apple" primary="Apple" />
          <ListItem value="banana" primary="Banana" />
        </Listbox>
      </div>
    );
  }

  render(<Host />);

  await waitFor(() => {
    expect(screen.getByText("Fruits")).toBeTruthy();
  });

  expect(
    screen
      .getByRole("option", { name: "Banana" })
      .getAttribute("aria-selected"),
  ).toBe("true");
  expect(screen.getByRole("option", { name: "Apple" })).toBeTruthy();

  fireEvent.click(screen.getByRole("option", { name: "Apple" }));

  expect(onSelect).toHaveBeenCalledWith(
    expect.objectContaining({ label: "Apple", value: "apple" }),
  );
});

test("it should apply listbox size padding once on composed ListItem options", async () => {
  function Host() {
    const anchorRef = useRef<HTMLDivElement>(null);

    return (
      <div ref={anchorRef}>
        <Listbox show anchorEl={anchorRef} listboxId="test-listbox">
          <ListItem value="apple" primary="Apple" />
        </Listbox>
      </div>
    );
  }

  render(<Host />);

  await waitFor(() => {
    expect(screen.getByRole("option", { name: "Apple" })).toBeTruthy();
  });

  const option = screen.getByRole("option", { name: "Apple" });
  const row = option.querySelector(":scope > div");

  expect(row?.className).not.toContain("px-2");
  expect(option.className).toContain("min-h-8");
  expect(row?.className).not.toContain("min-h-8");
});

test("it should let interactive classes override the listbox option size", async () => {
  function Host() {
    const anchorRef = useRef<HTMLDivElement>(null);

    return (
      <div ref={anchorRef}>
        <Listbox show anchorEl={anchorRef} listboxId="test-listbox">
          <ListItem
            value="apple"
            primary="Apple"
            classes={{ interactive: "min-h-12" }}
          />
        </Listbox>
      </div>
    );
  }

  render(<Host />);

  await waitFor(() => {
    expect(screen.getByRole("option", { name: "Apple" })).toBeTruthy();
  });

  const option = screen.getByRole("option", { name: "Apple" });

  expect(option.className).toContain("min-h-12");
  expect(option.className).not.toContain("min-h-8");
});

test("it should show footer actions when showFooter is set", async () => {
  function Host() {
    const anchorRef = useRef<HTMLDivElement>(null);

    return (
      <div ref={anchorRef}>
        <Listbox
          show
          showFooter
          options={options}
          anchorEl={anchorRef}
          listboxId="footer-listbox"
        />
      </div>
    );
  }

  render(<Host />);

  await waitFor(() => {
    expect(screen.getByRole("button", { name: "Cancel" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Apply" })).toBeTruthy();
  });
});

test("it should show footer actions for dialog overlays when showFooter is unset", async () => {
  function Host() {
    const anchorRef = useRef<HTMLDivElement>(null);

    return (
      <div ref={anchorRef}>
        <Listbox
          show
          overlay="modal"
          options={options}
          anchorEl={anchorRef}
          listboxId="dialog-footer-listbox"
        />
      </div>
    );
  }

  render(<Host />);

  await waitFor(() => {
    expect(screen.getByRole("button", { name: "Cancel" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Apply" })).toBeTruthy();
  });
});

test("it should call onApply and onCancel from the footer", async () => {
  const onApply = vi.fn();
  const onCancel = vi.fn();

  function Host() {
    const anchorRef = useRef<HTMLDivElement>(null);

    return (
      <div ref={anchorRef}>
        <Listbox
          show
          showFooter
          options={options}
          onApply={onApply}
          onCancel={onCancel}
          anchorEl={anchorRef}
          listboxId="footer-actions-listbox"
        />
      </div>
    );
  }

  render(<Host />);

  await waitFor(() => {
    expect(screen.getByRole("button", { name: "Apply" })).toBeTruthy();
  });

  fireEvent.click(screen.getByRole("button", { name: "Apply" }));
  expect(onApply).toHaveBeenCalled();

  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(onCancel).toHaveBeenCalled();
});

test("it should render a custom footer slot and close on apply", async () => {
  const onApply = vi.fn();
  const onShowChange = vi.fn();

  function Host() {
    const anchorRef = useRef<HTMLDivElement>(null);

    return (
      <div ref={anchorRef}>
        <Listbox
          show
          showFooter
          overlay="modal"
          options={options}
          onApply={onApply}
          anchorEl={anchorRef}
          onShowChange={onShowChange}
          listboxId="custom-footer-listbox"
          slots={{
            footer: ({ apply }) => (
              <button type="button" onClick={apply}>
                Save
              </button>
            ),
          }}
        />
      </div>
    );
  }

  render(<Host />);

  await waitFor(() => {
    expect(screen.getByRole("button", { name: "Save" })).toBeTruthy();
  });

  fireEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(onApply).toHaveBeenCalled();
  expect(onShowChange).toHaveBeenCalledWith(false);
});

test("it should keep the menu content-sized when matchWidth is unset", async () => {
  function Host() {
    const anchorRef = useRef<HTMLDivElement>(null);

    return (
      <div ref={anchorRef}>
        <Listbox
          show
          overlay="menu"
          options={options}
          anchorEl={anchorRef}
          listboxId="match-width-default"
        />
      </div>
    );
  }

  render(<Host />);

  await waitFor(() => {
    expect(screen.getByRole("listbox")).toBeTruthy();
  });

  const panel = document.body.querySelector('[role="menu"]');

  expect(panel?.className).toContain("w-max");
  expect(panel?.className).not.toContain("w-full");
});

test("it should stretch the menu to the anchor when matchWidth is set", async () => {
  function Host() {
    const anchorRef = useRef<HTMLDivElement>(null);

    return (
      <div ref={anchorRef}>
        <Listbox
          show
          matchWidth
          overlay="menu"
          options={options}
          anchorEl={anchorRef}
          listboxId="match-width-listbox"
        />
      </div>
    );
  }

  render(<Host />);

  await waitFor(() => {
    expect(screen.getByRole("listbox")).toBeTruthy();
  });

  const panel = document.body.querySelector('[role="menu"]');

  expect(panel?.className).toContain("w-full");
  expect(panel?.className).not.toContain("w-max");
});

test("it should let customProps.menu override matchWidth", async () => {
  function Host() {
    const anchorRef = useRef<HTMLDivElement>(null);

    return (
      <div ref={anchorRef}>
        <Listbox
          show
          matchWidth
          overlay="menu"
          options={options}
          anchorEl={anchorRef}
          listboxId="match-width-override"
          customProps={{ menu: { matchWidth: false } }}
        />
      </div>
    );
  }

  render(<Host />);

  await waitFor(() => {
    expect(screen.getByRole("listbox")).toBeTruthy();
  });

  const panel = document.body.querySelector('[role="menu"]');

  expect(panel?.className).toContain("w-max");
  expect(panel?.className).not.toContain("w-full");
});

test("it should keep non-option rows off the global List size", async () => {
  function Host() {
    const anchorRef = useRef<HTMLDivElement>(null);

    return (
      <div ref={anchorRef}>
        <Listbox show anchorEl={anchorRef} listboxId="test-listbox">
          <ListItem value="apple" primary="Apple" />
          <ListItem interactive primary="Create fruit" />
        </Listbox>
      </div>
    );
  }

  render(
    <BridgeUIProvider components={{ List: { defaultProps: { size: "lg" } } }}>
      <Host />
    </BridgeUIProvider>,
  );

  await waitFor(() => {
    expect(screen.getByText("Create fruit")).toBeTruthy();
  });

  const primary = screen.getByText("Create fruit");

  expect(primary.className).toContain("text-sm");
  expect(primary.className).not.toContain("text-base");
});

function VirtualListbox({ children, ...props }: Partial<ListboxProps>) {
  const anchorRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={anchorRef}>
      <Listbox
        show
        virtual
        anchorEl={anchorRef}
        options={manyOptions}
        listboxId="test-listbox"
        {...props}
      >
        {children}
      </Listbox>
    </div>
  );
}

test("it should render only some options when virtual is set", async () => {
  render(<VirtualListbox />);

  const rendered = await screen.findAllByRole("option");

  expect(rendered.length).toBeLessThan(50);
  expect(rendered[1]?.getAttribute("aria-setsize")).toBe("1000");
  expect(rendered[1]?.getAttribute("aria-posinset")).toBe("2");
});

test("it should render the highlighted option of a virtual list", async () => {
  render(<VirtualListbox highlightedIndex={900} />);

  const option = await screen.findByRole("option", { name: "Option 900" });

  expect(option.id).toBe("test-listbox-option-900");
});

test("it should render every option when disableMaxHeight is set", () => {
  render(
    <VirtualListbox disableMaxHeight options={manyOptions.slice(0, 200)} />,
  );

  const rendered = screen.getAllByRole("option");

  expect(rendered).toHaveLength(200);
  expect(rendered[0]?.hasAttribute("aria-setsize")).toBe(false);
});

test("it should warn and ignore virtual with composed children", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

  render(
    <VirtualListbox>
      <ListItem value="open" primary="Open" />
    </VirtualListbox>,
  );

  expect(warn).toHaveBeenCalledWith(LISTBOX_VIRTUAL_CHILDREN_WARNING);
  expect(screen.getByRole("option", { name: "Open" })).toBeTruthy();

  warn.mockRestore();
});

test("it should not scroll back when a repeated option of a virtual list mounts", async () => {
  render(
    <VirtualListbox
      highlightedIndex={0}
      entries={[
        { type: "section", title: "Recent", options: [manyOptions[500]!] },
        { title: "All", type: "section", options: manyOptions },
      ]}
    />,
  );

  await screen.findAllByRole("option");

  const area = screen.getByRole("listbox").parentElement!;
  const setScrollTop = vi.fn();

  Object.defineProperty(area, "scrollTop", {
    get: () => 16100,
    set: setScrollTop,
  });
  vi.spyOn(area, "offsetHeight", "get").mockReturnValue(240);
  vi.spyOn(area, "clientHeight", "get").mockReturnValue(240);
  vi.spyOn(area, "scrollHeight", "get").mockReturnValue(34000);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(
    new DOMRect(0, -16000, 100, 32),
  );
  area.getBoundingClientRect = () => new DOMRect(0, 0, 100, 240);
  area.style.overflowY = "auto";
  fireEvent.scroll(area);

  await waitFor(() => {
    expect(screen.getAllByRole("option", { name: "Option 500" })).toHaveLength(
      2,
    );
  });

  expect(setScrollTop).not.toHaveBeenCalled();

  vi.restoreAllMocks();
});

test("it should use the modal sizes of the provider in a virtual list", async () => {
  render(
    <BridgeUIProvider
      components={{
        Listbox: { defaultProps: { virtual: true } },
        Modal: {
          defaultProps: { size: "lg" },
          tokens: { size: { lg: "sm:max-w-[50rem]" } },
        },
      }}
    >
      <Listbox
        show
        overlay="modal"
        options={manyOptions}
        listboxId="test-listbox"
      />
    </BridgeUIProvider>,
  );

  const panel = await screen.findByRole("dialog");

  expect(panel.className).toContain("sm:max-w-[50rem]");
  expect(panel.className).not.toContain("sm:max-w-full");
});
