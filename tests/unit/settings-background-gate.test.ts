import { describe, expect, it, vi } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    useState: () => [true, vi.fn()],
  };
});

vi.mock("@/components/BackgroundPicker", () => ({
  BackgroundPicker: () => React.createElement("div", { "data-testid": "background-picker" }, "BG_PICKER"),
}));
vi.mock("@/components/LedToggle", () => ({
  LedToggle: () => React.createElement("button", { type: "button" }, "LED"),
}));
vi.mock("@/components/SoundToggle", () => ({
  SoundToggle: () => React.createElement("button", { type: "button" }, "SOUND"),
}));
vi.mock("@/components/SeasonalControl", () => ({
  SeasonalControl: () => React.createElement("div", { "data-testid": "seasonal-control" }, "SEASONAL"),
}));
vi.mock("@/hooks/useClickOutside", () => ({
  useClickOutside: () => ({ current: null }),
}));
vi.mock("lucide-react", () => ({
  Settings: (props: Record<string, unknown>) => React.createElement("svg", props),
}));

import { SettingsDropdown } from "@/components/SettingsDropdown";

function render(isAdmin?: boolean) {
  return renderToStaticMarkup(
    React.createElement(SettingsDropdown, isAdmin === undefined ? {} : { isAdmin }),
  );
}

describe("SettingsDropdown background role gate", () => {
  it("renders BackgroundPicker for admin", () => {
    const html = render(true);
    expect(html).toContain("BG_PICKER");
    expect(html).toContain("Hình nền");
  });

  it("hides BackgroundPicker for normal user", () => {
    const html = render(false);
    expect(html).not.toContain("BG_PICKER");
    expect(html).not.toContain("Hình nền");
  });

  it("hides BackgroundPicker for guest/null user (default prop)", () => {
    const html = render(undefined);
    expect(html).not.toContain("BG_PICKER");
    expect(html).not.toContain("Hình nền");
  });

  it("keeps other settings controls visible for non-admin", () => {
    const html = render(false);
    expect(html).toContain("Tùy chỉnh trải nghiệm");
    expect(html).toContain("Âm thanh");
    expect(html).toContain("LED RGB");
    expect(html).toContain("SEASONAL");
  });
});
