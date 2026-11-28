# Virar Organics

Online store, admin panel, and bulk enquiry CRM for Virar Organics.

## Tech stack

- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS
- **Backend:** Node.js 24, Express, TypeScript, Mongoose, MongoDB (replica set)
- **Payments & Auth:** Razorpay (TEST mode) + Cash on Delivery, JWT auth (`bcryptjs`, Zod validation)

## Running locally

You will need Node.js 24 and a MongoDB replica set (MongoDB Atlas or a local replica set, since checkout and webhooks use multi-document transactions).

```bash
npm --prefix server ci
npm --prefix client ci
cp -n server/.env.example server/.env
cp -n client/.env.example client/.env
```

Fill in `server/.env`:
- `MONGODB_URI` – MongoDB replica set connection string
- `JWT_SECRET` – secret for signing auth tokens
- `RAZORPAY_KEY_ID` – Razorpay TEST key (`rzp_test_...`; live keys are rejected)
- `RAZORPAY_KEY_SECRET` – Razorpay TEST secret
- `RAZORPAY_WEBHOOK_SECRET` – webhook secret matching the Razorpay TEST dashboard
- `CLIENT_URL` – frontend origin (`http://localhost:3000` locally)
- `PORT` – API port (defaults to `5000`)

In `client/.env`, set `API_URL=http://localhost:5000`.

Start both apps in separate terminals:

```bash
npm --prefix server run dev
npm --prefix client run dev
```

For production, run `npm run build` and `npm start` inside both `server/` and `client/`.

## Pages and role access

| Area | Path | Access |
| --- | --- | --- |
| Storefront & product detail | `/`, `/products/[slug]` | Public |
| Bulk order enquiry | `/bulk-enquiry` | Public |
| Login / Sign up | `/login`, `/signup` | Public |
| Cart, checkout & order history | `/cart`, `/checkout`, `/orders` | Customer |
| Dashboard, products & orders | `/admin`, `/admin/products`, `/admin/orders` | Admin only |
| Leads, notes & follow-ups | `/staff/leads`, `/staff/leads/[id]/notes` | Admin & Sales Executive |

Every protected API route checks JWT authentication and role permissions on the Express server (`authenticate` and `authorize`). A `sales_executive` user gets HTTP `403` on all product, category, order, and dashboard routes.

## Database collections

| Collection | What it stores |
| --- | --- |
| `users` | Name, unique email, bcrypt password hash, phone, role (`customer`, `admin`, `sales_executive`) |
| `categories` | Category name, unique slug, active flag |
| `products` | Name, unique slug, description, category ref, unit, price, stock, active flag |
| `orders` | Unique `orderNumber`, user ref, item snapshots, shipping address, totals, `paymentMethod` (`ONLINE` \| `COD`), `paymentStatus`, `paidAt`, `orderStatus`, `razorpayOrderId`, `stockRestored`, `reservationExpiresAt` |
| `payments` | Order ref, `razorpayOrderId`, unique sparse `razorpayPaymentId`, amount in paise, status (`created`, `captured`, `failed`, `refunded`, `refund_pending`) |
| `webhookevents` | Processed Razorpay `eventId` (unique), `eventType`, `processedAt` |
| `leads` | Bulk enquiry contact info, product name, quantity, message, status (`New`, `Contacted`, `Converted`, `Lost`), `followUpDate` |
| `leadnotes` | Lead ref, author ref, note text, timestamps |

## Solutions to Problems 1 & 2

### Problem 1: Two customers try to buy the last unit at the same time

Reading `product.stock` first and saving the decremented value afterward creates a race condition under concurrent checkouts. Instead, `createOrder` (`POST /api/orders`) deduplicates cart items by product ID and runs stock reservation plus order creation inside a single MongoDB transaction (`order.service.ts`).

For each item, `inventory.service.ts` runs an atomic conditional update:

```ts
Product.findOneAndUpdate(
  { _id: item.productId, isActive: true, stock: { $gte: item.quantity } },
  { $inc: { stock: -item.quantity } },
  { new: true, session }
)
```

Because MongoDB locks the product document during the write and evaluates `stock >= quantity` atomically, only one request can claim the last unit. The losing request gets `null` (or retries on write conflict and sees `stock: 0`), throws HTTP `409`, and rolls back any other items reserved in that transaction.

Online orders hold stock for 10 minutes (`reservationExpiresAt`). A background job (`expireReservations` in `server.ts`, running every 60 seconds) cancels unpaid expired orders and restores stock in a transaction. Admin cancellations also run in a transaction with a `stockRestored: false` check so stock cannot be restored twice.

### Problem 2: Customer pays online and closes the browser before returning

Online orders are never marked `Paid` from a frontend redirect or client callback. Confirmation relies on Razorpay's `payment.captured` webhook at `POST /api/payments/webhook`, which is mounted before `express.json()` using `express.raw({ type: "application/json" })` so the raw payload is preserved.

`payment.controller.ts` checks the `x-razorpay-signature` header against the raw body using HMAC-SHA256 (`RAZORPAY_WEBHOOK_SECRET`) and `crypto.timingSafeEqual`, requires `x-razorpay-event-id`, and `payment.service.ts` verifies that the captured amount (`totalAmount * 100`), currency (`INR`), and `payment.status` (`captured`) match the store order.

To avoid marking the same order twice when Razorpay retries or sends duplicate deliveries, all updates run inside one MongoDB transaction with three guards:
1. Check `WebhookEvent.exists({ eventId })` (backed by a unique index on `eventId`). Already-seen events return HTTP `200` right away.
2. Enforce a unique sparse index on `Payment.razorpayPaymentId` and check `order.paymentStatus === "paid"`. If the same payment ID was already captured, the event ID is recorded and the handler exits cleanly.
3. If the order was already cancelled (for example, reservation expired before the capture webhook arrived), the payment is saved as `refund_pending` for manual reconciliation rather than marking a cancelled order as `Paid`.

## Assumptions

- `ONLINE` orders move `Pending` → `Paid` only via the Razorpay webhook, then `Shipped` → `Delivered` (or `Cancelled`). `COD` orders move `Pending` → `Shipped` → `Delivered` (marked `paid` upon delivery) or `Cancelled`.
- Leads follow `New` → `Contacted` → `Converted` / `Lost`.
- Deleting a product in Admin sets `isActive: false` (soft-delete) so existing order records keep working, and categories are stored in the `categories` collection (`POST /api/categories` or seeded in MongoDB).
- Dashboard counts (`ordersToday`, `revenueThisMonth`) and `"Today's follow-ups"` use `Asia/Kolkata` (IST).

## Deployment

Run the Express API as a persistent Node process (`npm --prefix server run build && npm --prefix server start`) so the 60-second `expireReservations` interval stays running. Build and start the Next.js app separately (`npm --prefix client run build && npm --prefix client start`), pointing `API_URL` to the live API and `CLIENT_URL` to the live storefront over HTTPS. In the Razorpay TEST dashboard, point the `payment.captured` webhook to `<API_URL>/api/payments/webhook` with the same `RAZORPAY_WEBHOOK_SECRET`.
