# Frontend Token Handling Guide
## HttpOnly Cookie Authentication — Admin Dashboard

---

## Overview

The Dashboard no longer stores the JWT token in `localStorage` or `sessionStorage`.  
The token is now stored inside an **HttpOnly Cookie**, set automatically by the backend on login.

> **Important:** JavaScript **cannot read or write** the `token` cookie — this is intentional.  
> The browser handles it automatically and sends it with every request to the backend.

---

## How It Works (Flow Diagram)

```
User fills Login Form
        │
        ▼
POST /api/auth/login  ──────────────────────────────────────────►  Backend
{ email, password }                                                validates credentials
credentials: 'include'                                                    │
                                                                   Sets HttpOnly Cookie:
◄──────────────────────────────────────────────────────────────   Set-Cookie: token=<JWT>
{ message: "you are logedin" }                                     httpOnly=true
                                                                   secure=true (prod)
        │                                                          sameSite=Lax/None
        ▼
isAuthenticated = true
        │
        ▼
GET /api/user/profile  ─────────────────────────────────────────►  Backend
credentials: 'include'                                             reads cookie automatically
(cookie sent automatically by browser)                             verifies JWT
        │                                                                 │
◄──────────────────────────────────────────────────────────────   returns user profile
{ data: { id, name, role, ... } }
        │
        ▼
Load Dashboard UI
```

---

## Key Rules for Every `fetch` Call

### ✅ Always include `credentials: 'include'`

Every API request to the backend **must** include this option so the browser sends the cookie:

```javascript
// ✅ CORRECT — cookie is sent automatically
const res = await fetch('/api/product', {
  credentials: 'include'
});
```

```javascript
// ❌ WRONG — cookie is NOT sent, request will fail with 401
const res = await fetch('/api/product');
```

### ❌ Never send `Authorization` header

```javascript
// ❌ OLD WAY — do not do this anymore
const res = await fetch('/api/product', {
  headers: { 'Authorization': `Bearer ${authToken}` }
});

// ✅ NEW WAY
const res = await fetch('/api/product', {
  credentials: 'include'
});
```

---

## Auth Functions Reference

### 1. Login — `handleLogin(e)`

Located in [`src/app.js`](src/app.js)

```javascript
async function handleLogin(e) {
  e.preventDefault();

  const res = await fetch('/api/auth/login', {
    method: 'POST',
    credentials: 'include',              // required to receive the cookie
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();

  if (!res.ok) throw new Error(data.message || 'Login failed');

  // The token is now stored in the HttpOnly cookie — no localStorage needed
  isAuthenticated = true;
  await validateTokenAndLoad();
}
```

> **Note:** The JSON response from `/api/auth/login` **does not contain the token**.  
> The token is delivered via `Set-Cookie` header and stored by the browser automatically.

---

### 2. Session Validation on Page Load — `validateTokenAndLoad()`

On every page load, the dashboard immediately calls this to check if a valid session exists:

```javascript
async function validateTokenAndLoad() {
  try {
    // The browser automatically attaches the cookie — no manual token handling
    const res = await fetch('/api/user/profile', {
      credentials: 'include'
    });

    if (!res.ok) throw new Error('Session expired'); // silent — no toast shown

    const data = await res.json();
    currentUser = data.data;

    if (currentUser.role !== 'admin') {
      throw new Error('Access denied. Only administrators can access this dashboard.');
    }

    showMainApp();
    await loadCatalogs();
    switchSection('overview');

  } catch (error) {
    // Only show toast for real errors (e.g. role mismatch)
    // 'Session expired' is handled silently — user just sees the login screen
    if (error.message !== 'Session expired') {
      showToast('Session Error', error.message, 'error');
    }
    isAuthenticated = false;
    currentUser = null;
    showLogin();
  }
}
```

**Behavior on page refresh:**

| Scenario | Result |
|---|---|
| Cookie exists & valid | Dashboard loads automatically (no login needed) |
| Cookie missing or expired | Login screen shown silently (no error toast) |
| Cookie valid but role is not `admin` | Error toast shown, redirected to login |

---

### 3. Logout — `handleLogout()`

Logout **must call the backend** to clear the HttpOnly cookie.  
You cannot delete an HttpOnly cookie from JavaScript directly.

```javascript
async function handleLogout() {
  isAuthenticated = false;
  currentUser = null;

  // This tells the backend to clear the cookie
  await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'include'   // required so backend knows which session to clear
  });

  showLogin();
}
```

> **Warning:** Never try to clear the cookie manually with `document.cookie = 'token=; expires=...'`.  
> The `HttpOnly` flag prevents JavaScript from modifying it. Only the backend can clear it.

---

## Global State

The token itself is **never stored in JavaScript**. Session state is tracked with:

```javascript
let isAuthenticated = false;   // true after successful login
let currentUser = null;        // { id, name, email, role, ... }
```

| Old Approach | New Approach |
|---|---|
| `let authToken = localStorage.getItem('token')` | `let isAuthenticated = false` |
| `localStorage.setItem('token', token)` | *(browser sets cookie automatically)* |
| `localStorage.removeItem('token')` | `POST /api/auth/logout` |
| `headers: { Authorization: Bearer ${authToken} }` | `credentials: 'include'` |

---

## Adding a New API Fetch Call

When adding any new `fetch` call to the dashboard, use this template:

```javascript
// Template for authenticated GET request
async function fetchSomeData() {
  try {
    const res = await fetch('/api/some-endpoint', {
      credentials: 'include'        // ← always required
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Request failed');

    // use data...
  } catch (err) {
    showToast('Error', err.message, 'error');
  }
}

// Template for authenticated POST/PUT/PATCH request
async function saveData(payload) {
  try {
    const res = await fetch('/api/some-endpoint', {
      method: 'POST',
      credentials: 'include',       // ← always required
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Save failed');

    showToast('Success', 'Saved successfully', 'success');
  } catch (err) {
    showToast('Error', err.message, 'error');
  }
}
```

---

## CORS Requirement (Backend)

For the browser to send cookies on cross-origin requests, the backend **must** have:

```javascript
// In Ecommerce-Project/app.js
app.use(cors({
  origin: process.env.FRONTEND_URL,  // must be an explicit URL, not '*'
  credentials: true                  // must be true
}));
```

> **Caution:** If the backend uses `origin: '*'` with `credentials: true`, browsers will reject the request.  
> Always set `origin` to the exact frontend URL (e.g., `http://localhost:5173`).

---

## Cookie Properties (Set by Backend)

| Property | Development | Production |
|---|---|---|
| `httpOnly` | `true` | `true` |
| `secure` | `false` | `true` (HTTPS only) |
| `sameSite` | `Lax` | `None` |
| `maxAge` | 7 days (604800000 ms) | 7 days (604800000 ms) |

---

## Debugging Tips

### Cookie not being sent?
1. Open DevTools → **Application** → **Storage** → **Cookies**
2. Confirm the `token` cookie exists and has the `HttpOnly` flag ✓
3. Confirm `credentials: 'include'` is present on your `fetch` call
4. Confirm the backend CORS `origin` matches the frontend URL exactly

### Getting 401 "No Token Provided"?
- The cookie is missing or expired → user needs to log in again
- `credentials: 'include'` is missing from your `fetch` call

### Getting 403 "Token invalid or expired"?
- The JWT has expired (7-day lifetime) → user must log in again
- The `JWT_SECRET` on the backend was changed → all sessions invalidated

---

## Security Summary

| Attack | Protection |
|---|---|
| XSS (JavaScript reads token) | `HttpOnly` flag blocks all `document.cookie` access |
| CSRF | `sameSite: Lax/None` + backend CORS `credentials` policy |
| Token exposure in network logs | Token not included in JSON response body |
| Token in browser history | Token not in URL or query parameters |

---

## References

- [MDN — Using HTTP Cookies](https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies)
- [MDN — Fetch API: credentials](https://developer.mozilla.org/en-US/docs/Web/API/fetch#credentials)
- [MDN — Set-Cookie Header](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Set-Cookie)
- [OWASP — Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
