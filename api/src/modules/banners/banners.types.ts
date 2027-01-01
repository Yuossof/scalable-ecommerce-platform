export interface Banner {
  id: string;
  image: string;
  display_order: number | null;
  created_at: string | Date | null;
}

export interface CreateBannerDTO {
  image?: string;
  display_order?: number | string | null;
}

export interface UpdateBannerDTO {
  image?: string;
  display_order?: number | string | null;
}
