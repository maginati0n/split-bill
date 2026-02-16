import { OrderInput, CalculationResult } from '@/types';

export interface OrderHistory {
  id: string;
  orderName?: string;
  timestamp: number;
  orderInput: OrderInput;
  result: CalculationResult;
}

const HISTORY_KEY = 'bill-splitter-history';
const MAX_HISTORY = 50; // Keep last 50 orders

export function saveToHistory(orderInput: OrderInput, result: CalculationResult): void {
  if (typeof window === 'undefined') return;
  
  try {
    const history = getHistory();
    const newEntry: OrderHistory = {
      id: Date.now().toString(),
      orderName: orderInput.orderName,
      timestamp: Date.now(),
      orderInput,
      result,
    };
    
    history.unshift(newEntry);
    
    // Keep only last MAX_HISTORY entries
    if (history.length > MAX_HISTORY) {
      history.splice(MAX_HISTORY);
    }
    
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch (error) {
    console.error('Failed to save history:', error);
  }
}

export function getHistory(): OrderHistory[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(HISTORY_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function deleteHistoryEntry(id: string): void {
  if (typeof window === 'undefined') return;
  
  try {
    const history = getHistory().filter(entry => entry.id !== id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch (error) {
    console.error('Failed to delete history entry:', error);
  }
}

export function clearHistory(): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (error) {
    console.error('Failed to clear history:', error);
  }
}

export function getAnalytics() {
  const history = getHistory();
  
  if (history.length === 0) {
    return {
      totalOrders: 0,
      totalSpent: 0,
      averageOrderValue: 0,
      participantStats: {},
      currencyBreakdown: {},
      recentActivity: [],
    };
  }
  
  const participantStats: {[name: string]: {count: number, totalSpent: number}} = {};
  const currencyBreakdown: {[currency: string]: {count: number, total: number}} = {};
  
  let totalSpent = 0;
  
  history.forEach(entry => {
    const currency = entry.orderInput.currency;
    totalSpent += entry.result.grandTotal;
    
    // Currency breakdown
    if (!currencyBreakdown[currency]) {
      currencyBreakdown[currency] = { count: 0, total: 0 };
    }
    currencyBreakdown[currency].count++;
    currencyBreakdown[currency].total += entry.result.grandTotal;
    
    // Participant stats
    entry.result.participants.forEach(p => {
      if (!participantStats[p.name]) {
        participantStats[p.name] = { count: 0, totalSpent: 0 };
      }
      participantStats[p.name].count++;
      participantStats[p.name].totalSpent += p.finalAmount;
    });
  });
  
  return {
    totalOrders: history.length,
    totalSpent,
    averageOrderValue: totalSpent / history.length,
    participantStats,
    currencyBreakdown,
    recentActivity: history.slice(0, 10),
  };
}

export function exportHistoryAsCSV(): string {
  const history = getHistory();
  
  if (history.length === 0) {
    return 'No history to export';
  }
  
  let csv = 'Date,Order Name,Currency,Total,Participants,Items\n';
  
  history.forEach(entry => {
    const date = new Date(entry.timestamp).toLocaleDateString();
    const orderName = entry.orderName || 'Unnamed Order';
    const currency = entry.orderInput.currency;
    const total = entry.result.grandTotal;
    const participants = entry.result.participants.length;
    const items = entry.orderInput.participants.reduce((sum, p) => sum + p.items.length, 0);
    
    csv += `${date},"${orderName}",${currency},${total},${participants},${items}\n`;
  });
  
  return csv;
}

export function downloadCSV(): void {
  const csv = exportHistoryAsCSV();
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `bill-splitter-history-${Date.now()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}
