/**
 * Single source of truth for every backend route the web client talks to.
 *
 * Only routes that are actually mounted in `api/src/routes/index.ts` are listed
 * here — if you add an endpoint to the backend, add it here as well instead of
 * hardcoding paths in feature code.
 */
export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: "/auth/register",
    LOGIN: "/auth/login",
    ME: "/auth/me",
    VERIFY: "/auth/verify",
    RESEND_VERIFICATION: "/auth/resend-verification-link",
    REFRESH: "/auth/refresh",
    LOGOUT: "/auth/logout",
  },

  CATEGORIES: {
    GET: "/categories",
    CREATE: "/categories",
    UPDATE: (categoryId: string) => `/categories/${categoryId}`,
    DELETE: (categoryId: string) => `/categories/${categoryId}`,
  },

  BANNERS: {
    GET: "/banners",
    GET_ONE: (bannerId: string) => `/banners/${bannerId}`,
    CREATE: "/banners",
    UPDATE: (bannerId: string) => `/banners/${bannerId}`,
    DELETE: (bannerId: string) => `/banners/${bannerId}`,
  },

  PRODUCTS: {
    GET: "/products",
    CREATE: "/products",
    UPDATE: (productId: string) => `/products/${productId}`,
    DELETE: (productId: string) => `/products/${productId}`,
    SET_FEATURED: (productId: string) => `/products/${productId}/featured`,
    CREATE_SKU: "/products/skus",
    UPDATE_SKU: (skuId: string) => `/products/skus/${skuId}`,
    DELETE_SKU: (skuId: string) => `/products/skus/${skuId}`,
    SET_COMPARE_PRICE: (skuId: string) => `/products/skus/${skuId}/compare-price`,
    GET_WITH_SKUS: "/products/products-skus",
    SEARCH: "/products/search",
    GET_COLLECTIONS: "/products/collections",
    GET_ONE: (productId: string) => `/products/${productId}`,
  },

  USERS: {
    ROLES: "/users/roles",
    LIST: "/users",
    CREATE: "/users",
    GET_ONE: (userId: string) => `/users/${userId}`,
    UPDATE: (userId: string) => `/users/${userId}`,
    DELETE: (userId: string) => `/users/${userId}`,
  },

  ADMIN: {
    STATS: "/admin/stats",
    ORDERS: "/admin/orders",
    UPDATE_ORDER_STATUS: (orderId: string) => `/admin/orders/${orderId}/status`,
    COUPONS: "/admin/coupons",
    CREATE_COUPON: "/admin/coupons",
    UPDATE_COUPON: (couponId: string) => `/admin/coupons/${couponId}`,
    DELETE_COUPON: (couponId: string) => `/admin/coupons/${couponId}`,
  },

  CART: {
    ADD: "/carts",
    GET: "/carts",
    DELETE: "/carts/delete",
  },

  ADDRESSES: {
    GET: "/addresses",
    CREATE: "/addresses",
    GET_ONE: (addressId: string) => `/addresses/${addressId}`,
    UPDATE: (addressId: string) => `/addresses/${addressId}`,
    DELETE: (addressId: string) => `/addresses/${addressId}`,
  },

  FAVORITES: {
    GET: "/favorites",
    ADD: "/favorites",
    REMOVE: (productId: string) => `/favorites/${productId}`,
  },

  COUPONS: {
    APPLY: "/coupons/apply",
  },

  ORDERS: {
    CREATE: "/orders",
    GET: "/orders",
    GET_ONE: (orderId: string) => `/orders/${orderId}`,
  },
} as const;
