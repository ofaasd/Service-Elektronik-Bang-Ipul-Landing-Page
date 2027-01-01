
export interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  condition: 'Like New' | 'Good' | 'Fair';
  image: string;
  description: string;
  status?: 'tersedia' | 'sold out' | 'draft';
}

export interface BlogPost {
  id: number;
  slug?: string;
  title: string;
  excerpt: string;
  date: string;
  author: string;
  image: string;
  content: string;
}

export interface ServiceItem {
  id: number;
  title: string;
  description: string;
  icon: string;
}

export enum View {
  LANDING = 'landing',
  SHOP = 'shop',
  BLOG = 'blog',
  TRACKING = 'cek',
  ABOUT = 'about',
  CONTACT = 'contact',
  ADMIN = 'admin'
}

export interface ContactInfo {
  shopName?: string;
  shopTagline?: string;
  address: string;
  shortAddress: string;
  email: string;
  phone: string;
  phoneDisplay: string;
  whatsapp: string;
  whatsappUrl: string;
  hours: string;
  hoursClosed: string;
  googleMapsUrl: string;
  mapEmbedUrl: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
}

export interface ContactMessage {
  id?: string | number;
  name: string;
  phone: string;
  deviceType: string;
  description: string;
  createdAt?: number;
  status?: 'pending' | 'contacted' | 'completed';
}

export interface Testimonial {
  id: number;
  name: string;
  comment: string;
  rating: number;
  image: string;
}

export interface ServiceTrackingLog {
  status: string;
  statusLabel: string;
  note: string;
  createdAt: string;
  createdAtFormatted: string;
}

export interface ServiceTrackingResult {
  serviceCode: string;
  customerName: string;
  customerPhoneMasked: string;
  deviceType: string;
  brand: string;
  itemName: string;
  image: string | null;
  complaint: string;
  damageDetail: string | null;
  status: 'diterima' | 'perbaikan' | 'selesai' | 'diambil' | 'batal';
  statusLabel: string;
  step: number;
  showCost: boolean;
  serviceCost: number | null;
  sparepartCost: number | null;
  totalCost: number | null;
  paymentStatus: number;
  paymentLabel: string;
  warrantyDays: number | null;
  receivedAt: string;
  receivedAtFormatted: string;
  completedAt: string | null;
  completedAtFormatted: string | null;
  pickedUpAt: string | null;
  pickedUpAtFormatted: string | null;
  logs: ServiceTrackingLog[];
}
