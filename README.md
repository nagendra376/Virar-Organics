# Virar Organics

## Demo data

For a demo database, set `MONGODB_URI` and the three demo password variables shown in [server/.env.example](server/.env.example). Use a MongoDB replica set so the sample orders and their stock deductions can be inserted in a transaction.

Run from the repository root.

```bash
npm --prefix server ci
npm --prefix server run seed:demo
```

| Role | Login | Password variable |
| --- | --- | --- |
| Admin | `admin@virarorganics.example` | `DEMO_ADMIN_PASSWORD` |
| Sales Executive | `sales@virarorganics.example` | `DEMO_SALES_PASSWORD` |
| Customer | `customer@virarorganics.example` | `DEMO_CUSTOMER_PASSWORD` |

The seed adds 10 products, 5 leads, and 3 COD orders. It leaves existing records and passwords in place on reruns. The demo customer owns the three sample orders.

## Required reliability scenarios

### Two customers try to buy the last unit

Checkout conditionally decrements available stock only when it is at least the requested quantity. The stock changes and order creation run in one MongoDB transaction. If another checkout takes the last unit, the losing request returns HTTP 409 and the transaction rolls back any other items it reserved. Cancellation restores stock in a transaction and records that it was restored.

In a disposable MongoDB replica set, two customer accounts sent concurrent COD checkouts for the seeded last unit of mustard oil. One returned HTTP 201, one returned HTTP 409, and stock finished at zero. Two concurrent cancellation attempts then restored exactly one unit.

### Payment completes after the browser closes

The API accepts signed Razorpay `payment.captured` events at `POST /api/payments/webhook`. It verifies the signature against the raw request body, matches the gateway order to the store order, and checks the amount and currency. The order, payment, and webhook event are updated in one transaction. A unique event ID and a check against the recorded payment ID prevent repeated deliveries from confirming the same payment twice.

A local gateway fixture delivered a signed event directly to the running API with no browser callback. Concurrent copies of the same event both returned HTTP 200 while recording the payment once. A late capture after reservation expiry left the order cancelled and stock restored, and recorded `refund_pending` for manual reconciliation.

To verify delivery from Razorpay itself, register the deployed API webhook URL in the Razorpay TEST dashboard with `payment.captured` and a matching webhook secret. Complete a TEST payment, close the checkout tab, then reopen **My Orders** and check that the order reaches **Paid**. The local check used a gateway fixture.
