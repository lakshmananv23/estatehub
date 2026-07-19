export type PropertyType = 'Apartment' | 'Villa' | 'Independent House' | 'Commercial' | 'Plot';
export type ListingType = 'Buy' | 'Rent';
export type FurnishingStatus = 'Furnished' | 'Semi-Furnished' | 'Unfurnished';

export interface Agent {
  id: string;
  name: string;
  photo: string;
  role: string;
  phone: string;
  email: string;
  rating: number;
  salesCount: number;
}

export interface Property {
  id: string;
  title: string;
  type: PropertyType;
  purpose: ListingType;
  price: number;
  address: string;
  city: string;
  state: string;
  bedrooms: number;
  bathrooms: number;
  area: number; // in sq.ft
  parking: boolean;
  parkingCount?: number;
  furnished: FurnishingStatus;
  description: string;
  longDescription: string;
  images: string[];
  amenities: string[];
  featured: boolean;
  latest: boolean;
  yearBuilt: number;
  hoaFees?: number;
  addedDate: string;
  agentId: string;
  status?: 'Active' | 'Pending' | 'Sold';
}

export interface Review {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  comment: string;
  date: string;
}

export interface SearchFilters {
  purpose: ListingType;
  type: string; // 'all' or PropertyType
  city: string; // 'all' or specific city
  state: string; // 'all' or specific state
  minPrice: number;
  maxPrice: number;
  bedrooms: string; // 'all', '1', '2', '3', '4+'
  bathrooms: string; // 'all', '1', '2', '3+'
  furnished: string; // 'all' or FurnishingStatus
  parking: boolean | 'all';
  minArea: number;
  maxArea: number;
  sortBy: 'newest' | 'price-asc' | 'price-desc' | 'area-desc';
}

export interface Inquiry {
  id: string;
  propertyId: string;
  propertyName: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  message: string;
  date: string;
  status: 'New' | 'Contacted' | 'Closed';
}

export interface SavedProperty {
  id: string;
  propertyId: string;
  savedDate: string;
}

export interface BookingHistory {
  id: string;
  propertyId: string;
  propertyName: string;
  propertyAddress: string;
  agentName: string;
  bookingDate: string;
  timeSlot: string;
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  type: 'info' | 'alert' | 'success';
}
