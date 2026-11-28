# Virar Organics

An online organic food store with customer checkout, role-based admin order/inventory management, and a mini CRM for bulk enquiries.

## Tech stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- **Backend:** Node.js 24, Express 5, TypeScript, Mongoose 9, MongoDB (replica set)
- **Auth & validation:** JWT (`httpOnly` session cookie in Next.js), `bcryptjs`, Zod, `helmet`, `express-rate-limit`
- **Payments:** Cash on Delivery (COD) and Razorpay (TEST mode only)

## How to run locally

Use **Node.js 24** and a **MongoDB replica set** (MongoDB Atlas or a local replica set; required for multi-document transactions).

1. Install dependencies and copy environment templates from the repository root:

```bash
npm --prefix server ci
npm --prefix client ci
cp -n server/.env.example server/.env
cp -n client/.env.example client/.env
```

2. Configure environment variables:

- **`server/.env`**
  - `MONGODB_URI`: MongoDB replica set connection string
  - `JWT_SECRET`: Secret key for signing JWTs
  - `RAZORPAY_KEY_ID`: Razorpay TEST key (`rzp_test_...`; live keys are rejected)
  - `RAZORPAY_KEY_SECRET`: Razorpay TEST key secret
  - `RAZORPAY_WEBHOOK_SECRET`: Secret matching your Razorpay TEST webhook configuration
  - `CLIENT_URL`: Storefront origin (`http://localhost:3000` for local dev)
  - `PORT`: API port (defaults to `5000`)
- **`client/.env`**
  - `API_URL`: Express API base URL (`http://localhost:5000` for local dev)

3. Start the API and storefront in separate terminals:

```bash
npm --prefix server run dev
npm --prefix client run dev
```

For production builds, run `npm run build` and `npm start` inside both `server/` and `client/`.

## Application routes & role access

| Area | Route(s) | Access |
| --- | --- | --- |
| Storefront & product detail | `/`, `/products/[slug]` | Public |
| Bulk order enquiry | `/bulk-enquiry` | Public |
| Auth | `/login`, `/signup` | Public |
| Cart, checkout & order history | `/cart`, `/checkout`, `/orders` | Customer |
| Dashboard, products & orders | `/admin`, `/admin/products`, `/admin/orders` | Admin only |
| Leads, notes & follow-ups | `/staff/leads`, `/staff/leads/[id]/notes` | Admin & Sales Executive |

Role checks are enforced on every API route via `authenticate` and `authorize(...)` middleware (`sales_executive` receives HTTP `403` on all product, category, order, and dashboard endpoints).

## Database collections

| Collection | Key fields & purpose |
| --- | --- |
| `users` | `name`, `email` (unique), `passwordHash`, `phone`, `role` (`customer`, `admin`, `sales_executive`) |
| `categories` | `name` (unique), `slug` (unique), `isActive` |
| `products` | `name`, `slug` (unique), `description`, `category` (ref `Category`), `unit`, `price`, `stock`, `isActive` |
| `orders` | `orderNumber` (unique), `user` (ref `User`), `items[]` (product snapshot + quantity), `shippingAddress`, `subtotal`, `deliveryFee`, `totalAmount`, `paymentMethod` (`ONLINE` \| `COD`), `paymentStatus`, `paidAt`, `orderStatus` (`Pending` \| `Paid` \| `Shipped` \| `Delivered` \| `Cancelled`), `razorpayOrderId`, `stockRestored`, `reservationExpiresAt` |
| `payments` | `order` (ref `Order`), `gateway` (`razorpay`), `razorpayOrderId`, `razorpayPaymentId` (unique sparse), `amount` (paise), `status` (`created` \| `captured` \| `failed` \| `refunded` \| `refund_pending`) |
| `webhookevents` | `eventId` (unique), `eventType`, `processedAt` for webhook idempotency |
| `leads` | `name`, `phone`, `email`, `productName`, `quantity`, `message`, `status` (`New` \| `Contacted` \| `Converted` \| `Lost`), `followUpDate` |
| `leadnotes` | `lead` (ref `Lead`), `author` (ref `User`), `note`, timestamps |

## Solutions to Problems 1 & 2

### Problem 1: Two customers try to buy the last unit at the same time

- **Atomic conditional decrement inside a transaction:** When creating an order (`POST /api/orders`), `order.service.ts` merges duplicate product IDs in the cart and runs `reserveStock` + `Order.create` inside a single MongoDB transaction (`session.withTransaction`).
- For each cart item, `inventory.service.ts` executes `Product.findOneAndUpdate({ _id, isActive: true, stock: { $gte: item.quantity } }, { $inc: { stock: -item.quantity } }, { new: true, session })`.
- MongoDB locks the product document during the update, so only one concurrent buyer can decrement the last unit to `0`. The second request either gets `null` (or hits a write conflict and retries to see `stock: 0`), throws HTTP `409` (`"Product unavailable or insufficient stock"`), and the transaction rolls back all reserved items for that order.
- **Reservation expiry & cancellation:** `ONLINE` orders hold stock for 10 minutes (`reservationExpiresAt`). A background job (`expireReservations` running every 60 seconds in `server.ts`) cancels expired unpaid online orders and restores stock transactionally. Manual cancellation by Admin also runs in a transaction with a `stockRestored: false` guard so stock can never be restored twice.

### Problem 2: Payment succeeds, but the customer closes the browser before returning

- **Webhook as source of truth:** `ONLINE` orders are not confirmed via a client callback. Instead, `POST /api/payments/webhook` (mounted before `express.json()` using `express.raw({ type: "application/json" })`) processes Razorpay `payment.captured` events directly from Razorpay's servers.
- **Verification:** `payment.controller.ts` verifies the `x-razorpay-signature` header against the raw request body using HMAC-SHA256 (`RAZORPAY_WEBHOOK_SECRET`) and `crypto.timingSafeEqual`, requires `x-razorpay-event-id`, and checks that `payment.amount === Math.round(order.totalAmount * 100)`, `payment.currency === "INR"`, and `payment.status === "captured"`.
- **Avoiding duplicate updates:** Inside a MongoDB transaction (`payment.service.ts`):
  1. It checks `WebhookEvent.exists({ eventId })` (backed by a unique index on `eventId`). Repeat deliveries of the same event return `200` without modifying the order.
  2. It checks `Payment.razorpayPaymentId` (backed by a unique sparse index) and `order.paymentStatus`. If the payment ID is already recorded as `captured`/`refund_pending`/`refunded`, it records the event ID and exits cleanly.
  3. If the order was already cancelled due to reservation expiry before the capture arrived, it marks the payment `refund_pending` for manual refund reconciliation instead of reopening a cancelled order.
  4. Otherwise, it marks `Payment.status = "captured"`, `Order.paymentStatus = "paid"`, `Order.orderStatus = "Paid"`, `Order.paidAt = new Date()`, and inserts the `WebhookEvent` atomically.

## Assumptions

- **Order status flow:** `ONLINE` orders move from `Pending` → `Paid` only via the verified Razorpay webhook, then `Shipped` → `Delivered` (or `Cancelled`). `COD` orders move `Pending` → `Shipped` → `Delivered` (marking `paymentStatus: "paid"` on delivery) or `Cancelled`.
- **Lead status flow:** Leads transition `New` → `Contacted` → `Converted` / `Lost`, and both `Admin` and `Sales Executive` can update status, follow-up dates, and notes.
- **Soft-delete & categories:** Deleting a product in Admin sets `isActive: false` so historical orders remain intact. Categories are fetched from `categories` (create via `POST /api/categories` or seed in MongoDB).
- **Timezone:** Dashboard metrics (`ordersToday`, `revenueThisMonth`) and `"Today's follow-ups"` use `Asia/Kolkata` (IST).

## Deployment

Run the Express API as a long-lived Node service (`npm --prefix server run build && npm --prefix server start`) so the 60-second `expireReservations` interval stays active, and run Next.js (`npm --prefix client run build && npm --prefix client start`) with `API_URL` pointing to the deployed API and `CLIENT_URL` set to the deployed storefront origin over HTTPS. Register `<API_URL>/api/payments/webhook` in the Razorpay TEST dashboard for the `payment.captured` event with a matching `RAZORPAY_WEBHOOK_SECRET`.
