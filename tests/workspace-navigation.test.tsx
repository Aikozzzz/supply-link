// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { WorkspaceNavigation } from "../src/components/workspace-navigation";
import { useShopBasket } from "../src/components/use-shop-basket";
import type { Role } from "../src/lib/domain";
vi.mock("next/image", () => ({ default: () => null }));
let host: HTMLDivElement, root: Root;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("matchMedia", () => ({
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  sessionStorage.clear();
  localStorage.clear();
  vi.unstubAllGlobals();
});
function Portal({
  role,
  id = "user",
  demo = true,
}: {
  role: Role;
  id?: string;
  demo?: boolean;
}) {
  const viewer = { role, id, name: "Example account" };
  const shop = useShopBasket(viewer, demo);
  return (
    <WorkspaceNavigation
      viewer={viewer}
      demo={demo}
      title="Home"
      active="overview"
      notifications={0}
      counts={{ cart: shop.basket.item ?? 0 }}
      onHelp={vi.fn()}
      onNotifications={vi.fn()}
      onDispatch={vi.fn()}
    >
      <button id="add" onClick={() => shop.change({ item: 4 })}>
        Add
      </button>
    </WorkspaceNavigation>
  );
}
it("keeps the compact layout across pages and exposes link names to assistive technology", async () => {
  await act(async () => root.render(<Portal role="hq" />));
  await act(async () =>
    host.querySelector<HTMLButtonElement>(".rail-toggle")!.click(),
  );
  await act(async () => root.render(<Portal key="next" role="hq" />));
  expect(host.querySelector(".nav-shell.compact")).toBeTruthy();
  expect(
    host.querySelector('[aria-label="Orders"]')?.getAttribute("href"),
  ).toBe("/orders?role=hq");
  expect(host.querySelector(".phone-tabs")).toBeNull();
});
it("provides the driver with history and profile without shop links", async () => {
  await act(async () => root.render(<Portal role="driver" />));
  expect(
    Array.from(host.querySelectorAll(".phone-tabs a"), (el) =>
      el.getAttribute("href"),
    ),
  ).toEqual([
    "/driver",
    "/driver/deliveries",
    "/driver/history",
    "/driver/settings",
  ]);
  expect(host.querySelector('[title="Cart"]')).toBeNull();
});
it("restores cart quantities only for the same shop and environment", async () => {
  const count = () =>
    host.querySelector(".phone-tabs [title=Cart] .rail-count")?.textContent;
  await act(async () => root.render(<Portal role="sme" />));
  await act(async () => host.querySelector<HTMLButtonElement>("#add")!.click());
  expect(count()).toBe("4");
  await act(async () => root.render(<Portal key="b" role="sme" id="other" />));
  expect(count()).toBeUndefined();
  await act(async () =>
    root.render(<Portal key="c" role="sme" demo={false} />),
  );
  expect(count()).toBeUndefined();
  await act(async () => root.render(<Portal key="d" role="sme" />));
  expect(count()).toBe("4");
});
