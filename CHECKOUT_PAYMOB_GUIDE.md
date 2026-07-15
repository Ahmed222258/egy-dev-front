# Frontend Checkout → Paymob Guide
## "Click Checkout → Land on Paymob" Flow

---

## Overview

When the user clicks **Checkout**, the frontend must:

1. **Create an Order** — `POST /api/orders` with items + shipping address
2. **Create a Payment Session** — `POST /api/payment/create` with the returned `orderId`
3. **Redirect immediately** to the `checkoutUrl` returned by the backend

> The backend handles everything with Paymob — the frontend only needs the `orderId`.  
> You never touch Paymob directly. You only redirect the browser to the URL the backend gives you.

---

## Flow Diagram

```
User clicks "Checkout"
        │
        ▼
POST /api/orders                ─────────────────────────────────►  Backend
{ items, shippingAddress }                                          Creates Order in DB
credentials: 'include'                                              Reserves stock
        │                                                                  │
◄───────────────────────────────────────────────────────────────── { data: { _id: "ORDER_ID" } }
        │
        ▼
POST /api/payment/create        ─────────────────────────────────►  Backend
{ orderId: "ORDER_ID" }                                             Calls Paymob Intention API
credentials: 'include'                                              Gets clientSecret + intentionId
        │                                                                  │
◄───────────────────────────────────────────────────────────────── { checkoutUrl: "https://accept.paymob.com/...", intentionId: "..." }
        │
        ▼
window.location.href = checkoutUrl
        │
        ▼
User is now ON Paymob's checkout page (card, wallet, etc.)
        │
        ▼  (after payment)
Paymob redirects browser to:
GET /api/payment/callback?success=true&merchant_order_id=ORDER_ID
        │
        ▼
Backend redirects browser to:
FRONTEND_URL/order/ORDER_ID?status=success   (or ?status=failure)
```

---

## Step 1 — Create the Order

```javascript
// POST /api/orders
// credentials: 'include' is required (HttpOnly cookie auth)
async function createOrder(cartItems, shippingAddress) {
  const res = await fetch('/api/orders', {
    method: 'POST',
    credentials: 'include',                        // required
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: cartItems.map(item => ({
        product:  item.product._id,                // MongoDB ObjectId string
        quantity: item.quantity,
        variant: {                                  // optional
          size:  item.selectedSize  || undefined,
          color: item.selectedColor || undefined,
        },
      })),
      shippingAddress: {
        address: shippingAddress.street,
        city:    shippingAddress.city,
        country: shippingAddress.country,
      },
    }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to create order');

  return data.data._id; // <-- this is your orderId
}
```

**Response shape:**
```json
{
  "message": "Order placed successfully",
  "data": {
    "_id": "60d0fe4f5311236168a109cf",
    "status": "pending",
    "totalAmount": 750
  }
}
```

The only value you need: **`data.data._id`** — that's your `orderId`.

---

## Step 2 — Create a Payment Session

```javascript
// POST /api/payment/create
async function createPaymentSession(orderId) {
  const res = await fetch('/api/payment/create', {
    method: 'POST',
    credentials: 'include',                        // required
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to create payment session');

  return data.checkoutUrl; // <-- redirect the user here
}
```

**Response shape:**
```json
{
  "message": "Payment session created",
  "checkoutUrl": "https://accept.paymob.com/unifiedcheckout/?publicKey=egy_pk_test_...&clientSecret=...",
  "intentionId": "9938271"
}
```

The only value you need: **`checkoutUrl`** — redirect the browser to it.

---

## Step 3 — Redirect to Paymob

```javascript
window.location.href = checkoutUrl;
```

Done. The user now sees Paymob's payment form.

---

## Complete Checkout Function (Copy-Paste Ready)

```javascript
async function handleCheckout(cartItems, shippingAddress) {
  try {
    // 1. Create the order
    const orderId = await createOrder(cartItems, shippingAddress);

    // 2. Create a Paymob payment session
    const checkoutUrl = await createPaymentSession(orderId);

    // 3. Send user to Paymob
    window.location.href = checkoutUrl;

  } catch (err) {
    console.error('Checkout failed:', err.message);
    alert(err.message || 'Checkout failed. Please try again.');
  }
}
```

### React example (with loading state):

```jsx
const handleCheckout = async () => {
  setLoading(true);
  setError('');

  try {
    // Step 1: Create order — only orderId matters
    const orderRes = await fetch('/api/orders', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, shippingAddress }),
    });
    const orderData = await orderRes.json();
    if (!orderRes.ok) throw new Error(orderData.message || 'Order failed');

    const orderId = orderData.data._id;   // the only value needed

    // Step 2: Create payment session — only checkoutUrl matters
    const payRes = await fetch('/api/payment/create', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId }),
    });
    const payData = await payRes.json();
    if (!payRes.ok) throw new Error(payData.message || 'Payment session failed');

    // Step 3: Go to Paymob — no more React after this line
    window.location.href = payData.checkoutUrl;

  } catch (err) {
    setError(err.message);
    setLoading(false);
  }
};
```

---

## What `items` Looks Like

```javascript
// Your cart item:
// { product: { _id: "...", productName: "Jersey" }, quantity: 2, selectedSize: "M" }

const items = cartItems.map(item => ({
  product:  item.product._id,         // string — MongoDB ObjectId
  quantity: item.quantity,            // number
  variant: {
    size:  item.selectedSize  || undefined,
    color: item.selectedColor || undefined,
  },
}));
```

| Cart field | Order field |
|---|---|
| `item.product._id` | `items[].product` |
| `item.quantity` | `items[].quantity` |
| `item.selectedSize` | `items[].variant.size` |
| `item.selectedColor` | `items[].variant.color` |

---

## What Happens After Paymob?

After the user completes (or fails) payment on Paymob:

| Result | Paymob sends browser to |
|---|---|
| ✅ Paid | `/api/payment/callback?success=true&merchant_order_id=ORDER_ID` |
| ❌ Failed | `/api/payment/callback?success=false&merchant_order_id=ORDER_ID` |

The backend then redirects the browser to your frontend:

| Result | Frontend URL |
|---|---|
| ✅ Paid | `FRONTEND_URL/order/ORDER_ID?status=success` |
| ❌ Failed | `FRONTEND_URL/order/ORDER_ID?status=failure` |

> **You need a page at `/order/:orderId`** that reads `?status=` and shows the result.

### Reading the result:

```javascript
// On your /order/:orderId page
const params = new URLSearchParams(window.location.search);
const status  = params.get('status');  // 'success' | 'failure'
const orderId = window.location.pathname.split('/').pop();

if (status === 'success') {
  // Show thank you, clear cart
} else {
  // Show failure + offer retry
}
```

### Retry button (payment failed):

```javascript
async function retryPayment(orderId) {
  const res = await fetch(`/api/payment/retry/${orderId}`, {
    method: 'POST',
    credentials: 'include',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Retry failed');
  window.location.href = data.checkoutUrl;  // same redirect pattern
}
```

---

## Error Reference

| Error Message | Cause | Fix |
|---|---|---|
| `orderId is required` | Forgot to send `orderId` | Make sure Step 1 runs first |
| `Order not found` | Wrong `orderId` | Use `_id` from Step 1 response |
| `You do not own this order` | Wrong user logged in | User must own the order |
| `Order is already paid` | Trying to pay twice | Show order status page |
| `Insufficient stock` | Item sold out since cart was loaded | Reload cart, show stock error |
| `401 Unauthorized` | No session / cookie expired | Redirect to `/login` |
| `PAYMOB_PUBLIC_KEY is not configured` | Backend `.env` misconfiguration | Backend team must fix |

---

## Quick Checklist

```
[ ] POST /api/orders  →  save data.data._id as orderId
[ ] POST /api/payment/create { orderId }  →  get checkoutUrl
[ ] window.location.href = checkoutUrl   →  user lands on Paymob
[ ] Create /order/:orderId page to handle ?status=success / ?status=failure
[ ] Every fetch has credentials: 'include'
[ ] Never call Paymob directly from frontend
```
