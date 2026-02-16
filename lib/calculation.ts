import { Item, Participant, OrderInput, ParticipantResult, CalculationResult, Fee } from '@/types';

export class CalculationEngine {
  /**
   * Calculate total for a single item
   */
  static calculateItemTotal(item: Item): number {
    return item.price * item.quantity;
  }

  /**
   * Calculate subtotal for a single participant, including shared items
   */
  static calculateParticipantSubtotal(participant: Participant, allParticipants: Participant[]): number {
    let subtotal = 0;
    
    // Add participant's own items
    for (const item of participant.items) {
      if (item.isShared && item.sharedWith && item.sharedWith.length > 0) {
        // Split the item cost among shared participants (owner + sharedWith)
        const shareCount = item.sharedWith.length + 1; // +1 for the owner
        const itemTotal = this.calculateItemTotal(item);
        subtotal += itemTotal / shareCount;
      } else {
        // Regular item, full cost
        subtotal += this.calculateItemTotal(item);
      }
    }
    
    // Check if this participant is included in other participants' shared items
    for (const otherParticipant of allParticipants) {
      if (otherParticipant.name === participant.name) continue;
      
      for (const item of otherParticipant.items) {
        if (item.isShared && item.sharedWith?.includes(participant.name)) {
          const shareCount = item.sharedWith.length + 1; // +1 for the owner
          const itemTotal = this.calculateItemTotal(item);
          subtotal += itemTotal / shareCount;
        }
      }
    }
    
    return subtotal;
  }

  /**
   * Calculate subtotal for entire order
   */
  static calculateOrderSubtotal(participants: Participant[]): number {
    return participants.reduce((sum, p) => sum + this.calculateParticipantSubtotal(p, participants), 0);
  }

  /**
   * Calculate tax amount
   */
  private static calculateTax(subtotal: number, tax?: Fee): number {
    if (!tax) return 0;
    if (tax.type === 'percentage') {
      return subtotal * (tax.value / 100);
    }
    return tax.value;
  }

  /**
   * Calculate discount amount
   */
  private static calculateDiscount(subtotal: number, promo?: Fee): number {
    if (!promo) return 0;
    if (promo.type === 'percentage') {
      return subtotal * (promo.value / 100);
    }
    return promo.value;
  }

  /**
   * Allocate fees and discounts to participants proportionally
   */
  private static allocateToParticipants(
    participants: Participant[],
    orderSubtotal: number,
    totalTax: number,
    deliveryFee: number,
    serviceFee: number,
    totalDiscount: number,
    currency: string
  ): ParticipantResult[] {
    const results: ParticipantResult[] = [];

    for (const participant of participants) {
      const subtotal = this.calculateParticipantSubtotal(participant, participants);
      const ratio = orderSubtotal > 0 ? subtotal / orderSubtotal : 0;

      const allocatedTax = totalTax * ratio;
      const allocatedDeliveryFee = deliveryFee * ratio;
      const allocatedServiceFee = serviceFee * ratio;
      const allocatedDiscount = totalDiscount * ratio;

      let finalAmount = subtotal + allocatedTax + allocatedDeliveryFee + allocatedServiceFee - allocatedDiscount;

      // Round based on currency
      if (currency === 'IDR') {
        finalAmount = Math.round(finalAmount);
      }

      results.push({
        name: participant.name,
        subtotal,
        allocatedTax,
        allocatedDeliveryFee,
        allocatedServiceFee,
        allocatedDiscount,
        finalAmount,
      });
    }

    return results;
  }

  /**
   * Main entry point for calculations
   */
  static calculate(input: OrderInput): CalculationResult {
    // 1. Calculate subtotals
    const orderSubtotal = this.calculateOrderSubtotal(input.participants);

    // 2. Calculate total fees
    const totalTax = this.calculateTax(orderSubtotal, input.tax);
    const totalFees = (input.deliveryFee || 0) + (input.serviceFee || 0);

    // 3. Calculate total discount
    const totalDiscount = this.calculateDiscount(orderSubtotal, input.promo);

    // 4. Calculate grand total
    let grandTotal = orderSubtotal + totalTax + totalFees - totalDiscount;

    // 5. Allocate costs to participants
    const participants = this.allocateToParticipants(
      input.participants,
      orderSubtotal,
      totalTax,
      input.deliveryFee || 0,
      input.serviceFee || 0,
      totalDiscount,
      input.currency
    );

    // 6. Handle rounding errors - adjust last participant to match grand total exactly
    if (input.currency === 'IDR') {
      grandTotal = Math.round(grandTotal);
      const participantsTotal = participants.reduce((sum, p) => sum + p.finalAmount, 0);
      const roundingDiff = grandTotal - participantsTotal;
      
      if (Math.abs(roundingDiff) > 0 && participants.length > 0) {
        // Adjust the last participant's amount to fix rounding error
        participants[participants.length - 1].finalAmount += roundingDiff;
      }
    }

    return {
      orderSubtotal,
      totalTax,
      totalFees,
      totalDiscount,
      grandTotal,
      participants,
    };
  }
}
