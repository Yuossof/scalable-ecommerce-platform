import { API_ENDPOINTS } from "@/shared/lib/api/endpoints";
import { mapCategory, mapOrder, mapProduct, mapSku, toNumber } from "@/shared/lib/api/mappers";
import { axiosInstanace } from "@/shared/lib/axios";
import { handleApiError } from "@/shared/lib/errors/handleApiError";
import type {
  AdminCoupon,
  AdminOrder,
  AdminStats,
  AdminUser,
  Banner,
  Category,
  Product,
  RawOrder,
  RawProduct,
  RawSku,
  RoleDefinition,
  Sku,
  UserRole,
} from "@/shared/types/api";

/* -------------------------------------------------------------------------- */
/*                                 Dashboard                                  */
/* -------------------------------------------------------------------------- */

export const getAdminStatsService = async (): Promise<AdminStats> => {
  try {
    const res = await axiosInstanace.get<{ data: AdminStats }>(API_ENDPOINTS.ADMIN.STATS);
    const raw = res.data.data;
    return {
      orders: {
        total_orders: toNumber(raw.orders?.total_orders),
        paid_orders: toNumber(raw.orders?.paid_orders),
        pending_orders: toNumber(raw.orders?.pending_orders),
        total_revenue: toNumber(raw.orders?.total_revenue),
      },
      products: {
        total_products: toNumber(raw.products?.total_products),
        featured_products: toNumber(raw.products?.featured_products),
        total_skus: toNumber(raw.products?.total_skus),
        low_stock_skus: toNumber(raw.products?.low_stock_skus),
        out_of_stock_skus: toNumber(raw.products?.out_of_stock_skus),
      },
      users: {
        total_users: toNumber(raw.users?.total_users),
        total_customers: toNumber(raw.users?.total_customers),
        total_admins: toNumber(raw.users?.total_admins),
        active_users: toNumber(raw.users?.active_users),
      },
      statusBreakdown: raw.statusBreakdown ?? [],
      recentOrders: (raw.recentOrders ?? []).map((o) => ({
        ...o,
        total: toNumber(o.total),
      })),
      lowStockSkus: (raw.lowStockSkus ?? []).map((s) => ({
        ...s,
        quantity: toNumber(s.quantity),
        price: toNumber(s.price),
      })),
    };
  } catch (error) {
    throw handleApiError(error);
  }
};

/* -------------------------------------------------------------------------- */
/*                              Products & SKUs                               */
/* -------------------------------------------------------------------------- */

export interface ProductPayloadInput {
  name: string;
  description: string;
  summary: string;
  category_id: string;
  is_featured: boolean;
  cover_url?: string;
  coverFile?: File | null;
  imageFiles?: File[];
}

function buildProductFormData(input: ProductPayloadInput): FormData {
  const formData = new FormData();
  formData.append("name", input.name);
  formData.append("description", input.description);
  formData.append("summary", input.summary);
  formData.append("category_id", input.category_id);
  formData.append("is_featured", String(input.is_featured));
  if (input.cover_url) formData.append("cover_url", input.cover_url);
  if (input.coverFile) formData.append("cover", input.coverFile);
  if (input.imageFiles) {
    input.imageFiles.forEach((file) => formData.append("images", file));
  }
  return formData;
}

export const createAdminProductService = async (
  input: ProductPayloadInput
): Promise<Product> => {
  try {
    const formData = buildProductFormData(input);
    const res = await axiosInstanace.post<{ data: { product: RawProduct } | RawProduct }>(
      API_ENDPOINTS.PRODUCTS.CREATE,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    const raw = "product" in res.data.data ? res.data.data.product : res.data.data;
    return mapProduct(raw);
  } catch (error) {
    throw handleApiError(error);
  }
};

export const updateAdminProductService = async (
  productId: string,
  input: ProductPayloadInput
): Promise<Product> => {
  try {
    const formData = buildProductFormData(input);
    const res = await axiosInstanace.put<{ data: RawProduct }>(
      API_ENDPOINTS.PRODUCTS.UPDATE(productId),
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return mapProduct(res.data.data);
  } catch (error) {
    throw handleApiError(error);
  }
};

export const deleteAdminProductService = async (productId: string): Promise<void> => {
  try {
    await axiosInstanace.delete(API_ENDPOINTS.PRODUCTS.DELETE(productId));
  } catch (error) {
    throw handleApiError(error);
  }
};

export const toggleProductFeaturedService = async (
  productId: string,
  is_featured: boolean
): Promise<void> => {
  try {
    await axiosInstanace.patch(API_ENDPOINTS.PRODUCTS.SET_FEATURED(productId), {
      is_featured,
    });
  } catch (error) {
    throw handleApiError(error);
  }
};

export interface SkuPayloadInput {
  product_id?: string;
  sku: string;
  price: number;
  quantity: number;
  compare_at_price: number | null;
  cover_url?: string;
  coverFile?: File | null;
}

export const createAdminSkuService = async (input: SkuPayloadInput): Promise<Sku> => {
  try {
    const formData = new FormData();
    if (input.product_id) formData.append("product_id", input.product_id);
    formData.append("sku", input.sku);
    formData.append("price", String(input.price));
    formData.append("quantity", String(input.quantity));
    if (input.compare_at_price !== null) {
      formData.append("compare_at_price", String(input.compare_at_price));
    }
    if (input.cover_url) formData.append("cover_url", input.cover_url);
    if (input.coverFile) formData.append("cover", input.coverFile);

    const res = await axiosInstanace.post<{ data: RawSku }>(
      API_ENDPOINTS.PRODUCTS.CREATE_SKU,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return mapSku(res.data.data);
  } catch (error) {
    throw handleApiError(error);
  }
};

export const updateAdminSkuService = async (
  skuId: string,
  input: SkuPayloadInput
): Promise<Sku> => {
  try {
    const formData = new FormData();
    formData.append("sku", input.sku);
    formData.append("price", String(input.price));
    formData.append("quantity", String(input.quantity));
    formData.append(
      "compare_at_price",
      input.compare_at_price === null ? "" : String(input.compare_at_price)
    );
    if (input.cover_url) formData.append("cover_url", input.cover_url);
    if (input.coverFile) formData.append("cover", input.coverFile);

    const res = await axiosInstanace.patch<{ data: RawSku }>(
      API_ENDPOINTS.PRODUCTS.UPDATE_SKU(skuId),
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return mapSku(res.data.data);
  } catch (error) {
    throw handleApiError(error);
  }
};

export const deleteAdminSkuService = async (skuId: string): Promise<void> => {
  try {
    await axiosInstanace.delete(API_ENDPOINTS.PRODUCTS.DELETE_SKU(skuId));
  } catch (error) {
    throw handleApiError(error);
  }
};

/* -------------------------------------------------------------------------- */
/*                                 Categories                                 */
/* -------------------------------------------------------------------------- */

export interface CategoryPayloadInput {
  name: string;
  slug: string;
  description: string;
  image?: string;
  imageFile?: File | null;
}

export const createAdminCategoryService = async (
  input: CategoryPayloadInput
): Promise<Category> => {
  try {
    const formData = new FormData();
    formData.append("name", input.name);
    formData.append("slug", input.slug);
    formData.append("description", input.description);
    if (input.image) formData.append("image", input.image);
    if (input.imageFile) formData.append("image", input.imageFile);

    const res = await axiosInstanace.post<{ data: Category }>(
      API_ENDPOINTS.CATEGORIES.CREATE,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return mapCategory(res.data.data);
  } catch (error) {
    throw handleApiError(error);
  }
};

export const updateAdminCategoryService = async (
  categoryId: string,
  input: CategoryPayloadInput
): Promise<Category> => {
  try {
    const formData = new FormData();
    formData.append("name", input.name);
    formData.append("slug", input.slug);
    formData.append("description", input.description);
    if (input.image !== undefined) formData.append("image", input.image);
    if (input.imageFile) formData.append("image", input.imageFile);

    const res = await axiosInstanace.put<{ data: Category }>(
      API_ENDPOINTS.CATEGORIES.UPDATE(categoryId),
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return mapCategory(res.data.data);
  } catch (error) {
    throw handleApiError(error);
  }
};

export const deleteAdminCategoryService = async (categoryId: string): Promise<void> => {
  try {
    await axiosInstanace.delete(API_ENDPOINTS.CATEGORIES.DELETE(categoryId));
  } catch (error) {
    throw handleApiError(error);
  }
};

/* -------------------------------------------------------------------------- */
/*                                  Banners                                   */
/* -------------------------------------------------------------------------- */

export interface BannerPayloadInput {
  display_order?: number | null;
  image?: string;
  imageFile?: File | null;
  link?: string | null;
}

export const createAdminBannerService = async (
  input: BannerPayloadInput
): Promise<Banner> => {
  try {
    const formData = new FormData();
    if (input.display_order !== undefined && input.display_order !== null) {
      formData.append("display_order", String(input.display_order));
    }
    if (input.link) {
      formData.append("link", input.link);
    }
    if (input.imageFile) {
      formData.append("image", input.imageFile);
    } else if (input.image) {
      formData.append("image", input.image);
    }

    const res = await axiosInstanace.post<{ data: Banner }>(
      API_ENDPOINTS.BANNERS.CREATE,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return res.data.data;
  } catch (error) {
    throw handleApiError(error);
  }
};

export const updateAdminBannerService = async (
  bannerId: string,
  input: BannerPayloadInput
): Promise<Banner> => {
  try {
    const formData = new FormData();
    if (input.display_order !== undefined) {
      formData.append(
        "display_order",
        input.display_order === null ? "" : String(input.display_order)
      );
    }
    if (input.link !== undefined) {
      formData.append("link", input.link ?? "");
    }
    if (input.imageFile) {
      formData.append("image", input.imageFile);
    } else if (input.image) {
      formData.append("image", input.image);
    }

    const res = await axiosInstanace.put<{ data: Banner }>(
      API_ENDPOINTS.BANNERS.UPDATE(bannerId),
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return res.data.data;
  } catch (error) {
    throw handleApiError(error);
  }
};

export const deleteAdminBannerService = async (bannerId: string): Promise<void> => {
  try {
    await axiosInstanace.delete(API_ENDPOINTS.BANNERS.DELETE(bannerId));
  } catch (error) {
    throw handleApiError(error);
  }
};

/* -------------------------------------------------------------------------- */
/*                               Users & Admins                               */
/* -------------------------------------------------------------------------- */

export interface AdminUsersResponse {
  users: AdminUser[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  counts: {
    all: number;
    user: number;
    admin: number;
    super_admin: number;
  };
}

export const getRolesService = async (): Promise<RoleDefinition[]> => {
  try {
    const res = await axiosInstanace.get<{ data: RoleDefinition[] }>(
      API_ENDPOINTS.USERS.ROLES
    );
    return res.data.data ?? [];
  } catch (error) {
    throw handleApiError(error);
  }
};

export const getAdminUsersService = async (params?: {
  q?: string;
  role?: string;
  is_active?: string;
  page?: number;
  limit?: number;
}): Promise<AdminUsersResponse> => {
  try {
    const res = await axiosInstanace.get<{
      data: Array<AdminUser & { total_spent?: string | number }>;
      meta: AdminUsersResponse["meta"];
      counts: AdminUsersResponse["counts"];
    }>(API_ENDPOINTS.USERS.LIST, { params });

    return {
      users: (res.data.data ?? []).map((u) => ({
        ...u,
        orders_count: toNumber(u.orders_count),
        total_spent: toNumber(u.total_spent),
      })),
      meta: res.data.meta,
      counts: res.data.counts,
    };
  } catch (error) {
    throw handleApiError(error);
  }
};

export const createAdminUserService = async (input: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  is_verified: boolean;
  is_active: boolean;
}): Promise<AdminUser> => {
  try {
    const res = await axiosInstanace.post<{ data: AdminUser }>(
      API_ENDPOINTS.USERS.CREATE,
      input
    );
    return {
      ...res.data.data,
      orders_count: toNumber(res.data.data.orders_count),
      total_spent: toNumber(res.data.data.total_spent),
    };
  } catch (error) {
    throw handleApiError(error);
  }
};

export const updateAdminUserService = async (
  userId: string,
  input: {
    name?: string;
    email?: string;
    password?: string;
    role?: UserRole;
    is_verified?: boolean;
    is_active?: boolean;
  }
): Promise<AdminUser> => {
  try {
    const res = await axiosInstanace.patch<{ data: AdminUser }>(
      API_ENDPOINTS.USERS.UPDATE(userId),
      input
    );
    return {
      ...res.data.data,
      orders_count: toNumber(res.data.data.orders_count),
      total_spent: toNumber(res.data.data.total_spent),
    };
  } catch (error) {
    throw handleApiError(error);
  }
};

export const deleteAdminUserService = async (userId: string): Promise<void> => {
  try {
    await axiosInstanace.delete(API_ENDPOINTS.USERS.DELETE(userId));
  } catch (error) {
    throw handleApiError(error);
  }
};

/* -------------------------------------------------------------------------- */
/*                                   Orders                                   */
/* -------------------------------------------------------------------------- */

export interface AdminOrdersResponse {
  orders: AdminOrder[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const getAdminOrdersService = async (params?: {
  q?: string;
  status?: string;
  payment_status?: string;
  page?: number;
  limit?: number;
}): Promise<AdminOrdersResponse> => {
  try {
    const res = await axiosInstanace.get<{
      data: Array<RawOrder & { customer_name?: string | null; customer_email?: string | null }>;
      meta: AdminOrdersResponse["meta"];
    }>(API_ENDPOINTS.ADMIN.ORDERS, { params });

    return {
      orders: (res.data.data ?? []).map((raw) => ({
        ...mapOrder(raw),
        customer_name: raw.customer_name ?? null,
        customer_email: raw.customer_email ?? null,
      })),
      meta: res.data.meta,
    };
  } catch (error) {
    throw handleApiError(error);
  }
};

export const updateAdminOrderStatusService = async (
  orderId: string,
  status: string
): Promise<void> => {
  try {
    await axiosInstanace.patch(API_ENDPOINTS.ADMIN.UPDATE_ORDER_STATUS(orderId), {
      status,
    });
  } catch (error) {
    throw handleApiError(error);
  }
};

/* -------------------------------------------------------------------------- */
/*                                  Coupons                                   */
/* -------------------------------------------------------------------------- */

export const getAdminCouponsService = async (): Promise<AdminCoupon[]> => {
  try {
    const res = await axiosInstanace.get<{ data: AdminCoupon[] }>(
      API_ENDPOINTS.ADMIN.COUPONS
    );
    return (res.data.data ?? []).map((c) => ({
      ...c,
      discount_value: toNumber(c.discount_value),
    }));
  } catch (error) {
    throw handleApiError(error);
  }
};

export const createAdminCouponService = async (input: {
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  expires_at: string;
  is_active: boolean;
}): Promise<AdminCoupon> => {
  try {
    const res = await axiosInstanace.post<{ data: AdminCoupon }>(
      API_ENDPOINTS.ADMIN.CREATE_COUPON,
      input
    );
    return {
      ...res.data.data,
      discount_value: toNumber(res.data.data.discount_value),
    };
  } catch (error) {
    throw handleApiError(error);
  }
};

export const updateAdminCouponService = async (
  couponId: string,
  input: Partial<{
    code: string;
    discount_type: "percentage" | "fixed";
    discount_value: number;
    expires_at: string;
    is_active: boolean;
  }>
): Promise<AdminCoupon> => {
  try {
    const res = await axiosInstanace.patch<{ data: AdminCoupon }>(
      API_ENDPOINTS.ADMIN.UPDATE_COUPON(couponId),
      input
    );
    return {
      ...res.data.data,
      discount_value: toNumber(res.data.data.discount_value),
    };
  } catch (error) {
    throw handleApiError(error);
  }
};

export const deleteAdminCouponService = async (couponId: string): Promise<void> => {
  try {
    await axiosInstanace.delete(API_ENDPOINTS.ADMIN.DELETE_COUPON(couponId));
  } catch (error) {
    throw handleApiError(error);
  }
};
