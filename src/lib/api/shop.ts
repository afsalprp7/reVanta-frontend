import { ApiError, api } from "./client";
import type { MapPoint } from "./profile";

/** How a material is priced. */
export type Unit = "KG" | "ITEM" | "TONNE";

/** A material from GET /categories, e.g. Copper. Paper has smaller kinds inside (children). */
export interface Material {
  id: string;
  slug: string;
  nameEn: string;
  nameMl: string;
  unit: Unit;
  children: Material[];
}

export type ShopType = "LOCAL_SHOP" | "WHOLESALER";

export interface MyShop {
  id: string;
  type: ShopType;
  name: string;
  address: string;
  district: string;
  location: MapPoint;
  placeName: string | null;
  serviceRadiusKm: number;
  hasVehicle: boolean;
  showPhone: boolean;
  /** false until the Re-Vanta team has checked the shop. */
  verified: boolean;
  createdAt: string;
  materials: {
    categoryId: string;
    slug: string;
    nameEn: string;
    nameMl: string;
    unit: Unit;
    /** ₹ per unit, or null = "ask the shop". */
    pricePerUnit: number | null;
  }[];
}

/** A material the shop buys, as sent to the backend. */
export interface ShopMaterialInput {
  categoryId: string;
  pricePerUnit: number | null;
}

/** Everything needed to set up a shop. */
export interface NewShop {
  name: string;
  address: string;
  district: string;
  location: MapPoint;
  placeName?: string;
  serviceRadiusKm: number;
  hasVehicle: boolean;
  showPhone: boolean;
  materials: ShopMaterialInput[];
}

/** Changes to a shop: only the fields that are sent change. */
export type ShopChanges = Partial<NewShop>;

export const CATEGORIES_QUERY_KEY = ["categories"] as const;
export const MY_SHOP_QUERY_KEY = ["shops", "me"] as const;

export const shopApi = {
  categories: (signal?: AbortSignal) => api.get<{ categories: Material[] }>("/categories", { signal }),

  /** My shop, or null if I haven't set one up yet. */
  getMine: async (signal?: AbortSignal): Promise<MyShop | null> => {
    try {
      const data = await api.get<{ shop: MyShop }>("/shops/me", { signal });
      return data.shop;
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        return null;
      }
      throw error;
    }
  },

  create: async (shop: NewShop): Promise<MyShop> => (await api.post<{ shop: MyShop }>("/shops", shop)).shop,
  update: async (changes: ShopChanges): Promise<MyShop> => (await api.patch<{ shop: MyShop }>("/shops/me", changes)).shop,
};
