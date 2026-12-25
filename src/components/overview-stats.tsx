import {
  Wallet,
  ShoppingBag,
  Truck,
  Package,
  Store,
  ClipboardList,
  Clock3,
} from "lucide-react";
import { money, type Role, type WorkspaceData } from "@/lib/domain";
export function OverviewStats({
  data,
  role,
  summary,
}: {
  data: WorkspaceData;
  role: Role;
  summary: NonNullable<WorkspaceData["summary"]>;
}) {
  const retail = summary.retail;
  return (
    <div
      className={role === "driver" ? "stats-grid driver-stats" : "stats-grid"}
    >
      {(role === "hq"
        ? [
            {
              label: "Total sales",
              value: money(summary.wholesale + retail),
              unit: "MMK",
              note: "Retail + completed wholesale",
              icon: Wallet,
            },
            {
              label: "Orders",
              value: String(summary.orders),
              unit: "",
              note: `${summary.active} orders in progress`,
              icon: ClipboardList,
            },
            {
              label: "Active branches",
              value: String(
                data.branches.filter((b) => b.active !== false).length,
              ),
              unit: "",
              note: "Open for business",
              icon: Store,
            },
            {
              label: "Needs attention",
              value: String(summary.awaiting + summary.held),
              unit: "",
              note: `${summary.awaiting} to review · ${summary.held} on hold`,
              icon: Clock3,
            },
          ]
        : role === "sme"
          ? [
              {
                label: "Your orders",
                value: String(summary.orders),
                unit: "",
                note: "All your wholesale orders",
                icon: ClipboardList,
              },
              {
                label: "In progress",
                value: String(summary.active),
                unit: "",
                note: "Follow the latest status",
                icon: Truck,
              },
              {
                label: "Completed purchases",
                value: money(summary.wholesale),
                unit: "MMK",
                note: "Merchandise, excluding shipping",
                icon: ShoppingBag,
              },
              {
                label: "Product styles",
                value: String(new Set(data.products.map((p) => p.name)).size),
                unit: "",
                note: "Oceanpride wholesale catalog",
                icon: Package,
              },
            ]
          : role === "branch"
            ? [
                {
                  label: "Retail sales",
                  value: money(retail),
                  unit: "MMK",
                  note: "Recorded merchandise sales",
                  icon: Wallet,
                },
                {
                  label: "Transactions",
                  value: String(summary.retailCount),
                  unit: "",
                  note: "Posted retail transactions",
                  icon: ShoppingBag,
                },
                {
                  label: "Available stock",
                  value: String(
                    data.products.reduce((s, p) => s + p.stock - p.reserve, 0),
                  ),
                  unit: "pieces",
                  note: "Excludes protected reserves",
                  icon: Package,
                },
                {
                  label: "Low stock",
                  value: String(
                    data.products.filter((p) => p.stock - p.reserve < 10)
                      .length,
                  ),
                  unit: "",
                  note: "Check your replenishment needs",
                  icon: Clock3,
                },
              ]
            : [
                {
                  label: "Assigned deliveries",
                  value: String(summary.orders),
                  unit: "",
                  note: "Only jobs assigned to you",
                  icon: Truck,
                },
                {
                  label: "In transit",
                  value: String(summary.shipping),
                  unit: "",
                  note: "Dispatched deliveries",
                  icon: Package,
                },
              ]
      ).map((s) => (
        <section
          className={s.unit === "MMK" ? "stat-card money-stat" : "stat-card"}
          key={s.label}
        >
          <div className="stat-top">
            <span>{s.label}</span>
            <s.icon size={19} />
          </div>
          <div className="stat-value">
            {s.value}
            <small>{s.unit}</small>
          </div>
          <div className="stat-bottom">
            <span className="stat-indicator" />
            {s.note}
          </div>
        </section>
      ))}
    </div>
  );
}
