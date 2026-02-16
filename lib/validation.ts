import { OrderInput, ValidationError } from '@/types';

export class ValidationService {
  /**
   * Validate complete order input
   */
  static validateOrder(input: OrderInput): ValidationError[] {
    const errors: ValidationError[] = [];

    // Validate participants
    if (input.participants.length === 0) {
      errors.push({ field: 'participants', message: 'At least one participant is required' });
    }

    input.participants.forEach((p, idx) => {
      if (!p.name || p.name.trim() === '') {
        errors.push({ field: `participants[${idx}].name`, message: 'Participant name cannot be empty' });
      }

      p.items.forEach((item, itemIdx) => {
        if (item.price < 0) {
          errors.push({
            field: `participants[${idx}].items[${itemIdx}].price`,
            message: 'Item price cannot be negative',
          });
        }
        if (item.quantity <= 0) {
          errors.push({
            field: `participants[${idx}].items[${itemIdx}].quantity`,
            message: 'Item quantity must be positive',
          });
        }
      });
    });

    // Validate fees
    if (input.tax && input.tax.value < 0) {
      errors.push({ field: 'tax', message: 'Tax cannot be negative' });
    }
    if (input.deliveryFee && input.deliveryFee < 0) {
      errors.push({ field: 'deliveryFee', message: 'Delivery fee cannot be negative' });
    }
    if (input.serviceFee && input.serviceFee < 0) {
      errors.push({ field: 'serviceFee', message: 'Service fee cannot be negative' });
    }

    // Validate promo
    if (input.promo && input.promo.value < 0) {
      errors.push({ field: 'promo', message: 'Promo value cannot be negative' });
    }

    // Warning for excessive discount
    if (input.promo) {
      const orderSubtotal = input.participants.reduce((sum, p) => {
        return sum + p.items.reduce((itemSum, item) => itemSum + item.price * item.quantity, 0);
      }, 0);

      const discountAmount = input.promo.type === 'percentage' 
        ? orderSubtotal * (input.promo.value / 100)
        : input.promo.value;

      if (discountAmount > orderSubtotal) {
        errors.push({ 
          field: 'promo', 
          message: 'Warning: Discount exceeds order subtotal. Final amounts may be negative.' 
        });
      }
    }

    // Warning for participants with no items
    const participantsWithNoItems = input.participants.filter(p => p.items.length === 0);
    if (participantsWithNoItems.length > 0 && (input.deliveryFee || input.serviceFee || input.tax)) {
      errors.push({
        field: 'participants',
        message: `Warning: ${participantsWithNoItems.length} participant(s) have no items but will still pay proportional fees.`
      });
    }

    return errors;
  }
}
