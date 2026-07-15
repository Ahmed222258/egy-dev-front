// API Service — calls real backend endpoints per api_documentation.md

const BASE_URL = '/api';

// ─── Types ───────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: 'user' | 'admin' | 'manager';
  isVerified: boolean;
}

export interface Product {
  _id: string;
  productName: string;
  price: number;
  description: string;
  type: string;
  team: any;
  brand?: any;
  subcategories?: any[];
  variants: Array<{ _id?: string; size: string; color: string; stock: number; sku?: string }>;
  images: string[];
  currentStock: number;
  isOnSale: boolean;
  originalPrice?: number;
  discountPercentage?: number;
  views?: number;
  createdAt: string;
}

export interface Category {
  _id: string;
  categorieName: string;
}

export interface Team {
  _id: string;
  teamName: string;
  country?: string;
  sport?: string;
  logo?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  price: number;
}

export interface Cart {
  _id: string;
  user: string;
  items: CartItem[];
}

export interface Order {
  _id: string;
  user: string;
  items: Array<{
    product: Product;
    quantity: number;
    variant?: { size?: string; color?: string };
  }>;
  shippingAddress: {
    address: string;
    city: string;
    country: string;
  };
  status: string;
  paymentStatus: string;
  paymentMethod?: string;
  totalAmount?: number;
  tax?: number;
  shippingFee?: number;
  codFee?: number;
  createdAt: string;
}

// ─── Fetch wrapper (HttpOnly Cookie auth) ────────────────────────────────────
// The JWT is stored in an HttpOnly cookie set by the backend on login.
// JavaScript cannot read or write this cookie — the browser sends it automatically.
// Every request MUST include `credentials: 'include'` so the browser attaches the cookie.
async function request<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> || {}),
  };

  // Only set Content-Type for non-FormData bodies
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers,
    credentials: 'include', // ← required: browser sends the HttpOnly cookie automatically
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }

  return data as T;
}

// ─── API Object ──────────────────────────────────────────────────────────────
export const api = {

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. Authentication (/api/auth)
  // ═══════════════════════════════════════════════════════════════════════════
  auth: {
    async login(email: string, password: string) {
      // Token is set by the backend via Set-Cookie header (HttpOnly).
      // The JSON response does NOT contain the token — do not look for data.token.
      const data = await request<{ message: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      return data;
    },

    async verifyOtp(email: string, otp: string) {
      // Backend sets the HttpOnly cookie on successful OTP verification.
      const data = await request<{ message: string; user: User }>('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ email, otp }),
      });
      return data;
    },

    async resendOtp(email: string) {
      return request<{ message: string }>('/auth/resend-otp', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
    },

    async forgotPassword(email: string) {
      return request<{ message: string }>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
    },

    async resetPassword(token: string, password: string) {
      return request<{ message: string }>(`/auth/reset-password/${token}`, {
        method: 'PATCH',
        body: JSON.stringify({ password }),
      });
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. User Management (/api/user)
  // ═══════════════════════════════════════════════════════════════════════════
  user: {
    async signup(name: string, email: string, password: string, phone?: string) {
      return request<{ message: string; user: User }>('/user', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, phone }),
      });
    },

    async getProfile() {
      return request<{ data: User }>('/user/profile');
    },

    async updateProfile(updated: Partial<{ name: string; email: string; password: string }>) {
      return request<{ message: string; data: User }>('/user/profile', {
        method: 'PATCH',
        body: JSON.stringify(updated),
      });
    },

    async logout() {
      // HttpOnly cookies cannot be deleted by JavaScript.
      // We must call the backend so it clears the cookie via Set-Cookie.
      await request<{ message: string }>('/auth/logout', { method: 'POST' });
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. Products (/api/product)
  // ═══════════════════════════════════════════════════════════════════════════
  product: {
    async getAll(filters?: Record<string, string | number | undefined>) {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([k, v]) => {
          if (v !== undefined && v !== '') params.set(k, String(v));
        });
      }
      const qs = params.toString();
      return request<{ message: string; total: number; page: number; totalPages: number; data: Product[] }>(
        `/product${qs ? `?${qs}` : ''}`,
      );
    },

    async getById(id: string) {
      return request<{ message: string; data: Product }>(`/product/${id}`);
    },

    async getRelated(id: string) {
      return request<{ message: string; data: Product[] }>(`/product/related/${id}`);
    },

    async getRecentlyViewed() {
      return request<{ message: string; data: Product[] }>('/product/user/recently-viewed');
    },

    async getVariants(id: string) {
      return request<{ message: string; variants: any[]; availableColors: string[]; availableSizes: string[] }>(`/products/${id}/variants`);
    },

    async addImages(id: string, files: File[]) {
      const form = new FormData();
      files.forEach(file => form.append('images', file));
      return request<{ message: string; data: Product }>(`/products/${id}/images`, {
        method: 'POST',
        body: form,
      });
    },

    async deleteImage(id: string, filename: string) {
      return request<{ message: string; data: Product }>(`/products/${id}/images/${filename}`, {
        method: 'DELETE',
      });
    },

    async replaceVariants(id: string, variants: Array<{ size: string; color: string; stock: number; sku?: string }>) {
      return request<{ message: string; data: Product; availableColors: string[]; availableSizes: string[] }>(`/products/${id}/variants`, {
        method: 'PUT',
        body: JSON.stringify({ variants }),
      });
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. Categories (/api/categories)
  // ═══════════════════════════════════════════════════════════════════════════
  categories: {
    async getAll() {
      return request<{ message: string; data: Category[] }>('/categories');
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 4.5 Teams (/api/teams)
  // ═══════════════════════════════════════════════════════════════════════════
  teams: {
    async getAll(search?: string) {
      const url = search ? `/teams?search=${encodeURIComponent(search)}` : '/teams';
      return request<{ message: string; data: Team[] }>(url);
    },
    async getById(id: string) {
      return request<{ message: string; data: Team }>(`/teams/${id}`);
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 4.6 Subcategories (/api/subcategorie)
  // ═══════════════════════════════════════════════════════════════════════════
  subcategories: {
    async getAll() {
      return request<{ message: string; data: Array<{ _id: string; subcategorieName: string; categorie?: { _id: string; categorieName: string } }> }>('/subcategorie');
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. Cart (/api/cart)
  // ═══════════════════════════════════════════════════════════════════════════
  cart: {
    async getCart() {
      return request<Cart>('/cart');
    },

    async addToCart(productId: string, quantity: number, variantId?: string, size?: string, color?: string) {
      return request<{ message: string; cart: Cart }>('/cart', {
        method: 'POST',
        body: JSON.stringify({ productId, quantity, variantId, size, color }),
      });
    },

    async updateQuantity(productId: string, quantity: number, variantId?: string) {
      return request<{ message: string; cart: Cart }>(`/cart/${productId}`, {
        method: 'PUT',
        body: JSON.stringify({ quantity, variantId }),
      });
    },

    async removeCartItem(productId: string, variantId?: string) {
      const url = variantId ? `/cart/${productId}?variantId=${variantId}` : `/cart/${productId}`;
      return request<{ message: string; cart: Cart }>(url, {
        method: 'DELETE',
      });
    },

    async syncLocalCart(items: Array<{ productId: string; quantity: number; variantId?: string; size?: string; color?: string }>) {
      return request<{ message: string; cart: Cart }>('/cart/sync', {
        method: 'POST',
        body: JSON.stringify({ items }),
      });
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 6. Orders (/api/orders)
  // ═══════════════════════════════════════════════════════════════════════════
  orders: {
    async createOrder(
      items: Array<{ product: string; quantity: number; variant?: { size?: string; color?: string } }>,
      shippingAddress: { address: string; city: string; country: string },
      paymentMethod?: string,
    ) {
      return request<{ message: string; data: Order }>('/orders', {
        method: 'POST',
        body: JSON.stringify({ items, shippingAddress, paymentMethod }),
      });
    },

    async getMyOrders() {
      return request<{ message: string; total: number; page: number; totalPages: number; data: Order[] }>('/orders/my');
    },

    async getOrderById(orderId: string) {
      return request<{ message: string; data: Order }>(`/orders/${orderId}`);
    },

    async cancelOrder(orderId: string) {
      return request<{ message: string; refundInitiated: boolean; refundId: string | null }>(
        `/orders/${orderId}/cancel`,
        { method: 'DELETE' },
      );
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 7. Payments (/api/payment)
  // ═══════════════════════════════════════════════════════════════════════════
  payment: {
    async createPaymentSession(orderId: string) {
      return request<{ message: string; checkoutUrl: string; intentionId: string }>('/payment/create', {
        method: 'POST',
        body: JSON.stringify({ orderId }),
      });
    },

    async getPaymentStatus(orderId: string) {
      return request<{ orderStatus: string; paymentStatus: string; paymobTransactionId: string }>(
        `/payment/status/${orderId}`,
      );
    },

    async retryPayment(orderId: string) {
      return request<{ message: string; checkoutUrl: string; intentionId: string }>(`/payment/retry/${orderId}`, {
        method: 'POST',
      });
    },
  },
};
