import { Product, BlogPost, Testimonial, ContactInfo, ServiceTrackingResult } from '../types';
import { PRODUCTS, BLOG_POSTS, TESTIMONIALS, CONTACT_INFO } from '../constants';

const API_BASE = ((import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:4000/api/v1').replace(/\/+$/, '');
export const ADMIN_PANEL_URL = (import.meta as any).env?.VITE_ADMIN_URL || 'http://localhost:4000/admin';

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init?.headers || {}),
    },
    ...init,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload?.message || `Request gagal (${res.status})`);
  }
  return payload as T;
}

export async function getSettings(): Promise<ContactInfo> {
  try {
    const res = await fetchJson<{ ok: boolean; data: ContactInfo }>('/settings');
    if (res.ok && res.data) {
      return { ...CONTACT_INFO, ...res.data };
    }
    return CONTACT_INFO;
  } catch (err) {
    console.warn('Gagal mengambil settings dari backend, memakai fallback lokal:', err);
    return CONTACT_INFO;
  }
}

export async function getProducts(): Promise<Product[]> {
  try {
    const res = await fetchJson<{ ok: boolean; data: Product[] }>('/products');
    return res.ok && Array.isArray(res.data) ? res.data : PRODUCTS;
  } catch (err) {
    console.warn('Gagal mengambil produk dari backend, memakai fallback lokal:', err);
    return PRODUCTS;
  }
}

export async function getBlogs(): Promise<BlogPost[]> {
  try {
    const res = await fetchJson<{ ok: boolean; data: BlogPost[] }>('/blogs');
    return res.ok && Array.isArray(res.data) ? res.data : BLOG_POSTS;
  } catch (err) {
    console.warn('Gagal mengambil blog dari backend, memakai fallback lokal:', err);
    return BLOG_POSTS;
  }
}

export async function getTestimonials(): Promise<Testimonial[]> {
  try {
    const res = await fetchJson<{ ok: boolean; data: Testimonial[] }>('/testimonials');
    return res.ok && Array.isArray(res.data) ? res.data : TESTIMONIALS;
  } catch (err) {
    console.warn('Gagal mengambil ulasan dari backend, memakai fallback lokal:', err);
    return TESTIMONIALS;
  }
}

export async function trackService(code: string): Promise<ServiceTrackingResult> {
  const cleanCode = encodeURIComponent(code.trim().toUpperCase());
  const res = await fetchJson<{ ok: boolean; data: ServiceTrackingResult; message?: string }>(`/tracking/${cleanCode}`);
  if (!res.ok || !res.data) {
    throw new Error(res.message || 'Data servis tidak ditemukan.');
  }
  return res.data;
}

export async function submitInquiry(payload: {
  name: string;
  phone: string;
  deviceType: string;
  description: string;
}): Promise<{ id: number; message: string }> {
  const res = await fetchJson<{ ok: boolean; id: number; message: string }>('/inquiries', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return { id: res.id, message: res.message };
}
