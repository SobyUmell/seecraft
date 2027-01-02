# SeeCraft Pro

One verified YooKassa payment adds one calendar month for ₽499. No payment method is stored. Early renewal extends the current expiry, with UTC dates clamped to the last day of the target month.

Free accounts keep all existing tools. Creating or inserting new Pro blocks requires active access. Expiry preserves editing, deletion and publishing of existing blocks. Each retained block must keep its project, node ID and type. Saved templates containing Pro blocks require Pro to insert again.

## Configure the API

Run `pnpm db:generate` and `pnpm --filter @repo/db db:deploy` against the intended database before starting the API. Set these server variables in the API environment, keeping keys out of Git and browser configuration.

```dotenv
YOOKASSA_MODE=test
YOOKASSA_SHOP_ID=YOUR_SHOP_ID
YOOKASSA_SECRET_KEY=YOUR_API_KEY
WEB_ORIGIN=https://your-web-host.example
```

The first trusted web origin receives the browser redirect. Configure [YooKassa notifications](https://yookassa.ru/developers/using-api/webhooks) for payment.succeeded and payment.canceled at the public HTTPS API endpoint `/api/billing/webhook`. Restart the API after changing credentials. Checkout stays unavailable without a matching mode and key.

Use a separate test environment. Check the redirect, cancellation, delayed notifications, duplicate callbacks, return after sign-in and manual renewal with the test shop. The API checks each pending payment with YooKassa and only credits a matching paid order once. Test and live subscriptions are separate. Check the merchant's receipt configuration before enabling live checkout. This integration does not send receipt line items or automate refunds. For live operation set mode to `live` and supply the matching shop ID and secret.

## Routes

- GET `/api/billing` returns the signed-in account's access, expiry, pending status and checkout availability.
- POST `/api/billing/checkout` creates or resumes the account's pending payment.
- POST `/api/billing/check` verifies the pending payment or the signed-in account's specified order.
- POST `/api/billing/webhook` accepts notifications. A notification payload alone never grants access.
