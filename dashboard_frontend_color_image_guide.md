# Dashboard & Frontend Guide: Managing Colors, Sizes, and Images

This document outlines the architecture, UI/UX recommendations, and data flow for handling products with **multiple colors**, **multiple sizes**, and **multiple images** across both the Admin Dashboard and the Frontend Customer Web.

---

## 1. Data Structure Architecture

The backend natively supports complex variants. A single product document contains:
- `images`: An array of all uploaded image filenames for the product.
- `variants`: An array of objects, where each object represents a unique combination of **Size** and **Color** (e.g., "Red / Medium").

**Example Product Object:**
```json
{
  "_id": "PROD_123",
  "productName": "Pro Racing Suit",
  "price": 450,
  "images": ["red_front.jpg", "red_back.jpg", "blue_front.jpg"],
  "variants": [
    { "_id": "VAR_1", "color": "Red",  "size": "M", "stock": 10 },
    { "_id": "VAR_2", "color": "Red",  "size": "L", "stock": 0  },
    { "_id": "VAR_3", "color": "Blue", "size": "M", "stock": 5  }
  ]
}
```

---

## 2. Admin Dashboard Integration (Management)

The Dashboard must allow admins to easily add, edit, and track inventory for these complex combinations.

### A. Creating / Editing a Product
1. **Basic Details:** Admin enters Name, Price, Description, etc.
2. **Image Gallery:** Admin uploads multiple files at once. 
    * *API Endpoint:* `POST /api/products` (using `multipart/form-data` with `images` key).
3. **Variant Builder (UI Recommendation):**
    * Do not make admins type raw JSON. Instead, provide a dynamic form/table.
    * **Table Columns:** `Color` | `Size` | `Stock` | `SKU` | `Actions (Delete)`
    * **"Add Variant" Button:** Adds a new row to the table.
    * When the form is submitted, the table data is stringified into JSON and appended to the `variants` field in the form data.

### B. Updating Existing Inventory
* To update stock for specific sizes/colors, use the dedicated variant replacement endpoint:
  * `PUT /api/products/:id/variants`
  * Send the updated JSON array of variants.
* To append new images later (e.g., adding photos for a new "Green" color):
  * `POST /api/products/:id/images`

---

## 3. Frontend Web Integration (Customer Experience)

The frontend must provide a seamless, intuitive shopping experience that prevents users from selecting invalid combinations.

### A. Dynamic Selectors on the Product Page
When the user visits a product page:
1. **Extract Unique Colors:** Look at the `variants` array and extract all unique colors to generate the `ColorSwatch` buttons.
2. **Color-Dependent Sizes:** 
   * When a user clicks a color (e.g., "Blue"), filter the variants to **only** show sizes available for "Blue".
   * Automatically select the first available size for that color to prevent the user from being stuck on an invalid selection.
3. **Stock Validation:** Check the `stock` property of the variant. If `stock === 0`, visually disable that size button (e.g., lower opacity and strike-through).

### B. Handling the Cart
* **Unique Line Items:** The cart must treat different variants of the same product as separate items. 
* **API Payload:** When adding to the cart, send the exact variant info:
  ```json
  {
    "productId": "PROD_123",
    "variantId": "VAR_1", // Extremely important!
    "quantity": 1,
    "size": "M",
    "color": "Red"
  }
  ```
* **UI Display:** In the Cart and Checkout pages, explicitly render the selected attributes under the product name (e.g., `Color: Red | Size: M`).

---

## 4. Future Enhancements (Tying Images to Colors)

Currently, the `images` array holds all images for the product, regardless of color. If a product has 4 colors, the user sees all images in one gallery.

**How to upgrade this in the future:**
1. **Naming Convention Strategy (Easiest):**
   * Admins upload images named like `red_front.jpg` and `blue_front.jpg`.
   * Frontend filters the image gallery based on the currently selected color by checking if the filename contains the color name.
2. **Backend Schema Update (Advanced):**
   * Update the backend `Variant` schema to include an `image` field.
   * `variants: [ { color: "Red", size: "M", stock: 10, image: "red_shirt.jpg" } ]`
   * When the user clicks "Red" in the frontend, the main product image instantly swaps to `red_shirt.jpg`.
