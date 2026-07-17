// API Service — calls real backend endpoints per api_documentation.md

const BASE_URL = 'https://egydev-api.egydev.workers.dev/api';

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

export interface Brand {
  _id: string;
  brandName: string;
  description?: string;
}

export interface Testimonial {
  _id: string;
  user: User | string;
  message: string;
  rating: number;
  isAccepted: boolean;
  createdAt: string;
}

export interface Wishlist {
  _id: string;
  user: string;
  products: Product[];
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

// ─── Fetch wrapper (Bearer Token auth) ───────────────────────────────────────
// The JWT is stored in localStorage after login.
// Every request attaches it as an Authorization: Bearer header.
async function request<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> || {}),
  };

  // Attach Bearer token if available
  const token = localStorage.getItem('token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Only set Content-Type for non-FormData bodies
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers,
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
      const data = await request<{ message: string; token: string; user: User }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      // Store token in localStorage for subsequent requests
      if (data.token) {
        localStorage.setItem('token', data.token);
      }
      return data;
    },

    async verifyOtp(email: string, otp: string) {
      const data = await request<{ message: string; token: string; user: User }>('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ email, otp }),
      });
      // Store token in localStorage for subsequent requests
      if (data.token) {
        localStorage.setItem('token', data.token);
      }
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
      localStorage.removeItem('token');
      // Also try to clear the backend cookie if possible
      try { await request<{ message: string }>('/auth/logout', { method: 'POST' }); } catch {}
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

    async create(productData: any, files?: File[]) {
      const form = new FormData();
      Object.entries(productData).forEach(([k, v]) => {
        if (typeof v === 'object' && v !== null) {
          form.append(k, JSON.stringify(v));
        } else if (v !== undefined) {
          form.append(k, String(v));
        }
      });
      if (files) {
        files.forEach(file => form.append('images', file));
      }
      return request<{ message: string; data: Product }>('/product', {
        method: 'POST',
        body: form,
      });
    },

    async update(id: string, productData: any) {
      return request<{ message: string; data: Product }>(`/product/${id}`, {
        method: 'PUT',
        body: JSON.stringify(productData),
      });
    },

    async delete(id: string) {
      return request<{ message: string }>(`/product/${id}`, {
        method: 'DELETE',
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
    async getById(id: string) {
      return request<{ message: string; data: Category }>(`/categories/${id}`);
    },
    async create(categorieName: string, parent?: string) {
      return request<{ message: string; data: Category }>('/categories', {
        method: 'POST',
        body: JSON.stringify({ categorieName, parent }),
      });
    },
    async update(id: string, categorieName: string, parent?: string) {
      return request<{ message: string; data: Category }>(`/categories/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ categorieName, parent }),
      });
    },
    async delete(id: string) {
      return request<{ message: string }>(`/categories/${id}`, {
        method: 'DELETE',
      });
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
    async create(teamName: string, country?: string, sport?: string, logoFile?: File) {
      const form = new FormData();
      form.append('teamName', teamName);
      if (country) form.append('country', country);
      if (sport) form.append('sport', sport);
      if (logoFile) form.append('logo', logoFile);
      return request<{ message: string; data: Team }>('/teams', {
        method: 'POST',
        body: form,
      });
    },
    async update(id: string, teamData: Partial<{ teamName: string; country: string; sport: string }>, logoFile?: File) {
      const form = new FormData();
      Object.entries(teamData).forEach(([k, v]) => {
        if (v !== undefined) form.append(k, String(v));
      });
      if (logoFile) form.append('logo', logoFile);
      return request<{ message: string; data: Team }>(`/teams/${id}`, {
        method: 'PUT',
        body: form,
      });
    },
    async delete(id: string) {
      return request<{ message: string }>(`/teams/${id}`, {
        method: 'DELETE',
      });
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 4.6 Subcategories (/api/subcategorie)
  // ═══════════════════════════════════════════════════════════════════════════
  subcategories: {
    async getAll() {
      return request<{ message: string; data: Array<{ _id: string; subcategorieName: string; categorie?: { _id: string; categorieName: string } }> }>('/subcategorie');
    },
    async getById(id: string) {
      return request<{ message: string; data: any }>(`/subcategorie/${id}`);
    },
    async create(subcategorieName: string, categorieName: string) {
      return request<{ message: string; data: any }>('/subcategorie', {
        method: 'POST',
        body: JSON.stringify({ subcategorieName, categorieName }),
      });
    },
    async update(id: string, subcategorieName: string, categorieName: string) {
      return request<{ message: string; data: any }>(`/subcategorie/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ subcategorieName, categorieName }),
      });
    },
    async delete(id: string) {
      return request<{ message: string }>(`/subcategorie/${id}`, {
        method: 'DELETE',
      });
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

  // ═══════════════════════════════════════════════════════════════════════════
  // 8. Brands (/api/brand)
  // ═══════════════════════════════════════════════════════════════════════════
  brand: {
    async getAll() {
      return request<{ message: string; data: Brand[] }>('/brand');
    },
    async getById(id: string) {
      return request<{ message: string; data: Brand }>(`/brand/${id}`);
    },
    async create(brandName: string, description?: string) {
      return request<{ message: string; data: Brand }>('/brand', {
        method: 'POST',
        body: JSON.stringify({ brandName, description }),
      });
    },
    async update(id: string, brandName: string, description?: string) {
      return request<{ message: string; data: Brand }>(`/brand/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ brandName, description }),
      });
    },
    async delete(id: string) {
      return request<{ message: string }>(`/brand/${id}`, {
        method: 'DELETE',
      });
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 9. Testimonials (/api/testimonials)
  // ═══════════════════════════════════════════════════════════════════════════
  testimonials: {
    async getAccepted() {
      return request<{ message: string; data: Testimonial[] }>('/testimonials');
    },
    async getAll() {
      return request<{ message: string; data: Testimonial[] }>('/testimonials/all');
    },
    async create(message: string, rating: number) {
      return request<{ message: string; data: Testimonial }>('/testimonials', {
        method: 'POST',
        body: JSON.stringify({ message, rating }),
      });
    },
    async accept(id: string) {
      return request<{ message: string; data: Testimonial }>(`/testimonials/${id}/accept`, {
        method: 'PUT',
      });
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 10. Wishlist (/api/wishlist)
  // ═══════════════════════════════════════════════════════════════════════════
  wishlist: {
    async get() {
      return request<Wishlist>('/wishlist');
    },
    async add(productId: string) {
      return request<{ message: string; wishlist: Wishlist }>(`/wishlist/${productId}`, {
        method: 'POST',
      });
    },
    async remove(productId: string) {
      return request<{ message: string; wishlist: Wishlist }>(`/wishlist/${productId}`, {
        method: 'DELETE',
      });
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 11. Dashboard (/api/dashboard)
  // ═══════════════════════════════════════════════════════════════════════════
  dashboard: {
    async getStats() {
      return request<{
        message: string;
        stats: {
          totalRevenue: number;
          totalOrders: number;
          totalProducts: number;
          totalUsers: number;
          recentOrders: any[];
          popularProducts: any[];
        }
      }>('/dashboard');
    },
  },
};
