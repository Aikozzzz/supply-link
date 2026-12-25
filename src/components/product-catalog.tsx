"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Check,
  Expand,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  X,
  Grid2X2,
} from "lucide-react";
import { money, type Product } from "@/lib/domain";
import {
  cartLines,
  productPhoto,
  productUnit,
  quantityUnit,
  type Cart,
} from "@/lib/checkout";

// Visual descriptions for the supplied photos only. Product names and SKUs
// remain authoritative in checkout and on orders.
const fabrics: Record<string, [string, string]> = {
  "1": ["Sky stripe", "Blue"],
  "1.2": ["Olive stripe", "Green"],
  "1.3": ["Claret check", "Red"],
  "1.4": ["Sand stripe", "Gold"],
  "1.5": ["Charcoal check", "Black"],
  "2.1": ["Midnight check", "Blue"],
  "2.2": ["Rust check", "Red"],
  "2.3": ["Pine weave", "Green"],
  "2.4": ["Ocean weave", "Blue"],
  "2.5": ["Graphite weave", "Black"],
  "3.1": ["Violet weave", "Purple"],
  "3.2": ["Rosewood weave", "Red"],
  "3.3": ["Ruby stripe", "Red"],
  "3.4": ["Onyx stripe", "Black"],
  "3.5": ["Indigo stripe", "Blue"],
  "4.1": ["Navy check", "Blue"],
  "4.2": ["Moss check", "Green"],
  "4.3": ["Cobalt check", "Blue"],
  "4.4": ["Garnet check", "Red"],
  "4.5": ["Marigold check", "Gold"],
  "p.1": ["Sapphire band", "Blue"],
  "p.2": ["Crimson band", "Red"],
  "p.3": ["Emerald band", "Green"],
  "p.4": ["Obsidian band", "Black"],
  "p.5": ["Amethyst band", "Purple"],
  P1: ["Black diamond", "Black"],
  P2: ["Plum diamond", "Purple"],
  P3: ["Wine diamond", "Red"],
  P4: ["Olive diamond", "Green"],
  P5: ["Royal diamond", "Blue"],
};
const hues: Record<string, string> = {
  Blue: "#335984",
  Green: "#496141",
  Red: "#913d38",
  Gold: "#d69c40",
  Purple: "#704977",
  Black: "#28272a",
};
function fabric(p: Product) {
  const key = (p.imagePath || p.tone).match(
    /^\/products\/catalog-import\/([\w.]+)\.webp$/,
  )?.[1];
  return key ? fabrics[key] : undefined;
}
type CartProps = { basket: Cart; change: (cart: Cart) => void };
function Photo({ product, detail }: { product: Product; detail: boolean }) {
  return (
    <span className={detail ? "loom-photo fabric-detail" : "loom-photo"}>
      <Image
        src={productPhoto(product)}
        alt={product.name + ", " + product.pack}
        width={1200}
        height={898}
        unoptimized={!!fabric(product)}
        sizes="(max-width: 700px) 95vw, 36vw"
      />
    </span>
  );
}
function Preview({ product, close }: { product: Product; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className="loom-preview"
      aria-labelledby="fabric-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <header>
        <div>
          <h2 id="fabric-title">{fabric(product)?.[0] ?? product.name}</h2>
          <span>
            {product.name} · {product.pack}
          </span>
        </div>
        <button
          className="icon-button"
          aria-label="Close preview"
          onClick={close}
        >
          <X />
        </button>
      </header>
      <Photo product={product} detail={false} />
    </dialog>
  );
}
function ProductCard({
  product,
  basket,
  change,
  detail,
  preview,
}: CartProps & { product: Product; detail: boolean; preview: () => void }) {
  const { minimum, id, pack, name, price } = product;
  const [amount, setAmount] = useState(String(minimum));
  const quantity = Number(amount);
  const selected = basket[id] ?? 0;
  const available = Math.max(0, product.stock - selected);
  const unit = productUnit(product);
  const valid =
    Number.isInteger(quantity) &&
    quantity >= minimum &&
    quantity % minimum === 0 &&
    quantity <= available;
  const swatch = fabric(product);
  const description = swatch?.[0] ?? name;
  const sold = available < minimum;
  const displayDetail = detail && !!swatch;
  const step = (direction: number) =>
    setAmount(
      String(
        Math.max(
          minimum,
          Math.min(
            Math.floor(available / minimum) * minimum,
            (direction > 0
              ? Math.floor(quantity / minimum) + 1
              : Math.ceil(quantity / minimum) - 1) * minimum,
          ),
        ),
      ),
    );
  return (
    <article className="catalog-product-card product-card loom-card">
      <button
        type="button"
        className="loom-image"
        aria-label={"Preview " + description + " " + pack}
        onClick={preview}
      >
        <Photo product={product} detail={displayDetail} />
        <span className="loom-expand">
          <Expand size={16} />
        </span>
        {swatch && (
          <span className="loom-sample" aria-hidden="true">
            <Photo product={product} detail={!displayDetail} />
          </span>
        )}
      </button>
      <div className="loom-content">
        <div className="loom-meta">
          <span>{pack.replace(/ · 1 (piece|pair)$/i, "")}</span>
          <span className={sold ? "unavailable" : ""}>
            {sold
              ? selected
                ? "All available added"
                : "Unavailable"
              : available + " available"}
          </span>
        </div>
        <h2>{description}</h2>
        {swatch && <p>{name}</p>}
        <div className="loom-price">
          <strong>{money(price)} MMK</strong> / {unit}
        </div>
        <div className="loom-controls">
          <div className="loom-step">
            <button
              type="button"
              disabled={sold || quantity <= minimum}
              aria-label={"Decrease " + pack}
              onClick={() => step(-1)}
            >
              <Minus size={15} />
            </button>
            <input
              type="number"
              inputMode="numeric"
              min={minimum}
              step={minimum}
              max={available}
              disabled={sold}
              value={amount}
              aria-label={name + " " + pack + " quantity"}
              onChange={(e) => setAmount(e.target.value)}
            />
            <button
              type="button"
              aria-label={"Increase " + pack}
              disabled={
                sold ||
                (Math.floor(quantity / minimum) + 1) * minimum > available
              }
              onClick={() => step(1)}
            >
              <Plus size={15} />
            </button>
          </div>
          <button
            type="button"
            className="button primary"
            disabled={!valid}
            onClick={() => {
              change({ ...basket, [id]: selected + quantity });
              setAmount(String(minimum));
            }}
          >
            <ShoppingBag size={16} />
            Add to cart
          </button>
        </div>
        <div className="loom-feedback" role="status">
          {!sold && !valid ? (
            <span className="unavailable">
              Choose multiples of {minimum} up to{" "}
              {Math.floor(available / minimum) * minimum}.
            </span>
          ) : (
            <>
              Min. {minimum} {quantityUnit(minimum, unit)}
              {selected > 0 && (
                <b>
                  <Check size={14} />
                  {selected} in cart
                </b>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
}
export function ProductCatalog({
  products,
  basket,
  change,
  search = "",
  viewCart,
}: CartProps & { products: Product[]; search?: string; viewCart: () => void }) {
  const [color, setColor] = useState("");
  const [detail, setDetail] = useState(true);
  const [preview, setPreview] = useState<Product | null>(null);
  const colors = new Set(products.map((p) => fabric(p)?.[1]));
  const visible = products.filter((p) => {
    const info = fabric(p);
    return (
      (!color || info?.[1] === color) &&
      [p.name, p.category, p.pack, p.sku, ...(info ?? [])]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    );
  });
  const lines = cartLines(products, basket),
    count = lines.reduce((n, p) => n + p.quantity, 0),
    subtotal = lines.reduce((n, p) => n + p.price * p.quantity, 0);
  const units = new Set(lines.map(productUnit));
  return (
    <>
      <div className="loom-tools">
        <div className="loom-colors" role="group" aria-label="Filter by color">
          <button aria-pressed={!color} onClick={() => setColor("")}>
            All styles
          </button>
          {Object.entries(hues)
            .filter(([label]) => colors.has(label))
            .map(([label, hex]) => (
              <button
                key={label}
                title={label}
                aria-label={label}
                aria-pressed={color === label}
                onClick={() => setColor(color === label ? "" : label)}
              >
                <span style={{ backgroundColor: hex }}>
                  {color === label && <Check size={14} />}
                </span>
              </button>
            ))}
        </div>
        <div className="loom-modes">
          <span aria-live="polite">
            {visible.length} {visible.length === 1 ? "style" : "styles"}
          </span>
          {products.some(fabric) && (
            <div role="group" aria-label="Photo view">
              <button aria-pressed={detail} onClick={() => setDetail(true)}>
                <Grid2X2 size={15} />
                Fabric
              </button>
              <button aria-pressed={!detail} onClick={() => setDetail(false)}>
                <Package size={16} />
                Boxed
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="loom-grid">
        {visible.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            basket={basket}
            change={change}
            detail={detail}
            preview={() => setPreview(product)}
          />
        ))}
      </div>
      {!visible.length && (
        <div className="checkout-empty">
          <ShoppingBag size={28} />
          <h2>No matching styles</h2>
          <p>Try a different style, color or product name.</p>
          {color && (
            <button className="button secondary" onClick={() => setColor("")}>
              Clear color filter
            </button>
          )}
        </div>
      )}
      {count > 0 && (
        <div className="catalog-cart-bar">
          <div>
            <ShoppingBag size={22} />
            <div>
              <strong>
                {count}{" "}
                {units.size === 1
                  ? quantityUnit(count, productUnit(lines[0]))
                  : "items"}{" "}
                in your cart
              </strong>
              <small>
                {lines.length} {lines.length === 1 ? "style" : "styles"} ·{" "}
                {money(subtotal)} MMK
              </small>
            </div>
          </div>
          <button className="button primary" onClick={viewCart}>
            View cart ({count})
          </button>
        </div>
      )}
      {preview && <Preview product={preview} close={() => setPreview(null)} />}
    </>
  );
}
