import { useEffect, useState } from "react";
import type { Cart } from "@/lib/checkout";
import type { Viewer } from "@/lib/domain";

export function useShopBasket(viewer: Viewer, demo: boolean) {
  const key =
    viewer.role === "sme"
      ? `supplylink:cart:${demo ? "demo" : "live"}:${viewer.id}`
      : "";
  const [basket, setBasket] = useState<Cart>({});
  useEffect(() => {
    if (!key) return;
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) ?? "{}");
      if (saved && typeof saved === "object" && !Array.isArray(saved))
        setBasket(
          Object.fromEntries(
            Object.entries(saved).filter(
              ([, n]) =>
                typeof n === "number" && Number.isSafeInteger(n) && n > 0,
            ),
          ) as Cart,
        );
    } catch {
      /* Storage can be unavailable in private browsing. */
    }
  }, [key]);
  function change(next: Cart) {
    setBasket(next);
    if (!key) return;
    try {
      if (Object.keys(next).length)
        sessionStorage.setItem(key, JSON.stringify(next));
      else sessionStorage.removeItem(key);
    } catch {
      /* Continue with an in-memory cart. */
    }
  }
  return { basket, change };
}
