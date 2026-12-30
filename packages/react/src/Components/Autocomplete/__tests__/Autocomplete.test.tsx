// ** External Imports
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";

// ** Core Imports
import { resetLayerStackForTests } from "@bridge-ui/core/Layer";

// ** Local Imports
import { Autocomplete } from "@/Components/Autocomplete";
import type {
  AutocompleteProps,
  SelectOption,
} from "@/Components/Autocomplete/autocomplete.types";
import { ListItem } from "@/Components/ListItem";
import { ListSection } from "@/Components/ListSection";

afterEach(() => {
  cleanup();
  resetLayerStackForTests();
  document.body.innerHTML = "";
});

const options: SelectOption[] = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Cherry", value: "cherry" },
];

function ControlledAutocomplete(
  props: Omit<AutocompleteProps, "value" | "onChange"> & {
    initialValue?: string | string[];
  },
) {
  const { initialValue = "", ...rest } = props;
  const [value, setValue] = useState(initialValue);

  return <Autocomplete {...rest} value={value} onChange={setValue} />;
}

test("it should render the combobox trigger", () => {
  render(<Autocomplete options={options} aria-label="Fruit" />);

  expect(screen.getByRole("combobox")).toBeTruthy();
});

test("it should render a label when label prop is provided", () => {
  render(<Autocomplete label="Fruit" options={options} />);

  expect(screen.getByText("Fruit")).toBeTruthy();
});

test("it should open the listbox when the field is clicked", async () => {
  render(<Autocomplete options={options} aria-label="Fruit" />);

  fireEvent.click(screen.getByRole("combobox").closest(".group\\/field")!);

  await waitFor(() => {
    expect(screen.getByRole("listbox")).toBeTruthy();
  });
});

test("it should not open the listbox when readonly", () => {
  render(<Autocomplete readonly options={options} aria-label="Fruit" />);

  fireEvent.click(screen.getByRole("combobox").closest(".group\\/field")!);

  expect(screen.queryByRole("listbox")).toBeNull();
});

test("it should select an option and update the value", async () => {
  const onChange = vi.fn();

  render(
    <Autocomplete
      value=""
      options={options}
      aria-label="Fruit"
      onChange={onChange}
    />,
  );

  fireEvent.click(screen.getByRole("combobox").closest(".group\\/field")!);

  await waitFor(() => {
    expect(screen.getByText("Banana")).toBeTruthy();
  });

  fireEvent.click(screen.getByText("Banana"));

  expect(onChange).toHaveBeenCalledWith("banana");
});

test("it should display the selected option label in single mode", () => {
  render(
    <ControlledAutocomplete
      options={options}
      aria-label="Fruit"
      initialValue="apple"
    />,
  );

  expect((screen.getByRole("combobox") as HTMLInputElement).value).toBe(
    "Apple",
  );
});

test("it should clear the value when clear control is clicked", () => {
  const onChange = vi.fn();

  render(
    <Autocomplete
      clearable
      value="apple"
      options={options}
      aria-label="Fruit"
      onChange={onChange}
    />,
  );

  fireEvent.click(screen.getByLabelText("Clear selection"));

  expect(onChange).toHaveBeenCalledWith("");
});

test("it should not show the clear control when readonly", () => {
  render(
    <Autocomplete
      readonly
      clearable
      value="apple"
      options={options}
      aria-label="Fruit"
    />,
  );

  expect(screen.queryByLabelText("Clear selection")).toBeNull();
});

test("it should not show the chip remove control when readonly", () => {
  render(
    <Autocomplete
      readonly
      multiple
      options={options}
      aria-label="Fruit"
      value={["apple", "banana"]}
    />,
  );

  expect(screen.queryByLabelText("Remove Apple")).toBeNull();
});

test("it should open a dialog when overlay is modal", async () => {
  render(
    <Autocomplete
      overlay="modal"
      options={options}
      aria-label="Fruit"
      customProps={{
        listbox: {
          customProps: { modal: { transition: "none" } },
        },
      }}
    />,
  );

  fireEvent.click(screen.getByRole("combobox").closest(".group\\/field")!);

  await waitFor(() => {
    expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
    expect(screen.getByText("Apple")).toBeTruthy();
  });
});

test("it should expose combobox aria attributes when open", async () => {
  render(<Autocomplete options={options} aria-label="Fruit" />);

  const combobox = screen.getByRole("combobox");

  expect(combobox.getAttribute("aria-expanded")).toBe("false");

  fireEvent.click(combobox.closest(".group\\/field")!);

  await waitFor(() => {
    expect(combobox.getAttribute("aria-expanded")).toBe("true");
    expect(combobox.getAttribute("aria-controls")).toBeTruthy();
  });
});

test("it should filter options when searchable", async () => {
  render(<Autocomplete searchable options={options} aria-label="Fruit" />);

  const combobox = screen.getByRole("combobox");

  fireEvent.click(combobox.closest(".group\\/field")!);

  await waitFor(() => {
    expect(screen.getByRole("listbox")).toBeTruthy();
  });

  fireEvent.input(combobox, { target: { value: "ban" } });

  await waitFor(() => {
    expect(screen.queryByText("Apple")).toBeNull();
    expect(screen.getByText("Banana")).toBeTruthy();
  });
});

test("it should render grouped options with section titles", async () => {
  render(
    <Autocomplete
      aria-label="Fruit"
      options={[
        {
          sticky: true,
          title: "Fruits",
          options: [
            { label: "Apple", value: "apple" },
            { label: "Banana", value: "banana" },
          ],
        },
        { label: "Other", value: "other" },
      ]}
    />,
  );

  fireEvent.click(screen.getByRole("combobox").closest(".group\\/field")!);

  await waitFor(() => {
    expect(screen.getByText("Fruits")).toBeTruthy();
  });

  expect(screen.getByText("Apple")).toBeTruthy();
  expect(screen.getByText("Other")).toBeTruthy();
});

test("it should filter within grouped options and drop empty sections", async () => {
  render(
    <Autocomplete
      searchable
      aria-label="Fruit"
      options={[
        {
          title: "Fruits",
          options: [
            { label: "Apple", value: "apple" },
            { label: "Banana", value: "banana" },
          ],
        },
        {
          title: "Other",
          options: [{ label: "Carrot", value: "carrot" }],
        },
      ]}
    />,
  );

  const combobox = screen.getByRole("combobox");

  fireEvent.click(combobox.closest(".group\\/field")!);

  await waitFor(() => {
    expect(screen.getByRole("listbox")).toBeTruthy();
  });

  fireEvent.input(combobox, { target: { value: "ban" } });

  await waitFor(() => {
    expect(screen.queryByText("Other")).toBeNull();
    expect(screen.getByText("Banana")).toBeTruthy();
    expect(screen.getByText("Fruits")).toBeTruthy();
    expect(screen.queryByText("Carrot")).toBeNull();
  });
});

test("it should select from composed ListSection and ListItem children", async () => {
  const onChange = vi.fn();

  render(
    <Autocomplete value="" aria-label="Fruit" onChange={onChange}>
      <ListSection title="Fruits" />
      <ListItem value="apple" primary="Apple" />
      <ListItem value="banana" primary="Banana" />
    </Autocomplete>,
  );

  fireEvent.click(screen.getByRole("combobox").closest(".group\\/field")!);

  await waitFor(() => {
    expect(screen.getByText("Fruits")).toBeTruthy();
  });

  fireEvent.click(screen.getByRole("option", { name: "Apple" }));

  expect(onChange).toHaveBeenCalledWith("apple");
});

test("it should display composed ListItem primary in the trigger when closed", () => {
  render(
    <Autocomplete value="low" aria-label="Priority">
      <ListSection title="Severity" />
      <ListItem value="low" primary="Low" />
      <ListItem value="medium" primary="Medium" />
    </Autocomplete>,
  );

  expect((screen.getByRole("combobox") as HTMLInputElement).value).toBe("Low");
});

test("it should commit free-solo text on Enter by default", async () => {
  const onChange = vi.fn();

  render(
    <Autocomplete
      value=""
      options={options}
      aria-label="Fruit"
      onChange={onChange}
    />,
  );

  const combobox = screen.getByRole("combobox");

  fireEvent.click(combobox.closest(".group\\/field")!);

  await waitFor(() => {
    expect(screen.getByRole("listbox")).toBeTruthy();
  });

  fireEvent.input(combobox, { target: { value: "mango" } });
  fireEvent.keyDown(combobox, { key: "Enter" });

  expect(onChange).toHaveBeenCalledWith("mango");
});

test("it should not commit free-solo text when freeSolo is disabled", async () => {
  const onChange = vi.fn();

  render(
    <Autocomplete
      value=""
      freeSolo={false}
      options={options}
      aria-label="Fruit"
      onChange={onChange}
    />,
  );

  const combobox = screen.getByRole("combobox");

  fireEvent.click(combobox.closest(".group\\/field")!);

  await waitFor(() => {
    expect(screen.getByRole("listbox")).toBeTruthy();
  });

  fireEvent.input(combobox, { target: { value: "mango" } });
  fireEvent.keyDown(combobox, { key: "Enter" });

  expect(onChange).not.toHaveBeenCalledWith("mango");
});

test("it should show the placeholder in multiple mode while nothing is selected", () => {
  render(
    <ControlledAutocomplete
      multiple
      options={options}
      initialValue={[]}
      aria-label="Fruit"
      placeholder="Pick fruits"
    />,
  );

  expect(screen.getByRole("combobox").getAttribute("placeholder")).toBe(
    "Pick fruits",
  );
});

test("it should hide the placeholder in multiple mode once a value is selected", () => {
  render(
    <ControlledAutocomplete
      multiple
      options={options}
      aria-label="Fruit"
      initialValue={["apple"]}
      placeholder="Pick fruits"
    />,
  );

  expect(screen.getByRole("combobox").getAttribute("placeholder")).toBeNull();
});

test("it should keep the placeholder next to the chips when persistentPlaceholder is set", () => {
  render(
    <ControlledAutocomplete
      multiple
      options={options}
      aria-label="Fruit"
      persistentPlaceholder
      initialValue={["apple"]}
      placeholder="Pick fruits"
    />,
  );

  expect(screen.getByRole("combobox").getAttribute("placeholder")).toBe(
    "Pick fruits",
  );
});

test("it should forward extra HTML props only to the combobox input", () => {
  const { container } = render(
    <Autocomplete
      id="field-attrs"
      options={options}
      name="field-attrs"
      data-test="field-attrs"
      aria-describedby="field-help"
    />,
  );

  const control = container.querySelector('input[role="combobox"]');
  const tagged = container.querySelectorAll('[data-test="field-attrs"]');

  expect(tagged).toHaveLength(1);
  expect(tagged[0]).toBe(control);
  expect(control?.getAttribute("name")).toBeNull();
  expect(control?.getAttribute("id")).toBe("field-attrs");
  expect(container.querySelectorAll("#field-attrs")).toHaveLength(1);
  expect(control?.getAttribute("aria-describedby")).toBe("field-help");
});

test("it should apply className and style to the root, not the combobox input", () => {
  const { container } = render(
    <Autocomplete
      options={options}
      className="field-root"
      style={{ width: 240 }}
    />,
  );

  const root = container.querySelector<HTMLElement>(".field-root");
  const control = container.querySelector('input[role="combobox"]');

  expect(root?.style.width).toBe("240px");
  expect(root?.contains(control)).toBe(true);
  expect(control?.getAttribute("style")).toBeNull();
  expect(control?.classList.contains("field-root")).toBe(false);
});

test("it should call consumer keyboard and input handlers on the combobox", async () => {
  const onInput = vi.fn();
  const onKeyDown = vi.fn();

  render(
    <Autocomplete
      options={options}
      onInput={onInput}
      aria-label="Fruit"
      onKeyDown={onKeyDown}
    />,
  );

  const combobox = screen.getByRole("combobox");

  fireEvent.keyDown(combobox, { key: "ArrowDown" });
  fireEvent.input(combobox, { target: { value: "ban" } });

  await waitFor(() => {
    expect(combobox.getAttribute("aria-expanded")).toBe("true");
  });

  expect(onInput).toHaveBeenCalledTimes(1);
  expect(onKeyDown).toHaveBeenCalledTimes(1);
});

function submittedValues(form: null | HTMLFormElement, name: string) {
  return new FormData(form ?? undefined).getAll(name);
}

test("it should submit the selected value through a hidden input", () => {
  const { container } = render(
    <form>
      <Autocomplete
        name="fruit"
        value="banana"
        options={options}
        aria-label="Fruit"
      />
    </form>,
  );

  const form = container.querySelector("form");

  expect(submittedValues(form, "fruit")).toEqual(["banana"]);
  expect(screen.getByRole("combobox").getAttribute("name")).toBeNull();
});

test("it should ignore async results that arrive after a newer search", async () => {
  const pending = new Map<string, (items: SelectOption[]) => void>();

  const asyncData = {
    debounce: 0,
    search: (query: string) => {
      return new Promise<SelectOption[]>((resolve) => {
        pending.set(query, resolve);
      });
    },
  };

  render(
    <Autocomplete
      value=""
      aria-label="Fruit"
      onChange={vi.fn()}
      asyncData={asyncData}
    />,
  );

  const combobox = screen.getByRole("combobox");

  fireEvent.click(combobox.closest(".group\\/field")!);
  fireEvent.input(combobox, { target: { value: "ap" } });

  await waitFor(() => {
    expect(pending.has("ap")).toBe(true);
  });

  fireEvent.input(combobox, { target: { value: "apr" } });

  await waitFor(() => {
    expect(pending.has("apr")).toBe(true);
  });

  await act(async () => {
    pending.get("apr")?.([{ label: "Apricot", value: "apricot" }]);
  });

  await act(async () => {
    pending.get("ap")?.([{ label: "Apple", value: "apple" }]);
  });

  expect(screen.queryByText("Apple")).toBeNull();
  expect(screen.getByText("Apricot")).toBeTruthy();
});

test("it should not pull the focus back after free text is committed on Tab", async () => {
  render(
    <>
      <ControlledAutocomplete multiple options={options} aria-label="Fruit" />
      <button type="button">Next</button>
    </>,
  );

  const combobox = screen.getByRole("combobox");
  const next = screen.getByRole("button", { name: "Next" });

  fireEvent.click(combobox.closest(".group\\/field")!);

  await waitFor(() => {
    expect(screen.getByRole("listbox")).toBeTruthy();
  });

  combobox.focus();
  fireEvent.input(combobox, { target: { value: "mango" } });
  fireEvent.keyDown(combobox, { key: "Tab" });
  next.focus();

  await act(async () => {
    await new Promise((resolve) => requestAnimationFrame(resolve));
  });

  expect(document.activeElement).toBe(next);
  expect(screen.getByText("mango")).toBeTruthy();
});

test("it should apply maxHeight to the options list", async () => {
  render(
    <Autocomplete options={options} aria-label="Fruit" maxHeight="max-h-80" />,
  );

  fireEvent.click(screen.getByRole("combobox"));

  const area = (await screen.findByRole("listbox")).parentElement;

  expect(area?.className).toContain("max-h-80");
  expect(area?.className).not.toContain("max-h-60");
});

test("it should not limit the options list when disableMaxHeight is set", async () => {
  render(
    <Autocomplete disableMaxHeight options={options} aria-label="Fruit" />,
  );

  fireEvent.click(screen.getByRole("combobox"));

  const area = (await screen.findByRole("listbox")).parentElement;

  expect(area?.className).not.toContain("max-h-");
});
