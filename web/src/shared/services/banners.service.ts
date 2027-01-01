import { API_ENDPOINTS } from "@/shared/lib/api/endpoints";
import { axiosInstanace } from "@/shared/lib/axios";
import { handleApiError } from "@/shared/lib/errors/handleApiError";
import type { Banner } from "@/shared/types/api";

interface BannersResponse {
  data: Banner[];
}

export const getBannersService = async (): Promise<Banner[]> => {
  try {
    const res = await axiosInstanace.get<BannersResponse>(
      API_ENDPOINTS.BANNERS.GET
    );
    return res.data.data ?? [];
  } catch (error) {
    throw handleApiError(error);
  }
};
