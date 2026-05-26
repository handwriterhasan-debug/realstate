export type PropertyType = 'house' | 'apartment' | 'villa' | 'penthouse' | 'townhouse';
export type ListingStatus = 'buy' | 'rent' | 'sold';

export interface Property {
  id: string;
  title: string;
  price: number;
  type: PropertyType;
  status: ListingStatus;
  location: string;
  address: string;
  bedrooms: number;
  bathrooms: number;
  area: number; // in sq ft
  images: string[];
  description: string;
  featured: boolean;
  amenities: string[];
  yearBuilt: number;
  agentId: string;
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  avatar: string;
  phone: string;
  email: string;
  listingsCount: number;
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
  type: 'showing' | 'offer' | 'question';
  preferredDate?: string;
  preferredTime?: string;
  status: 'new' | 'contacted' | 'resolved';
}

export interface MortgageResult {
  monthlyPayment: number;
  principalAndInterest: number;
  propertyTax: number;
  propertyInsurance: number;
  hoa: number;
  totalMonthly: number;
}
