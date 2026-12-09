import axios from "axios";

export const TOKEN_KEY = "token";

// Tek ortak istemci: adres yalnızca .env'den gelir
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

// Her istekten hemen önce: token varsa "Authorization: Bearer <token>"
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Hatanın durum kodu (yanıt yoksa undefined)
export function getStatus(err: unknown): number | undefined {
  return axios.isAxiosError(err) ? err.response?.status : undefined;
}

// Yakalanan hatayı kullanıcıya gösterilecek tek cümleye çevirir
export function getErrorMessage(err: unknown): string {
  if (!axios.isAxiosError(err)) return "Beklenmeyen bir hata oluştu.";
  if (!err.response) return "Sunucuya ulaşılamadı.";
  const status = err.response.status;
  if (status === 401) return "Giriş yapmalısınız.";
  if (status === 403) return "Bu etkinlik size ait değil.";
  if (status === 404) return "Kayıt bulunamadı.";
  return err.response.data?.error?.message ?? "Beklenmeyen bir hata oluştu.";
}
