# SupplyLink design guide

Oceanpride staff, shops and drivers use the same workspace. Start each page with the decision or action that brings someone there. Keep the wordmark, white sidebar and charcoal controls. Reserve strong color for operational status.

## Screens

These screenshots use local demo data. Desktop views are 1440 × 960. Phone views are 390 × 844.

| Screen | First action | Examples |
| --- | --- | --- |
| HQ | Resolve holds before reviewing payments | [Dashboard](docs/screenshots/current/hq.png) |
| Orders | Find an order by shop, reference or status | [Desktop](docs/screenshots/current/orders.png), [mobile](docs/screenshots/current/hq-orders-mobile.png), [details](docs/screenshots/current/hq-order-detail.png) |
| Dispatch | Select Group deliveries to plan a run | [Planner drawer](docs/screenshots/current/planner.png) |
| Shop | Check active orders or start a new one | [Overview](docs/screenshots/current/sme.png), [orders](docs/screenshots/current/sme-orders-mobile.png), [details](docs/screenshots/current/sme-order-detail.png) |
| Catalog | Compare styles, enter a quantity and add to cart | [Desktop](docs/screenshots/current/catalog.png), [mobile](docs/screenshots/current/catalog-mobile.png), [first item added](docs/screenshots/current/cart-mobile.png) |
| Branch | Review incoming stock and open deliveries, or record a sale | [Branch overview](docs/screenshots/current/branch.png) |
| Driver | Check the pickup or next stop and open navigation | [Mobile route](docs/screenshots/current/driver.png) |

![HQ orders on a phone](docs/screenshots/current/hq-orders-mobile.png)

## Sign-in

The [portal picker](docs/screenshots/current/portals.png) gives each role one short task description. Keep the selected portal and the switch link above the form. Use the same 14px labels and charcoal primary action as the workspace.

Place the original Oceanpride model over the full-page AI-generated teal and gold weave. Keep the model and ivory sign-in panel still. Gentle folds and a moving gold reflection animate only the textile. Provide a pause control and use the static weave when reduced motion is enabled or WebGL 2 is unavailable.

On [phones](docs/screenshots/current/portals-mobile.png), keep the model above the form on the right. Use 16px mobile inputs. Show the sample credentials button only in demo mode.

See [SME](docs/screenshots/current/sme-login.png), [SME mobile](docs/screenshots/current/sme-login-mobile.png), [HQ](docs/screenshots/current/hq-login.png), [branch](docs/screenshots/current/branch-login.png), [driver](docs/screenshots/current/driver-login.png) and [driver mobile](docs/screenshots/current/driver-login-mobile.png).

## Navigation

Use 14 px Manrope for the top bar, sidebar links and account name. Use weight 600 for navigation and 700 for the active page. Section captions, secondary account text and mobile tabs use 12 px.

Use a 240 px sidebar on desktop. The panel button switches to a [72 px icon view](docs/screenshots/current/compact.png). Save that preference in the browser. Keep the current destination black with white text, use 19 px line icons, and put settings, help and the signed-in identity at the bottom. Section headings expand and collapse their links.

| Portal | Desktop | At 700 px and below |
| --- | --- | --- |
| HQ | [Operations and management](docs/screenshots/current/hq.png). Group deliveries opens the planner from any HQ page. The Orders count combines payment reviews and holds. | [Menu drawer](docs/screenshots/current/hq-navigation.png) |
| Shop | [Catalog](docs/screenshots/current/catalog.png) opens after sign-in. Overview remains available. Cart counts units and My orders counts active orders. | Home, Catalog, [Cart](docs/screenshots/current/shop-cart.png), Orders and [More](docs/screenshots/current/shop-more.png) |
| Branch | [Incoming stock](docs/screenshots/current/branch-incoming.png) shows receipts awaiting confirmation. [Stock movements](docs/screenshots/current/branch-movements.png) shows the receipt record. | Menu drawer |
| Driver | [My route](docs/screenshots/current/driver-desktop.png), deliveries, history and the driver guide. History uses completed orders available to the current driver. | [Home](docs/screenshots/current/driver.png), Deliveries, [History](docs/screenshots/current/driver-history.png) and Profile. The guide is available in the header. |

Keep the mobile tab bar clear of sticky cart actions and phone safe areas. The shop cart stores product IDs and quantities for the current tab, shop and environment. Clear it after order creation or sign-out. Recheck prices and stock during checkout.

See [navigation](src/components/workspace-navigation.tsx), [layout styles](src/styles/navigation.css) and [shop cart](src/components/use-shop-basket.ts).

## SME catalog

![Longyi catalog with fabric detail and packaging thumbnails](docs/screenshots/current/catalog.png)

Start with the textile. The Fabric view crops the existing product photo to show its weave. The inset keeps the packaging visible. [Boxed view](docs/screenshots/current/catalog-boxed.png) reverses those two images. Selecting either photo opens the [full product preview](docs/screenshots/current/catalog-preview.png).

- The six color filters and short names such as “Sky stripe” describe the supplied photos. They are visual aids. Keep the product name, style code and SKU unchanged in orders. New photos use the full image until their crop and color are reviewed.
- Use the shared black primary button (#181818, hover #363636) for Add to cart and View cart. Green marks availability and cart confirmations. Keep the ivory canvas (#F8F8F5), Georgia titles and Manrope pricing.
- Show the per-piece price, available stock and order minimum together. The stepper advances by the minimum quantity. Keep the cart available when the buyer changes filters.
- The grid adapts to the space beside the sidebar, from one column on phones to four on wide screens. See [catalog component](src/components/product-catalog.tsx) and [collection styles](src/styles/collection.css).

## Interaction rules

- Show a short order reference in lists. Keep the full value for lookups and the **Copy full order ID** action. Never shorten a bank transfer reference.
- At 950 px and below, replace wide order tables with cards. Keep the shop or short reference, status, date, total in MMK and one **View order** button together.
- At 700 px and below, use the role-specific navigation above and give currency cards the full row. Check that 287,550,000 MMK fits. Order and delivery planning drawers fill narrow screens.
- Show up to three recent tasks before metrics. The overview uses the records loaded for the current view. The orders and deliveries pages provide the full paginated lists.
- For grouped runs, use the eligible stop from the assigned sequence. For individual jobs, prioritize shipments over preparation. Keep location sharing tied to the existing pickup flow.
- Keep payment rejection, cancellation, holding and resolution reasons separate. Ask before rejecting payment or cancelling. Preserve entered text when the user dismisses a confirmation.
- Show the cart bar only when it contains products. Introduce checkout steps when the shop opens the cart.
- Use plain labels such as **Payment review**, **Delivery 2** and **Drivers**. Keep internal status values unchanged.

## Visual system

| Element | Rule |
| --- | --- |
| Typography | Manrope with Segoe UI fallback. Use 24 px page titles, 16 px section titles, 14 px body and 12 px supporting text. Use tabular figures for totals. |
| Surfaces | Canvas #F7F7F7, white panels, #E4E4E4 dividers and #252525 text. Primary buttons use #181818. |
| Spacing and shape | Prefer 4, 8, 12, 16 and 24 px spacing. Use 12 px panel corners and 7–8 px control corners. |
| Order states | Payment review uses amber, preparing blue, shipping purple, on hold red, delivered green and cancelled gray. Always include a text label. |
| Motion | Press 150 ms, list entrance 200 ms, cart 220 ms, drawer 240 ms and progress fill 250 ms. Loading placeholders shimmer every 1.4 seconds. Respect reduced motion. |

## Implementation

Use [global styles](src/app/globals.css) for the shared palette and [operations styles](src/styles/operations.css) for responsive order cards, task lists, panels and transitions. The existing feature styles still contain older values. Consolidate those as each feature changes.

[Order cards](src/components/order-cards.tsx), [overview tasks](src/components/overview-tasks.tsx) and [summary metrics](src/components/overview-stats.tsx) are shared across portals. [Order workflow](src/components/order-workflow.tsx) controls role-specific actions. The [earlier design notes](docs/design.md) describe the previous theme.

Run `npm run demo` and use the sample credentials on the [HQ](http://127.0.0.1:3100/hq/login), [shop](http://127.0.0.1:3100/sme/login), [branch](http://127.0.0.1:3100/branch/login) or [driver](http://127.0.0.1:3100/driver/login) sign-in page.
