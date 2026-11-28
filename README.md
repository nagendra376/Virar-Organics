# Virar Organics

A small organic food store with customer checkout, an admin panel, and a bulk enquiry CRM.

## Stack and local setup

The storefront and staff screens use Next.js App Router, TypeScript, and Tailwind CSS. The API uses Express, Mongoose, and MongoDB. Payments support Cash on Delivery and Razorpay TEST.

Use Node.js 24 and a MongoDB replica set. Run these commands from the repository root on a fresh checkout.

```bash
npm --prefix server ci
npm --prefix client ci
cp -n server/.env.example server/.env
cp -n client/.env.example client/.env
```

Fill in `server/.env` with the MongoDB connection, JWT secret, Razorpay TEST credentials, and storefront origin. For local development, use `http://localhost:3000` for `CLIENT_URL` and point the client's `API_URL` at the Express server. The API defaults to port 5000. The webhook secret must match the endpoint registered in the Razorpay TEST dashboard.

Start the API and client in separate terminals.

```bash
npm --prefix server run dev
npm --prefix client run dev
```

| Area | Path | Access |
| --- | --- | --- |
| Storefront | `/` | Public |
| Bulk order enquiry | `/bulk-enquiry` | Public |
| Checkout and order history | `/checkout`, `/orders` | Customer |
| Dashboard, products, and orders | `/admin`, `/admin/products`, `/admin/orders` | Admin |
| Leads, notes, and follow-ups | `/staff/leads` | Admin and Sales Executive |

## Database collections

| Collection | Data |
| --- | --- |
| Users | Accounts, password hashes, and roles |
| Categories | Product categories and slugs |
| Products | Catalog details, prices, available stock, and category references |
| Orders | Customer and delivery details, item snapshots, totals, status, and reservation state |
| Payments | Razorpay order and payment IDs, amount, and capture or refund status |
| Webhook events | Unique gateway event IDs used to recognize repeat deliveries |
| Leads | Bulk enquiries, lead status, and follow-up dates |
| Lead notes | Notes attached to a lead, with author and creation date |

## Required reliability scenarios

### Two customers try to buy the last unit

Checkout conditionally decrements available stock only when it is at least the requested quantity. The stock changes and order creation run in one MongoDB transaction. If another checkout takes the last unit, the losing request returns HTTP 409 and the transaction rolls back any other items it reserved. Cancellation restores stock in a transaction and records that it was restored.

In a disposable MongoDB replica set, two customer accounts sent concurrent COD checkouts for the last unit of a test product. One returned HTTP 201, one returned HTTP 409, and stock finished at zero. Two concurrent cancellation attempts then restored exactly one unit.

### Payment completes after the browser closes

The API accepts signed Razorpay `payment.captured` events at `POST /api/payments/webhook`. It verifies the signature against the raw request body, matches the gateway order to the store order, and checks the amount and currency. The order, payment, and webhook event are updated in one transaction. A unique event ID and a check against the recorded payment ID prevent repeated deliveries from confirming the same payment twice.

A local gateway fixture delivered a signed event directly to the running API with no browser callback. Concurrent copies of the same event both returned HTTP 200 while recording the payment once. A late capture after reservation expiry left the order cancelled and stock restored, and recorded `refund_pending` for manual reconciliation.

To verify delivery from Razorpay itself, register the deployed API webhook URL in the Razorpay TEST dashboard with `payment.captured` and a matching webhook secret. Complete a TEST payment, close the checkout tab, then reopen **My Orders** and check that the order reaches **Paid**. The local check used a gateway fixture.

## Deployment

Run the Express API as a long-lived Node service so the reservation expiry job can run. Build each service with its own `npm run build` and start it with `npm start`. Set the client's `API_URL` to the deployed API address and the API's `CLIENT_URL` to the storefront origin. Configure HTTPS on both and supply credentials through the hosting provider's environment settings. Verify all three account roles and the Razorpay TEST webhook against the live URLs.

## Assignment answers

### A. Hostinger business email goes to spam

1. Check the domain's authoritative nameservers to see whether DNS is managed at GoDaddy, Hostinger, or elsewhere.
2. In Hostinger hPanel, get the domain's required mail records and verify the MX entries in the active DNS zone.
3. Publish one SPF record for the domain that authorizes Hostinger and any other services that legitimately send its mail.
4. Publish the DKIM records from hPanel and verify outgoing messages carry a valid signature for the domain.
5. Add DMARC in monitoring mode and review reports for SPF or DKIM alignment before tightening the policy.
6. Send test messages to Gmail and Outlook, inspect authentication results in the headers, and check bounces, sender reputation, and recent sending patterns if spam placement continues. [Hostinger Mail DNS setup](https://www.hostinger.com/support/8671319-set-up-a-domain-for-hostinger-email-manually/) · [Hostinger spam troubleshooting](https://www.hostinger.com/support/3423286-what-to-do-if-sending-emails-go-to-spam/)

### B. A 502 Bad Gateway appears during a sale

1. Reproduce the error from outside the server. Record the time, affected routes, and whether both the storefront and API are affected.
2. Check the gateway and application logs around that time. Note upstream connection failures, application crashes, and recent deployments.
3. Call the app's health endpoint directly from the gateway host or network. Check the process, listening port, and upstream configuration.
4. Check CPU, memory, disk, and database availability. Determine whether the service crashed, stopped responding under load, or lost a dependency.
5. If a release caused the incident, roll back. If a process crashed or capacity is exhausted, restore the process or add capacity based on the evidence.
6. Verify the storefront and checkout from outside the server, reconcile any payments or orders affected during the incident, and monitor errors after recovery.

### C. Unfinished work and improvements

1. The checkout race and signed webhook path passed on a disposable MongoDB replica set with a simulated gateway.
2. A payment from Razorpay TEST into the public deployment still needs to be verified with the checkout tab closed.
3. The public storefront and admin links and the five-minute recording still need to be prepared.
4. Refunds for late captures or cancelled paid orders currently require manual reconciliation in Razorpay.
5. With more time, I would automate the browser smoke checks for all three roles and the required reliability scenarios.
6. I would add alerts for failed webhook deliveries and a small reconciliation view for payments awaiting a refund.
