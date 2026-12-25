import { money, total, type Order } from "@/lib/domain";
import { statusToneClass } from "@/lib/status-tone";
export function shortReference(value: string) {
  return value.replace(/^([a-z]+-)?([a-f0-9]{8})-[a-f0-9-]{27}$/i, "$1$2");
}
export function statusLabel(value: string) {
  return value === "Awaiting verification"
    ? "Payment review"
    : value === "Done"
      ? "Delivered"
      : value;
}
export function OrderBadge({ status }: { status: string }) {
  return (
    <span data-status={status} className={`badge ${statusToneClass(status)}`}>
      <span className="status-dot" />
      {statusLabel(status)}
    </span>
  );
}
export function OrderCards({
  orders,
  open,
  shop = false,
}: {
  orders: Order[];
  open: (order: Order) => void;
  shop?: boolean;
}) {
  if (!orders.length) return null;
  return (
    <div className="order-cards">
      {orders.map((order) => (
        <article key={order.id}>
          <div>
            <strong>
              {shop ? shortReference(order.reference) : order.business}
            </strong>
            <OrderBadge status={order.status} />
          </div>
          <time dateTime={order.date}>
            {shop ? "" : shortReference(order.reference) + " · "}
            {new Date(order.date + "T00:00:00Z").toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
              timeZone: "UTC",
            })}
          </time>
          <div>
            <b>{money(total(order))} MMK</b>
            <button className="button secondary" onClick={() => open(order)}>
              View order
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
