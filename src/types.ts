export type Language = 'kri' | 'por';

export type ProductCategory = 'all' | 'detergentes' | 'cosmeticos' | 'cabelo' | 'packs';

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface Product {
  id: string;
  name: {
    kri: string;
    por: string;
  };
  category: 'detergentes' | 'cosmeticos' | 'cabelo' | 'packs';
  categoryLabel: {
    kri: string;
    por: string;
  };
  priceXOF: number;
  originalPriceXOF?: number;
  volume: string;
  image: string;
  rating: number;
  reviewsCount: number;
  inStock: boolean;
  stockQty: number;
  stockNote?: {
    kri: string;
    por: string;
  };
  isCustom?: boolean;
  tag?: {
    kri: string;
    por: string;
  };
  description: {
    kri: string;
    por: string;
  };
  benefits: {
    kri: string[];
    por: string[];
  };
  howToUse: {
    kri: string;
    por: string;
  };
  ingredients?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface WhatsAppChannelPost {
  id: string;
  date: string;
  title: {
    kri: string;
    por: string;
  };
  message: {
    kri: string;
    por: string;
  };
  badge: {
    kri: string;
    por: string;
  };
  image?: string;
  likes: number;
  productId?: string;
}

export interface DeliveryZone {
  id: string;
  name: string;
  feeXOF: number;
  estimatedTime: {
    kri: string;
    por: string;
  };
}

export interface WhatsAppGroupConfig {
  name: string;
  inviteUrl: string;
  updatedAt?: string;
}

