"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowDownToLine,
  ArrowLeftRight,
  Bell,
  ChartNoAxesCombined,
  ChartColumn,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  History,
  House,
  LayoutDashboard,
  MapPin,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Route,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Store,
  Truck,
  UserRound,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { roleNames, type Role, type Viewer } from "@/lib/domain";
import { workspaceHref } from "@/lib/portals";
import { BrandLogo } from "./brand-logo";

type Item = { key: string; label: string; icon: LucideIcon; short?: string };
type Group = { label: string; items: Item[] };
const overview = {
  key: "overview",
  label: "Overview",
  short: "Home",
  icon: House,
};
const inventory = { key: "inventory", label: "Stock", icon: Package };
const deliveries = { key: "deliveries", label: "Deliveries", icon: Truck };
const reports = { key: "reports", label: "Sales reports", icon: ChartColumn };
const groups: Record<Role, Group[]> = {
  hq: [
    {
      label: "",
      items: [{ ...overview, label: "Dashboard", icon: LayoutDashboard }],
    },
    {
      label: "Operations",
      items: [
        { key: "orders", label: "Orders", icon: ClipboardList },
        { key: "dispatch", label: "Group deliveries", icon: Route },
        { ...inventory, label: "Inventory" },
        {
          key: "stock-planning",
          label: "Stock planning",
          icon: ChartNoAxesCombined,
        },
        { key: "branches", label: "Branches", icon: Store },
      ],
    },
    {
      label: "Management",
      items: [
        { key: "drivers", label: "Drivers", icon: Truck },
        { key: "accounts", label: "Accounts", icon: Users },
        { ...reports, label: "Reports" },
      ],
    },
  ],
  sme: [
    { label: "", items: [overview] },
    {
      label: "Shopping",
      items: [
        { key: "catalog", label: "Catalog", icon: ShoppingBag },
        { key: "cart", label: "Cart", icon: ShoppingCart },
        {
          key: "orders",
          label: "My orders",
          short: "Orders",
          icon: ClipboardList,
        },
      ],
    },
    {
      label: "Suppliers",
      items: [{ key: "locations", label: "Supplier locations", icon: MapPin }],
    },
  ],
  branch: [
    { label: "", items: [overview] },
    {
      label: "Operations",
      items: [
        { key: "sales", label: "Retail sales", icon: Wallet },
        deliveries,
      ],
    },
    {
      label: "Inventory",
      items: [
        inventory,
        {
          key: "stock-movements",
          label: "Incoming stock",
          icon: ArrowDownToLine,
        },
        { key: "record", label: "Stock movements", icon: ArrowLeftRight },
      ],
    },
    { label: "Insights", items: [reports] },
  ],
  driver: [
    { label: "", items: [{ ...overview, label: "My route", icon: Route }] },
    {
      label: "Deliveries",
      items: [
        { ...deliveries, label: "My deliveries", short: "Deliveries" },
        { key: "history", label: "History", icon: History },
      ],
    },
  ],
};
const settings = {
  key: "settings",
  label: "Settings",
  short: "Profile",
  icon: UserRound,
};
const more = { key: "more", label: "More", icon: Menu };
const pref = "supplylink:compact-navigation";
export function WorkspaceNavigation({
  viewer,
  demo,
  active,
  branchName,
  title,
  counts,
  notifications,
  onHelp,
  onNotifications,
  onDispatch,
  children,
}: {
  viewer: Viewer;
  demo: boolean;
  active: string;
  branchName?: string;
  title: string;
  counts: Record<string, number>;
  notifications: number;
  onHelp: () => void;
  onNotifications: () => void;
  onDispatch: () => void;
  children: ReactNode;
}) {
  const { role, name } = viewer;
  const [compact, setCompact] = useState(false);
  const [hidden, setHidden] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const tabs = role === "sme" || role === "driver";
  const context =
    role === "branch" ? (branchName ?? "Branch") : roleNames[role];
  const destination = (key: string) => workspaceHref(role, key, demo);
  useEffect(() => {
    try {
      setCompact(localStorage.getItem(pref) === "1");
    } catch {}
    const query = window.matchMedia("(max-width: 700px)");
    const close = () => drawer.current?.close();
    query.addEventListener("change", close);
    return () => query.removeEventListener("change", close);
  }, []);
  function toggle() {
    try {
      localStorage.setItem(pref, compact ? "0" : "1");
    } catch {}
    setCompact(!compact);
  }
  useEffect(() => {
    if (open) drawer.current?.showModal();
  }, [open]);
  function show() {
    setOpen(true);
  }
  function close() {
    drawer.current?.close();
    setOpen(false);
  }
  function item({ key, label, short, icon: Icon }: Item, bottom = false) {
    const current =
      active === key ||
      (key === "more" &&
        (open || ["settings", "locations", "help"].includes(active)));
    const count = counts[key] ?? 0;
    const text = bottom ? (short ?? label) : label;
    const shared = {
      className: "rail-link" + (current ? " current" : ""),
      title: label,
      "aria-label": count ? text + ", " + count : text,
    };
    const body = (
      <>
        <Icon size={bottom ? 21 : 19} strokeWidth={1.8} aria-hidden />
        <span className="rail-label">{text}</span>
        {count > 0 && (
          <span className="rail-count">{count > 99 ? "99+" : count}</span>
        )}
      </>
    );
    if (key === "more")
      return (
        <button {...shared} key={key} aria-expanded={open} onClick={show}>
          {body}
        </button>
      );
    if (key === "dispatch")
      return (
        <button
          {...shared}
          key={key}
          onClick={() => {
            close();
            onDispatch();
          }}
        >
          {body}
        </button>
      );
    const href =
      key === "cart"
        ? "/sme/catalog?view=cart"
        : key === "record"
          ? "/branch/stock-movements?view=record"
          : destination(key);
    return (
      <Link
        {...shared}
        key={key}
        href={href}
        aria-current={current ? "page" : undefined}
        onClick={close}
      >
        {body}
      </Link>
    );
  }
  function panel(mobile: boolean) {
    const mini = compact && !mobile;
    return (
      <>
        <div className="rail-head">
          <Link
            className="rail-brand"
            href={destination(role === "sme" ? "catalog" : "overview")}
            aria-label="Oceanpride home"
            onClick={close}
          >
            <BrandLogo className="brand-logo" />
          </Link>
          <button
            className="rail-toggle"
            aria-expanded={mobile ? undefined : !compact}
            aria-label={
              mobile
                ? "Close navigation"
                : mini
                  ? "Expand sidebar"
                  : "Collapse sidebar"
            }
            title={
              mobile
                ? "Close navigation"
                : mini
                  ? "Expand sidebar"
                  : "Collapse sidebar"
            }
            onClick={mobile ? close : toggle}
          >
            {mobile ? (
              <X size={20} />
            ) : mini ? (
              <PanelLeftOpen size={20} />
            ) : (
              <PanelLeftClose size={19} />
            )}
          </button>
        </div>
        <nav className="rail-links" aria-label="Main navigation">
          {groups[role].map(({ label, items }) => {
            const folded = !mini && hidden.includes(label);
            return (
              <div className="rail-group" key={label}>
                {label && !mini && (
                  <button
                    className="rail-caption"
                    aria-expanded={!folded}
                    onClick={() =>
                      setHidden((state) =>
                        folded
                          ? state.filter((s) => s !== label)
                          : [...state, label],
                      )
                    }
                  >
                    {label}
                    <ChevronDown size={14} />
                  </button>
                )}
                {!folded && items.map((i) => item(i))}
              </div>
            );
          })}
        </nav>
        <div className="rail-foot">
          {item({ ...settings, icon: Settings })}
          {role === "driver" ? (
            item({ key: "help", label: "Driver guide", icon: CircleHelp })
          ) : (
            <button
              className="rail-link"
              aria-label="Help"
              title="Help"
              onClick={() => {
                close();
                onHelp();
              }}
            >
              <CircleHelp size={19} />
              <span className="rail-label">Help</span>
            </button>
          )}
          <Link
            className="rail-person"
            href={destination("settings")}
            onClick={close}
            title={name}
            aria-label={"Account settings for " + name}
          >
            <span className="rail-avatar">
              {name
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((n) => n[0])
                .join("")
                .toUpperCase()}
            </span>
            <span className="rail-label">
              <strong>{name}</strong>
              <small>{context}</small>
            </span>
            <ChevronRight size={16} />
          </Link>
        </div>
      </>
    );
  }
  return (
    <div
      className={`app-shell nav-shell${compact ? " compact" : ""}${tabs ? " has-tabs" : ""}`}
    >
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <aside className="rail desktop-rail" aria-label="Workspace navigation">
        {panel(false)}
      </aside>
      {open && role !== "driver" && (
        <dialog
          ref={drawer}
          className="rail mobile-rail"
          aria-label="Workspace navigation"
          onClose={() => setOpen(false)}
          onClick={(e) => {
            if (
              e.target === e.currentTarget &&
              e.clientX > e.currentTarget.getBoundingClientRect().right
            )
              close();
          }}
        >
          {panel(true)}
        </dialog>
      )}
      <div className="workspace-main">
        <header className="topbar">
          <div className="topbar-context">
            {!tabs && (
              <button
                className="icon-button mobile-menu"
                aria-label="Open navigation"
                aria-expanded={open}
                onClick={show}
              >
                <Menu size={22} />
              </button>
            )}
            {tabs && (
              <Link
                className="tab-logo"
                aria-label="Oceanpride home"
                href={destination(role === "sme" ? "catalog" : "overview")}
              >
                <BrandLogo className="brand-logo" />
              </Link>
            )}
            <span className="context-role">{context}</span>
            <ChevronRight size={14} />
            <strong>{title}</strong>
          </div>
          <div className="topbar-tools">
            {demo && (
              <span className="demo-label">
                <span />
                Demo workspace
              </span>
            )}
            {role === "driver" && (
              <Link
                href={destination("help")}
                className="phone-help icon-button"
                aria-label="Driver guide"
              >
                <CircleHelp size={20} />
              </Link>
            )}
            <button
              className="icon-button notification-button"
              onClick={onNotifications}
              aria-label={`Notifications, ${notifications} action items`}
            >
              <Bell size={20} />
              {notifications > 0 && <i />}
            </button>
          </div>
        </header>
        {children}
      </div>
      {tabs && (
        <nav className="phone-tabs" aria-label="Mobile navigation">
          {[
            ...groups[role]
              .flatMap((g) => g.items)
              .filter((i) => i.key !== "locations"),
            role === "driver" ? settings : more,
          ].map((i) => item(i, true))}
        </nav>
      )}
    </div>
  );
}
