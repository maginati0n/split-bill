import { CalculationEngine } from '../calculation';
import { OrderInput } from '@/types';

describe('CalculationEngine', () => {
  test('calculates simple two-person order correctly', () => {
    const input: OrderInput = {
      currency: 'IDR',
      participants: [
        { name: 'Alice', items: [{ name: 'Burger', price: 30000, quantity: 1 }] },
        { name: 'Bob', items: [{ name: 'Pizza', price: 60000, quantity: 1 }] },
      ],
      deliveryFee: 15000,
    };

    const result = CalculationEngine.calculate(input);

    expect(result.orderSubtotal).toBe(90000);
    expect(result.grandTotal).toBe(105000);
    
    // Alice should pay 30000 + (15000 * 1/3) = 35000
    expect(result.participants[0].finalAmount).toBe(35000);
    
    // Bob should pay 60000 + (15000 * 2/3) = 70000
    expect(result.participants[1].finalAmount).toBe(70000);
    
    // Sum should equal grand total
    const sum = result.participants.reduce((s, p) => s + p.finalAmount, 0);
    expect(sum).toBe(result.grandTotal);
  });

  test('handles percentage tax correctly', () => {
    const input: OrderInput = {
      currency: 'IDR',
      participants: [
        { name: 'Alice', items: [{ name: 'Food', price: 100000, quantity: 1 }] },
      ],
      tax: { type: 'percentage', value: 10 },
    };

    const result = CalculationEngine.calculate(input);

    expect(result.orderSubtotal).toBe(100000);
    expect(result.totalTax).toBe(10000);
    expect(result.grandTotal).toBe(110000);
    expect(result.participants[0].finalAmount).toBe(110000);
  });

  test('handles percentage discount correctly', () => {
    const input: OrderInput = {
      currency: 'IDR',
      participants: [
        { name: 'Alice', items: [{ name: 'Food', price: 100000, quantity: 1 }] },
      ],
      promo: { type: 'percentage', value: 20 },
    };

    const result = CalculationEngine.calculate(input);

    expect(result.orderSubtotal).toBe(100000);
    expect(result.totalDiscount).toBe(20000);
    expect(result.grandTotal).toBe(80000);
    expect(result.participants[0].finalAmount).toBe(80000);
  });

  test('rounds IDR amounts to whole numbers', () => {
    const input: OrderInput = {
      currency: 'IDR',
      participants: [
        { name: 'Alice', items: [{ name: 'Food', price: 10000, quantity: 1 }] },
        { name: 'Bob', items: [{ name: 'Food', price: 10000, quantity: 1 }] },
        { name: 'Charlie', items: [{ name: 'Food', price: 10000, quantity: 1 }] },
      ],
      deliveryFee: 10000, // Will be split 3333.33 each
    };

    const result = CalculationEngine.calculate(input);

    // All amounts should be whole numbers
    result.participants.forEach(p => {
      expect(Number.isInteger(p.finalAmount)).toBe(true);
    });
  });
});
