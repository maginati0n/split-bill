import { OrderInput } from '@/types';

const STORAGE_KEY = 'billSplitter_lastOrder';

/**
 * Save order to localStorage
 */
export function saveToLocalStorage(order: OrderInput): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(order));
    }
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
}

/**
 * Load order from localStorage
 */
export function loadFromLocalStorage(): OrderInput | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    }
  } catch (error) {
    console.error('Failed to load from localStorage:', error);
  }
  return null;
}

/**
 * Clear saved order from localStorage
 */
export function clearLocalStorage(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch (error) {
    console.error('Failed to clear localStorage:', error);
  }
}
