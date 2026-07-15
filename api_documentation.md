# API Documentation

This document outlines the API endpoints, request requirements, and response structures for the E-commerce Project backend.

## Base URL
All API paths are prefixed with `/api` (unless specified otherwise).

---

## 1. Authentication (`/api/auth`)

### Post Login
* **URL:** `/api/auth/login`
* **Method:** `POST`
* **Auth Required:** No (Rate limited)
* **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "message": "you are logedin",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```
* **Error Responses:**
  * `400 Bad Request`: `{"message": "Email and password are required"}` or `{"message": "Email or Password invalid"}`
  * `403 Forbidden`: `{"message": "Please verify your email address before logging in."}`
  * `500 Internal Server Error`: `{"message": "An unexpected error occurred during login"}`

### Verify OTP
* **URL:** `/api/auth/verify-otp`
* **Method:** `POST`
* **Auth Required:** No
* **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "otp": "123456"
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "message": "you are logedin",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "60d0fe4f5311236168a109ca",
      "name": "John Doe",
      "email": "user@example.com",
      "role": "user"
    }
  }
  ```
* **Error Responses:**
  * `400 Bad Request`: `{"message": "Email and OTP are required"}` or `{"message": "Invalid OTP code. X attempts remaining."}`

### Resend OTP
* **URL:** `/api/auth/resend-otp`
* **Method:** `POST`
* **Auth Required:** No
* **Request Body:**
  ```json
  {
    "email": "user@example.com"
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "message": "OTP resent successfully"
  }
  ```

### Forgot Password
* **URL:** `/api/auth/forgot-password`
* **Method:** `POST`
* **Auth Required:** No
* **Request Body:**
  ```json
  {
    "email": "user@example.com"
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "message": "If that email exists in our system, a password reset link has been sent."
  }
  ```

### Reset Password
* **URL:** `/api/auth/reset-password/:token`
* **Method:** `PATCH`
* **Auth Required:** No
* **URL Parameters:** `token` (String, reset token received via email)
* **Request Body:**
  ```json
  {
    "password": "newpassword123"
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "message": "Password has been reset successfully. Please log in with your new password."
  }
  ```

---

## 2. User Management (`/api/user`)

### Get Users List
* **URL:** `/api/user`
* **Method:** `GET`
* **Auth Required:** Yes (`admin` role)
* **Success Response (200 OK):**
  ```json
  {
    "message": "List of users",
    "data": [
      {
        "_id": "60d0fe4f5311236168a109ca",
        "name": "Admin User",
        "email": "admin@example.com",
        "role": "admin",
        "isVerified": true
      }
    ]
  }
  ```

### Create Admin
* **URL:** `/api/user/createAdmin`
* **Method:** `POST`
* **Auth Required:** Yes (`admin` role)
* **Request Body:**
  ```json
  {
    "name": "New Admin",
    "email": "newadmin@example.com",
    "password": "securepassword123"
  }
  ```
* **Success Response (201 Created):**
  ```json
  {
    "message": "User created. OTP sent to email. Please verify.",
    "user": {
      "id": "60d0fe4f5311236168a109cb",
      "name": "New Admin",
      "email": "newadmin@example.com",
      "role": "admin",
      "isVerified": false
    }
  }
  ```

### User Registration (Signup)
* **URL:** `/api/user`
* **Method:** `POST`
* **Auth Required:** No (Rate limited)
* **Request Body:**
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "userpassword123"
  }
  ```
* **Success Response (201 Created):**
  ```json
  {
    "message": "User created. OTP sent to email. Please verify.",
    "user": {
      "id": "60d0fe4f5311236168a109cc",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "isVerified": false
    }
  }
  ```

### Get Current User Profile
* **URL:** `/api/user/profile`
* **Method:** `GET`
* **Auth Required:** Yes (Any authenticated user)
* **Success Response (200 OK):**
  ```json
  {
    "data": {
      "_id": "60d0fe4f5311236168a109cc",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "isVerified": true
    }
  }
  ```

### Update User Profile
* **URL:** `/api/user/profile`
* **Method:** `PATCH`
* **Auth Required:** Yes (Any authenticated user)
* **Request Body (Optional fields):**
  ```json
  {
    "name": "John Updated",
    "email": "johnnew@example.com",
    "password": "newsecurepassword123"
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "message": "Profile updated",
    "data": {
      "_id": "60d0fe4f5311236168a109cc",
      "name": "John Updated",
      "email": "johnnew@example.com",
      "role": "user"
    }
  }
  ```

---

## 3. Products (`/api/product`)

### Get All Products
* **URL:** `/api/product`
* **Method:** `GET`
* **Auth Required:** No
* **Query Parameters (Optional):**
  * `search`: Keyword string
  * `team`: ObjectId
  * `type`: Product type (e.g. T-Shirt, Hoodie)
  * `brand`: ObjectId
  * `category`: ObjectId
  * `status`: e.g. "Available", "Sold Out"
  * `minPrice` / `maxPrice`: Numeric limits
  * `size`: Variant size
  * `color`: Variant color
  * `tags`: Array or string of tags
  * `page` (default: 1): Page number
  * `limit` (default: 20): Products per page
  * `sort`: e.g. `createdAt`, `price_asc`, `price_desc`, `popular`, `rating`, `views`
* **Success Response (200 OK):**
  ```json
  {
    "message": "List of products",
    "total": 12,
    "page": 1,
    "totalPages": 1,
    "data": [ ... ]
  }
  ```

### Get Related Products
* **URL:** `/api/product/related/:id`
* **Method:** `GET`
* **Auth Required:** No
* **Success Response (200 OK):**
  ```json
  {
    "message": "Related products",
    "data": [ ... ]
  }
  ```

### Get Product By ID
* **URL:** `/api/product/:id`
* **Method:** `GET`
* **Auth Required:** No (If authenticated, updates recently-viewed)
* **Success Response (200 OK):**
  ```json
  {
    "message": "Product data",
    "data": { ... }
  }
  ```

### Get Recently Viewed Products
* **URL:** `/api/product/user/recently-viewed`
* **Method:** `GET`
* **Auth Required:** Yes (Authenticated user)
* **Success Response (200 OK):**
  ```json
  {
    "message": "Recently viewed products",
    "data": [ ... ]
  }
  ```

### Create Product
* **URL:** `/api/product`
* **Method:** `POST`
* **Auth Required:** Yes (`admin` or `manager` roles)
* **Content-Type:** `multipart/form-data`
* **Request Body (Multipart fields):**
  * `productName`: String (Required)
  * `price`: Number (Required)
  * `description`: String
  * `type`: String
  * `team`: ObjectId
  * `brand`: ObjectId
  * `subcategories`: Array or list of ObjectIds
  * `variants`: JSON String of variants (e.g. `[{"size":"M","color":"Red","stock":10}]`)
  * `images`: Files (Max 10 files)
  * `currentStock`: Number
  * `isOnSale`: Boolean
  * `originalPrice`: Number
  * `discountPercentage`: Number
* **Success Response (201 Created):**
  ```json
  {
    "message": "Product created",
    "data": { ... }
  }
  ```

### Update Product
* **URL:** `/api/product/:id`
* **Method:** `PUT`
* **Auth Required:** Yes (`admin` or `manager` roles)
* **Content-Type:** `multipart/form-data`
* **Success Response (200 OK):**
  ```json
  {
    "message": "Product updated",
    "data": { ... }
  }
  ```

### Duplicate Product
* **URL:** `/api/product/:id/duplicate`
* **Method:** `POST`
* **Auth Required:** Yes (`admin` or `manager` roles)
* **Success Response (201 Created):**
  ```json
  {
    "message": "Product duplicated",
    "data": { ... }
  }
  ```

### Delete/Restore Product (Toggle)
* **URL:** `/api/product/:id`
* **Method:** `DELETE`
* **Auth Required:** Yes (`admin` role)
* **Success Response (200 OK):**
  ```json
  {
    "message": "Product deleted",
    "data": { ... }
  }
  ```

---

## 4. Categories & Subcategories

### Get All Categories
* **URL:** `/api/categories`
* **Method:** `GET`
* **Auth Required:** No
* **Success Response (200 OK):**
  ```json
  {
    "message": "List of categories",
    "data": [ ... ]
  }
  ```

### Create Category
* **URL:** `/api/categories`
* **Method:** `POST`
* **Auth Required:** Yes (`admin` or `manager` roles)
* **Request Body:**
  ```json
  {
    "categorieName": "Apparel"
  }
  ```
* **Success Response (201 Created):**
  ```json
  {
    "message": "Categorie Created",
    "data": { ... }
  }
  ```

---

## 5. Cart Management (`/api/cart`)

### Get Cart
* **URL:** `/api/cart`
* **Method:** `GET`
* **Auth Required:** Yes (Authenticated user)
* **Success Response (200 OK):**
  ```json
  {
    "_id": "60d0fe4f5311236168a109cd",
    "user": "60d0fe4f5311236168a109cc",
    "items": [
      {
        "product": { ... },
        "quantity": 2,
        "price": 250
      }
    ]
  }
  ```

### Add to Cart
* **URL:** `/api/cart/add`
* **Method:** `POST`
* **Auth Required:** Yes (Authenticated user)
* **Request Body:**
  ```json
  {
    "productId": "60d0fe4f5311236168a109ce",
    "quantity": 1
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "message": "Item added to cart",
    "cart": { ... }
  }
  ```

### Update Item Quantity
* **URL:** `/api/cart/update/:productId`
* **Method:** `PUT`
* **Auth Required:** Yes (Authenticated user)
* **Request Body:**
  ```json
  {
    "quantity": 3
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "message": "Quantity updated",
    "cart": { ... }
  }
  ```

### Sync Local Cart
* **URL:** `/api/cart/sync`
* **Method:** `POST`
* **Auth Required:** Yes (Authenticated user)
* **Request Body:**
  ```json
  {
    "items": [
      { "productId": "60d0fe4f5311236168a109ce", "quantity": 2 }
    ]
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "message": "Cart synced from localStorage",
    "cart": { ... }
  }
  ```

---

## 6. Orders (`/api/orders`)

### Create Order
* **URL:** `/api/orders`
* **Method:** `POST`
* **Auth Required:** Yes (Authenticated user)
* **Request Body:**
  ```json
  {
    "items": [
      {
        "product": "60d0fe4f5311236168a109ce",
        "quantity": 1,
        "variant": { "size": "M", "color": "Red" }
      }
    ],
    "shippingAddress": {
      "address": "123 St, Cairo",
      "city": "Cairo",
      "country": "Egypt"
    }
  }
  ```
* **Success Response (201 Created):**
  ```json
  {
    "message": "Order placed successfully",
    "data": { ... }
  }
  ```

### Get User Orders
* **URL:** `/api/orders/my`
* **Method:** `GET`
* **Auth Required:** Yes (Authenticated user)
* **Success Response (200 OK):**
  ```json
  {
    "message": "Your orders",
    "total": 3,
    "page": 1,
    "totalPages": 1,
    "data": [ ... ]
  }
  ```

---

## 7. Payments (`/api/payment`)

### Create Payment Session
* **URL:** `/api/payment/create`
* **Method:** `POST`
* **Auth Required:** Yes (Authenticated user - Rate limited)
* **Request Body:**
  ```json
  {
    "orderId": "60d0fe4f5311236168a109cf"
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "message": "Payment session created",
    "checkoutUrl": "https://accept.paymob.com/unifiedcheckout/?publicKey=...",
    "intentionId": "123456"
  }
  ```

### Get Payment Status
* **URL:** `/api/payment/status/:orderId`
* **Method:** `GET`
* **Auth Required:** Yes (Authenticated user)
* **Success Response (200 OK):**
  ```json
  {
    "orderStatus": "pending",
    "paymentStatus": "paid",
    "paymobTransactionId": "9876543"
  }
  ```

### Retry Payment
* **URL:** `/api/payment/retry/:orderId`
* **Method:** `POST`
* **Auth Required:** Yes (Authenticated user - Rate limited)
* **Success Response (200 OK):**
  ```json
  {
    "message": "New payment session created",
    "checkoutUrl": "https://accept.paymob.com/unifiedcheckout/?publicKey=...",
    "intentionId": "123457"
  }
  ```
