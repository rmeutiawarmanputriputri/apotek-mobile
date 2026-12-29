import { apiRequest, setToken } from "./api";

export type DeliveryMethod = "PICKUP" | "DELIVERY";
export type PaymentMethod = "QRIS" | "COD";

export interface RegisterPayload {
  nama: string;
  email: string;
  password: string;
  nomorHp: string;
}

export interface UserProfile {
  id: number;
  nama: string;
  email: string;
  role: "USER" | "KASIR" | "DRIVER" | "ADMIN";
  nomorHp?: string | null;
}

export interface ProductItem {
  id: number;
  namaProduk: string;
  harga: number;
  stok: number;
  keterangan?: string | null;
  gambarUrl?: string | null;
  mobileUrl?: string;
}

export interface CheckoutPayload {
  metodePengiriman: DeliveryMethod;
  metodePembayaran: PaymentMethod;
  alamatPengiriman?: string;
  catatan?: string;
  items: Array<{ productId: number; qty: number }>;
}

export interface QrisPayResponse {
  paymentUrl?: string;
  snapUrl?: string;
  redirectUrl?: string;
  statusPembayaran?: string;
  status?: string;
}

export interface PaymentStatusResponse {
  statusPembayaran?: string;
  paymentStatus?: string;
  orderStatus?: string;
  status?: string;
  expiredAt?: string;
}

export async function registerUser(payload: RegisterPayload) {
  return apiRequest("/api/auth/register", {
    method: "POST",
    auth: false,
    body: JSON.stringify({
      ...payload,
      nomorHp: payload.nomorHp.trim(),
    }),
  });
}

export async function getMyProfile(): Promise<UserProfile> {
  return apiRequest<UserProfile>("/api/auth/me", {
    method: "GET",
    auth: true,
  });
}

export async function logoutUser(): Promise<void> {
  await setToken(null);
}

export async function createOrder(payload: CheckoutPayload) {
  return apiRequest("/api/orders", {
    method: "POST",
    auth: true,
    body: JSON.stringify(payload),
  });
}

export async function payOrderQris(
  orderId: number | string,
): Promise<QrisPayResponse> {
  return apiRequest<QrisPayResponse>(`/api/orders/${orderId}/pay`, {
    method: "POST",
    auth: true,
  });
}

export async function getOrderPaymentStatus(
  orderId: number | string,
): Promise<PaymentStatusResponse> {
  return apiRequest<PaymentStatusResponse>(
    `/api/orders/${orderId}/payment-status`,
    {
      method: "GET",
      auth: true,
    },
  );
}

export async function cancelPendingOrder(orderId: number | string) {
  return apiRequest(`/api/orders/${orderId}/cancel`, {
    method: "PATCH",
    auth: true,
  });
}

export async function failDriverDelivery(
  orderId: number | string,
  alasan: string,
) {
  return apiRequest(`/api/orders/${orderId}/fail-delivery`, {
    method: "PATCH",
    auth: true,
    body: JSON.stringify({ alasan: alasan.trim() }),
  });
}
