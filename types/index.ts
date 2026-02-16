// Represents a single food item
export interface Item {
  name: string;
  price: number; // in smallest currency unit (e.g., cents, rupiah)
  quantity: number;
  sharedWith?: string[]; // Array of participant names this item is shared with
  isShared?: boolean; // Flag to indicate if item is shared
}

// Represents a participant in the order
export interface Participant {
  name: string;
  items: Item[];
}

// Fee or discount can be percentage or fixed
export type FeeType = 'percentage' | 'fixed';

export interface Fee {
  type: FeeType;
  value: number;
}

// Complete order input
export interface OrderInput {
  orderName?: string;
  currency: string; // e.g., 'IDR', 'USD'
  participants: Participant[];
  tax?: Fee;
  deliveryFee?: number;
  serviceFee?: number;
  promo?: Fee;
}

// Calculation results for a single participant
export interface ParticipantResult {
  name: string;
  subtotal: number;
  allocatedTax: number;
  allocatedDeliveryFee: number;
  allocatedServiceFee: number;
  allocatedDiscount: number;
  finalAmount: number;
}

// Complete calculation output
export interface CalculationResult {
  orderSubtotal: number;
  totalTax: number;
  totalFees: number;
  totalDiscount: number;
  grandTotal: number;
  participants: ParticipantResult[];
}

// Validation errors
export interface ValidationError {
  field: string;
  message: string;
}

// Template for quick participant entry
export interface ParticipantTemplate {
  id: string;
  name: string;
  createdAt: number;
}

// Template for common items
export interface ItemTemplate {
  id: string;
  name: string;
  price: number;
  createdAt: number;
}
