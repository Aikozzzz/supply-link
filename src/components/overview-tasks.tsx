import Link from "next/link";
import type { Order, Role, WorkspaceData } from "@/lib/domain";
import { OrderBadge, shortReference } from "./order-cards";
import { ChevronRight } from "lucide-react";
type Open = (order: Order) => void;
export function DriverNext({ orders, open }: { orders: Order[]; open: Open }) {
  const active = orders.filter((o) => !o.workflow?.handover);
  const stop =
    active.find(
      (o) =>
        (o.workflow?.fulfilment?.deliveryStatus ?? o.status) === "Shipping",
    ) ?? active.find((o) => o.status === "Preparing");
  if (!stop)
    return (
      <p className="inline-note">
        No upcoming stops in your recent assignments.
      </p>
    );
  const picked = stop.workflow?.pickedUpAt;
  return (
    <section className="panel next-stop">
      <div>
        <h2>Next {picked ? "stop" : "pickup"}</h2>
        <strong>{picked ? stop.business : stop.source}</strong>
        <p>{picked ? stop.location : "For " + stop.business}</p>
      </div>
      {stop.workflow?.attemptId && picked ? (
        <Link
          className="button primary"
          href={"/driver/deliveries/" + stop.id + "?from=overview"}
        >
          Open navigation
        </Link>
      ) : (
        <button className="button primary" onClick={() => open(stop)}>
          View pickup
        </button>
      )}
    </section>
  );
}
export function OverviewTasks({
  role,
  data,
  open,
  ordersHref,
  transfersHref,
}: {
  role: Role;
  data: WorkspaceData;
  open: Open;
  ordersHref: string;
  transfersHref: string;
}) {
  const tasks =
    role === "hq"
      ? (data.attentionOrders ?? data.orders)
          .filter((o) =>
            ["On hold", "Awaiting verification"].includes(o.status),
          )
          .sort(
            (a, b) =>
              Number(b.status === "On hold") - Number(a.status === "On hold"),
          )
      : data.orders.filter((o) => !["Done", "Cancelled"].includes(o.status));
  const transfers = role === "branch" ? data.summary?.pendingTransfers : 0;
  return (
    <section className="panel task-list">
      <div className="panel-heading">
        <h2>
          {role === "sme"
            ? "Active orders"
            : role === "branch"
              ? "Branch tasks"
              : "Needs attention"}
        </h2>
        <Link className="text-link" href={ordersHref}>
          {role === "branch" ? "All deliveries" : "All orders"}{" "}
          <ChevronRight size={16} />
        </Link>
      </div>
      {!!transfers && (
        <Link className="task-row" href={transfersHref}>
          Review incoming stock ({transfers}) <ChevronRight size={16} />
        </Link>
      )}
      {tasks.slice(0, 3).map((o) => (
        <button className="task-row" key={o.id} onClick={() => open(o)}>
          <span>
            <strong>
              {role === "sme" ? shortReference(o.reference) : o.business}
            </strong>
            <small>
              {role === "hq"
                ? o.status === "On hold"
                  ? o.workflow?.issue || "Review hold"
                  : "Review payment"
                : role === "branch" &&
                    o.workflow?.fulfilment?.current?.state === "requested"
                  ? "Review stock request"
                  : o.items + " items · " + o.date}
            </small>
          </span>
          <OrderBadge status={o.status} />
          <ChevronRight size={16} />
        </button>
      ))}
      {!tasks.length && !transfers && (
        <p className="info-pad">No open tasks in recent orders.</p>
      )}
    </section>
  );
}
