'use client';

import { useState, useEffect } from 'react';
import { OrderInput, ValidationError, CalculationResult } from '@/types';
import { CalculationEngine } from '@/lib/calculation';
import { ValidationService } from '@/lib/validation';
import { loadFromLocalStorage, saveToLocalStorage } from '@/lib/storage';
import { saveToHistory } from '@/lib/history';
import OrderInputForm from '@/components/OrderInputForm';
import ResultsDisplay from '@/components/ResultsDisplay';
import HistoryPanel from '@/components/HistoryPanel';

function getDefaultOrder(): OrderInput {
  return {
    currency: 'IDR',
    participants: [],
    tax: undefined,
    deliveryFee: 0,
    serviceFee: 0,
    promo: undefined,
  };
}

export default function BillSplitterPage() {
  const [orderInput, setOrderInput] = useState<OrderInput>(getDefaultOrder());
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [calculationResult, setCalculationResult] = useState<CalculationResult | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = loadFromLocalStorage();
    if (saved) {
      setOrderInput(saved);
    }
    setIsLoaded(true);
  }, []);

  // Recalculate on any input change
  useEffect(() => {
    if (!isLoaded) return;

    const errors = ValidationService.validateOrder(orderInput);
    setValidationErrors(errors);

    // Only calculate if there are no errors (or only warnings)
    const criticalErrors = errors.filter(e => !e.message.startsWith('Warning:'));
    if (criticalErrors.length === 0 && orderInput.participants.length > 0) {
      const result = CalculationEngine.calculate(orderInput);
      setCalculationResult(result);
    } else {
      setCalculationResult(null);
    }

    // Save to localStorage (debounced by React's batching)
    saveToLocalStorage(orderInput);
  }, [orderInput, isLoaded]);

  const handleViewBill = () => {
    if (calculationResult) {
      // Save to history before showing results
      saveToHistory(orderInput, calculationResult);
      setShowResults(true);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <OrderInputForm
        orderInput={orderInput}
        onChange={setOrderInput}
        errors={validationErrors}
        onClear={() => setOrderInput(getDefaultOrder())}
        onShowHistory={() => setShowHistory(true)}
      />

      {/* Floating Action Button */}
      {calculationResult && !showResults && (
        <button
          onClick={handleViewBill}
          className="fixed bottom-6 right-6 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white px-6 py-4 rounded-full shadow-2xl flex items-center gap-3 hover:scale-105 transition-transform z-50 font-semibold"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
          <span>View Bill</span>
        </button>
      )}

      {/* Results Modal/Sheet */}
      {calculationResult && showResults && (
        <ResultsDisplay 
          result={calculationResult} 
          currency={orderInput.currency}
          onClose={() => setShowResults(false)}
        />
      )}

      {/* History Panel */}
      {showHistory && (
        <HistoryPanel
          onClose={() => setShowHistory(false)}
          onLoadOrder={(loadedOrder) => {
            setOrderInput(loadedOrder);
            setShowHistory(false);
          }}
        />
      )}
    </div>
  );
}
