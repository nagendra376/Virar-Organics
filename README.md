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
