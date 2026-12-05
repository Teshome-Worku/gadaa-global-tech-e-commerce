# Gadaa Global Technologies — Admin & Inventory Operations Guide

## 1. Provisioning the First Administrator

There is intentionally **no public admin registration page**. Provision the initial administrator via CLI against PostgreSQL (`DIRECT_URL` or `DATABASE_URL` in `.env`):

```bash
npm run admin:provision -- --email="admin@gadaatech.com" --name="Gadaa Admin" --password="YourStrongPassword123!" --role=ADMIN
```

Or using environment variables:

```bash
ADMIN_PROVISION_EMAIL="admin@gadaatech.com" \
ADMIN_PROVISION_NAME="Gadaa Admin" \
ADMIN_PROVISION_PASSWORD="YourStrongPassword123!" \
ADMIN_PROVISION_ROLE="ADMIN" \
npm run admin:provision
```

Passwords must be at least 10 characters and are hashed using `crypto.scrypt` with a 16-byte per-user random salt.

## 2. Roles & Access Control

- **`ADMIN`**: Full access to `/admin`, `/admin/orders`, `/admin/inventory` (stock adjustments + low-stock threshold configuration), and `/admin/staff` (create/deactivate `STAFF` and `ADMIN` accounts).
- **`STAFF`**: Access to `/admin`, `/admin/orders` (view, filter, update order & payment statuses), and `/admin/inventory` (view stock, adjust physical stock with required reason, review stock movements). Cannot access `/admin/staff`, `POST/PATCH /api/admin/staff`, or `PATCH /api/admin/inventory/settings`.

## 3. Order Lifecycle & Inventory Consistency

- **Checkout (`PENDING_CONFIRMATION`)**: Physical on-hand inventory (`Inventory.quantity`) is reserved via `Inventory.reservedQuantity += qty` (and logged in `StockMovement` as `ORDER_RESERVED`). Items marked `Available on Request` (`isOnRequest = true`) do not deduct physical stock.
- **Fulfillment transitions**:
  - `STORE_PICKUP`: `PENDING_CONFIRMATION -> CONFIRMED -> PROCESSING -> READY_FOR_PICKUP -> COMPLETED`
  - `DELIVERY`: `PENDING_CONFIRMATION -> CONFIRMED -> PROCESSING -> OUT_FOR_DELIVERY -> COMPLETED`
  - (`CONFIRMED` may also transition directly to `READY_FOR_PICKUP` / `OUT_FOR_DELIVERY`, and any uncompleted order may be `CANCELLED`.)
- **Completion (`COMPLETED`)**: Atomically deducts `quantity -= qty` and `reservedQuantity -= qty` once (`Order.inventoryDeductedAt`), recording `ORDER_FULFILLED`. Completed orders cannot be cancelled.
- **Cancellation (`CANCELLED`)**: Atomically releases `reservedQuantity -= qty` once (`Order.inventoryReleasedAt`), recording `ORDER_CANCELLED_RELEASE` while preserving the order record. Repeated cancellations are rejected.
