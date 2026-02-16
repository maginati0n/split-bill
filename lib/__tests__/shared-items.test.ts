import { CalculationEngine } from '../calculation';
import { OrderInput, Participant } from '@/types';

describe('CalculationEngine - Shared Items', () => {
  it('splits shared item cost equally among participants', () => {
    const participants: Participant[] = [
      {
        name: 'Alice',
        items: [
          { name: 'Pizza', price: 30, quantity: 1, isShared: true, sharedWith: ['Bob', 'Charlie'] },
          { name: 'Coke', price: 5, quantity: 1 },
        ],
      },
      {
        name: 'Bob',
        items: [{ name: 'Fries', price: 8, quantity: 1 }],
      },
      {
        name: 'Charlie',
        items: [{ name: 'Burger', price: 12, quantity: 1 }],
      },
    ];

    const orderInput: OrderInput = {
      currency: 'USD',
      participants,
      deliveryFee: 0,
      serviceFee: 0,
    };

    const result = CalculationEngine.calculate(orderInput);

    // Pizza ($30) split 3 ways = $10 each
    // Alice: $10 (pizza share) + $5 (coke) = $15
    // Bob: $10 (pizza share) + $8 (fries) = $18
    // Charlie: $10 (pizza share) + $12 (burger) = $22

    expect(result.participants[0].finalAmount).toBe(15);
    expect(result.participants[1].finalAmount).toBe(18);
    expect(result.participants[2].finalAmount).toBe(22);
    expect(result.grandTotal).toBe(55); // 30 + 5 + 8 + 12
  });

  it('handles multiple shared items correctly', () => {
    const participants: Participant[] = [
      {
        name: 'Alice',
        items: [
          { name: 'Pizza', price: 30, quantity: 1, isShared: true, sharedWith: ['Bob'] },
          { name: 'Salad', price: 10, quantity: 1, isShared: true, sharedWith: ['Bob'] },
        ],
      },
      {
        name: 'Bob',
        items: [{ name: 'Drink', price: 5, quantity: 1 }],
      },
    ];

    const orderInput: OrderInput = {
      currency: 'USD',
      participants,
      deliveryFee: 0,
      serviceFee: 0,
    };

    const result = CalculationEngine.calculate(orderInput);

    // Pizza ($30) split 2 ways = $15 each
    // Salad ($10) split 2 ways = $5 each
    // Alice: $15 (pizza) + $5 (salad) = $20
    // Bob: $15 (pizza) + $5 (salad) + $5 (drink) = $25

    expect(result.participants[0].finalAmount).toBe(20);
    expect(result.participants[1].finalAmount).toBe(25);
    expect(result.grandTotal).toBe(45);
  });

  it('handles shared items with fees and discounts', () => {
    const participants: Participant[] = [
      {
        name: 'Alice',
        items: [{ name: 'Pizza', price: 100, quantity: 1, isShared: true, sharedWith: ['Bob'] }],
      },
      {
        name: 'Bob',
        items: [],
      },
    ];

    const orderInput: OrderInput = {
      currency: 'IDR',
      participants,
      tax: { type: 'percentage', value: 10 },
      deliveryFee: 20,
      serviceFee: 0,
      promo: { type: 'fixed', value: 10 },
    };

    const result = CalculationEngine.calculate(orderInput);

    // Pizza: 100 (split 2 ways = 50 each)
    // Subtotal: 100
    // Tax (10%): 10
    // Delivery: 20
    // Discount: -10
    // Grand Total: 120
    // Each person pays: 60 (proportional to their 50% share)

    expect(result.participants[0].finalAmount).toBe(60);
    expect(result.participants[1].finalAmount).toBe(60);
    expect(result.grandTotal).toBe(120);
  });

  it('handles non-shared items correctly', () => {
    const participants: Participant[] = [
      {
        name: 'Alice',
        items: [{ name: 'Burger', price: 20, quantity: 1 }],
      },
      {
        name: 'Bob',
        items: [{ name: 'Fries', price: 10, quantity: 1 }],
      },
    ];

    const orderInput: OrderInput = {
      currency: 'USD',
      participants,
      deliveryFee: 0,
      serviceFee: 0,
    };

    const result = CalculationEngine.calculate(orderInput);

    expect(result.participants[0].finalAmount).toBe(20);
    expect(result.participants[1].finalAmount).toBe(10);
    expect(result.grandTotal).toBe(30);
  });

  it('handles participant sharing item from another participant', () => {
    const participants: Participant[] = [
      {
        name: 'Alice',
        items: [{ name: 'Pizza', price: 60, quantity: 1, isShared: true, sharedWith: ['Bob', 'Charlie'] }],
      },
      {
        name: 'Bob',
        items: [{ name: 'Pasta', price: 30, quantity: 1, isShared: true, sharedWith: ['Alice'] }],
      },
      {
        name: 'Charlie',
        items: [],
      },
    ];

    const orderInput: OrderInput = {
      currency: 'USD',
      participants,
      deliveryFee: 0,
      serviceFee: 0,
    };

    const result = CalculationEngine.calculate(orderInput);

    // Pizza ($60) split 3 ways = $20 each
    // Pasta ($30) split 2 ways = $15 each
    // Alice: $20 (pizza) + $15 (pasta) = $35
    // Bob: $20 (pizza) + $15 (pasta) = $35
    // Charlie: $20 (pizza) = $20

    expect(result.participants[0].finalAmount).toBe(35);
    expect(result.participants[1].finalAmount).toBe(35);
    expect(result.participants[2].finalAmount).toBe(20);
    expect(result.grandTotal).toBe(90);
  });
});
