export interface Banner {
  id: string;
  image: string;
  link: string | null;
  display_order: number | null;
  created_at: string | Date | null;
}

export interface CreateBannerDTO {
  image?: string;
  link?: string | null;
  display_order?: number | string | null;
}

export interface UpdateBannerDTO {
  image?: string;
  link?: string | null;
  display_order?: number | string | null;
}
