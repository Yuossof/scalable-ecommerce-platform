import axios from "axios";
import { API_ENDPOINTS } from "@/shared/lib/api/endpoints";
import { axiosInstanace, refreshSession } from "@/shared/lib/axios";
import { handleApiError } from "@/shared/lib/errors/handleApiError";
import type { UserProfile } from "@/shared/types/api";

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisteredUser {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

interface RegisterResponse {
  success: boolean;
  data: RegisteredUser;
}

interface LoginResponse {
  success: boolean;
  message: string;
  data: { userId: string };
}

interface MeResponse {
  success: boolean;
  data: UserProfile;
}

interface RefreshResponse {
  success: boolean;
  message: string;
}

interface MessageResponse {
  success?: boolean;
  message: string;
}

/** Creates the account and triggers the verification email on the backend. */
export const registerService = async (
  data: RegisterInput
): Promise<RegisteredUser> => {
  try {
    const res = await axiosInstanace.post<RegisterResponse>(
      API_ENDPOINTS.AUTH.REGISTER,
      data
    );
    return res.data.data;
  } catch (error) {
    throw handleApiError(error);
  }
};

/** Authenticates the user and stores the auth cookies. */
export const loginService = async (data: LoginInput): Promise<{ userId: string }> => {
  try {
    const res = await axiosInstanace.post<LoginResponse>(
      API_ENDPOINTS.AUTH.LOGIN,
      data
    );
    return res.data.data;
  } catch (error) {
    throw handleApiError(error);
  }
};

/**
 * Fetches the authenticated user's profile (`GET /auth/me`), refreshing the
 * access cookie once if expired. Returns `null` when unauthenticated so public
 * storefront pages never trigger an unwanted redirect.
 */
export const getSessionUserService = async (): Promise<UserProfile | null> => {
  try {
    const res = await axiosInstanace.get<MeResponse>(API_ENDPOINTS.AUTH.ME);
    return res.data.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      try {
        await refreshSession();
        const retryRes = await axiosInstanace.get<MeResponse>(API_ENDPOINTS.AUTH.ME);
        return retryRes.data.data;
      } catch {
        return null;
      }
    }
    throw handleApiError(error);
  }
};

/**
 * Probes the session and rotates the access cookie.
 */
export const refreshSessionService = async (): Promise<RefreshResponse> => {
  try {
    const res = await refreshSession();
    return res.data;
  } catch (error) {
    throw handleApiError(error);
  }
};

/**
 * Explicit sign-out. The backend invalidates the stored refresh token and
 * clears both HTTP-only cookies; local SWR caches are cleared by the caller
 * (or by the axios interceptor when a refresh fails).
 */
export const logoutService = async (): Promise<void> => {
  try {
    await axiosInstanace.post(API_ENDPOINTS.AUTH.LOGOUT);
  } catch {
    // Sign-out must always clear local state, even on a network failure.
  }
};

/** Consumes the email verification token from the emailed link. */
export const verifyEmailService = async (token: string): Promise<string> => {
  try {
    const res = await axiosInstanace.get<MessageResponse>(
      API_ENDPOINTS.AUTH.VERIFY,
      { params: { token } }
    );
    return res.data.message;
  } catch (error) {
    throw handleApiError(error);
  }
};

/** Requests a fresh verification email. */
export const resendVerificationService = async (
  email: string
): Promise<string> => {
  try {
    const res = await axiosInstanace.post<MessageResponse>(
      API_ENDPOINTS.AUTH.RESEND_VERIFICATION,
      { email }
    );
    return res.data.message;
  } catch (error) {
    throw handleApiError(error);
  }
};
