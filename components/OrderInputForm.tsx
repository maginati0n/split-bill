'use client';

import { useState, useEffect, useRef } from 'react';
import { OrderInput, ValidationError, FeeType } from '@/types';
import { getParticipantTemplates, saveParticipantTemplate, deleteParticipantTemplate } from '@/lib/templates';
import Toast from './Toast';

interface OrderInputFormProps {
  orderInput: OrderInput;
  onChange: (input: OrderInput) => void;
  errors: ValidationError[];
  onClear?: () => void;
  onShowHistory?: () => void;
}

export default function OrderInputForm({ orderInput, onChange, errors, onClear, onShowHistory }: OrderInputFormProps) {
  const [showTemplates, setShowTemplates] = useState(false);
  const [templates, setTemplates] = useState(getParticipantTemplates());
  const [showSharedItemModal, setShowSharedItemModal] = useState<{participantIdx: number, itemIdx: number} | null>(null);
  const [livePreview, setLivePreview] = useState<{[key: string]: number}>({});
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error' | 'info'} | null>(null);
  
  const getError = (field: string) => errors.find((e) => e.field === field)?.message;

  // Calculate live preview for each participant
  useEffect(() => {
    if (orderInput.participants.length === 0) {
      setLivePreview({});
      return;
    }

    const preview: {[key: string]: number} = {};
    const { CalculationEngine } = require('@/lib/calculation');
    
    try {
      const result = CalculationEngine.calculate(orderInput);
      result.participants.forEach((p: any) => {
        preview[p.name] = p.finalAmount;
      });
      setLivePreview(preview);
    } catch {
      setLivePreview({});
    }
  }, [orderInput]);

  const updateOrderInput = (updates: Partial<OrderInput>) => {
    onChange({ ...orderInput, ...updates });
  };

  const formatCurrency = (amount: number): string => {
    if (orderInput.currency === 'IDR') {
      return `Rp ${Math.round(amount).toLocaleString('id-ID')}`;
    }
    return `$${amount.toFixed(2)}`;
  };

  const addParticipant = () => {
    onChange({
      ...orderInput,
      participants: [...orderInput.participants, { name: '', items: [] }],
    });
  };

  const duplicateParticipant = (index: number) => {
    const participant = orderInput.participants[index];
    const duplicated = {
      name: `${participant.name} (Copy)`,
      items: participant.items.map(item => ({ ...item })),
    };
    const newParticipants = [...orderInput.participants];
    newParticipants.splice(index + 1, 0, duplicated);
    onChange({ ...orderInput, participants: newParticipants });
    setToast({ message: 'Participant duplicated', type: 'success' });
  };

  const moveParticipant = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === orderInput.participants.length - 1) return;
    
    const newParticipants = [...orderInput.participants];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newParticipants[index], newParticipants[targetIndex]] = [newParticipants[targetIndex], newParticipants[index]];
    onChange({ ...orderInput, participants: newParticipants });
  };

  const addParticipantFromTemplate = (name: string) => {
    onChange({
      ...orderInput,
      participants: [...orderInput.participants, { name, items: [] }],
    });
    setShowTemplates(false);
  };

  const saveCurrentParticipantsAsTemplates = () => {
    orderInput.participants.forEach(p => {
      if (p.name.trim()) {
        saveParticipantTemplate(p.name);
      }
    });
    setTemplates(getParticipantTemplates());
    setToast({ message: 'Participants saved!', type: 'success' });
  };

  const handleDeleteTemplate = (id: string) => {
    if (confirm('Remove this participant from quick add list?')) {
      deleteParticipantTemplate(id);
      setTemplates(getParticipantTemplates());
    }
  };

  const handleClearAll = () => {
    if (confirm('⚠️ Clear all data? This will remove all participants, items, and fees. This cannot be undone.')) {
      if (onClear) onClear();
    }
  };

  const removeParticipant = (index: number) => {
    const newParticipants = orderInput.participants.filter((_, i) => i !== index);
    onChange({ ...orderInput, participants: newParticipants });
  };

  const updateParticipant = (index: number, name: string) => {
    // Limit name length to prevent overflow
    const trimmedName = name.slice(0, 50);
    const newParticipants = [...orderInput.participants];
    newParticipants[index] = { ...newParticipants[index], name: trimmedName };
    onChange({ ...orderInput, participants: newParticipants });
  };

  const addItem = (participantIndex: number) => {
    const newParticipants = [...orderInput.participants];
    newParticipants[participantIndex].items.push({ name: '', price: 0, quantity: 1 });
    onChange({ ...orderInput, participants: newParticipants });
  };

  const duplicateItem = (participantIndex: number, itemIndex: number) => {
    const newParticipants = [...orderInput.participants];
    const item = newParticipants[participantIndex].items[itemIndex];
    const duplicated = { ...item, name: `${item.name} (Copy)` };
    newParticipants[participantIndex].items.splice(itemIndex + 1, 0, duplicated);
    onChange({ ...orderInput, participants: newParticipants });
  };

  const removeItem = (participantIndex: number, itemIndex: number) => {
    const newParticipants = [...orderInput.participants];
    newParticipants[participantIndex].items = newParticipants[participantIndex].items.filter(
      (_, i) => i !== itemIndex
    );
    onChange({ ...orderInput, participants: newParticipants });
  };

  const updateItem = (
    participantIndex: number,
    itemIndex: number,
    field: 'name' | 'price' | 'quantity',
    value: string | number
  ) => {
    const newParticipants = [...orderInput.participants];
    let processedValue = value;
    
    // Handle edge cases
    if (field === 'name' && typeof value === 'string') {
      processedValue = value.slice(0, 100); // Limit item name length
    } else if (field === 'price' && typeof value === 'number') {
      processedValue = Math.max(0, Math.min(value, 999999999)); // Limit price range
    } else if (field === 'quantity' && typeof value === 'number') {
      processedValue = Math.max(1, Math.min(value, 9999)); // Limit quantity range
    }
    
    newParticipants[participantIndex].items[itemIndex] = {
      ...newParticipants[participantIndex].items[itemIndex],
      [field]: processedValue,
    };
    onChange({ ...orderInput, participants: newParticipants });
  };

  const toggleSharedItem = (participantIdx: number, itemIdx: number) => {
    setShowSharedItemModal({ participantIdx, itemIdx });
  };

  const updateSharedWith = (participantIdx: number, itemIdx: number, sharedWith: string[]) => {
    const newParticipants = [...orderInput.participants];
    const item = newParticipants[participantIdx].items[itemIdx];
    
    if (sharedWith.length > 0) {
      item.isShared = true;
      item.sharedWith = sharedWith;
    } else {
      item.isShared = false;
      item.sharedWith = undefined;
    }
    
    onChange({ ...orderInput, participants: newParticipants });
    setShowSharedItemModal(null);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Mobile Header */}
      <div className="sticky top-0 z-50 bg-white border-b border-slate-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-slate-900">Split Bill</h1>
          <div className="flex gap-2">
            {onShowHistory && (
              <button
                onClick={onShowHistory}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 transition-colors"
                title="View history"
                aria-label="View history"
              >
                <svg className="w-5 h-5 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </button>
            )}
            {orderInput.participants.length > 0 && onClear && (
              <button
                onClick={handleClearAll}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
                title="Clear all data"
                aria-label="Clear all data"
              >
                <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6 pb-32">
        {/* Progress Indicator */}
        {orderInput.participants.length > 0 && Object.keys(livePreview).length > 0 && (
          <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-4 text-white shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium opacity-90">Total Bill</span>
              <span className="text-2xl font-bold">
                {formatCurrency(Object.values(livePreview).reduce((sum, val) => sum + val, 0))}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs opacity-75">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span>Split among {orderInput.participants.length} {orderInput.participants.length === 1 ? 'person' : 'people'}</span>
            </div>
          </div>
        )}
        
        {/* Order Info */}
        <div className="space-y-3">
          <input
            type="text"
            value={orderInput.orderName || ''}
            onChange={(e) => updateOrderInput({ orderName: e.target.value })}
            className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl text-slate-900 placeholder:text-slate-400 font-medium text-base"
            placeholder="Order name (optional)"
            style={{ fontSize: '16px' }}
          />
          
          <select
            value={orderInput.currency}
            onChange={(e) => updateOrderInput({ currency: e.target.value })}
            className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl text-slate-900 font-medium appearance-none cursor-pointer relative z-10 text-base"
            style={{ fontSize: '16px', backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em', paddingRight: '2.5rem' }}
          >
            <option value="IDR">🇮🇩 IDR</option>
            <option value="USD">🇺🇸 USD</option>
          </select>
        </div>

        {/* Participants Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">Participants</h2>
            <div className="flex gap-2">
              {orderInput.participants.length > 0 && (
                <button
                  onClick={saveCurrentParticipantsAsTemplates}
                  className="px-3 py-2 bg-slate-200 text-slate-700 rounded-full text-sm font-semibold"
                >
                  💾 Save
                </button>
              )}
              <button
                onClick={() => setShowTemplates(!showTemplates)}
                className="px-3 py-2 bg-emerald-100 text-emerald-700 rounded-full text-sm font-semibold"
              >
                ⚡ Quick Add
              </button>
              <button
                onClick={addParticipant}
                className="w-10 h-10 bg-emerald-500 text-white rounded-full flex items-center justify-center font-bold text-xl shadow-lg"
              >
                +
              </button>
            </div>
          </div>

          {/* Templates Panel */}
          {showTemplates && (
            <div className="mb-4 bg-emerald-50 rounded-2xl p-4 border-2 border-emerald-200">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-emerald-900 text-sm">Quick Add Participants</h3>
                <button
                  onClick={() => setShowTemplates(false)}
                  className="text-emerald-600 text-sm font-semibold"
                >
                  Close
                </button>
              </div>
              {templates.length === 0 ? (
                <p className="text-emerald-700 text-sm">No saved participants yet. Add participants and click "Save" to create templates.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {templates.map(template => (
                    <div key={template.id} className="flex items-center gap-1 bg-white rounded-lg px-3 py-2 shadow-sm">
                      <button
                        onClick={() => addParticipantFromTemplate(template.name)}
                        className="text-slate-900 font-medium text-sm"
                      >
                        {template.name}
                      </button>
                      <button
                        onClick={() => handleDeleteTemplate(template.id)}
                        className="text-red-500 font-bold text-sm ml-1"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {getError('participants') && (
            <div className="mb-3 p-3 bg-red-50 rounded-xl border border-red-200" role="alert">
              <div className="flex items-start gap-2">
                <svg className="w-5 h-5 text-red-600 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-red-600 text-sm font-medium">{getError('participants')}</p>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {orderInput.participants.length === 0 ? (
              <div className="text-center py-12 px-4">
                <div className="text-6xl mb-4">👥</div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">No Participants Yet</h3>
                <p className="text-slate-600 text-sm mb-4">
                  Add participants to start splitting the bill
                </p>
                <button
                  onClick={addParticipant}
                  className="bg-emerald-500 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:bg-emerald-600 transition-colors"
                >
                  Add First Participant
                </button>
              </div>
            ) : (
              orderInput.participants.map((participant, pIdx) => (
              <div key={pIdx} className="bg-slate-50 rounded-2xl p-4">
                {/* Participant Header */}
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md">
                    {participant.name ? participant.name.charAt(0).toUpperCase() : '?'}
                  </div>
                  <input
                    type="text"
                    value={participant.name}
                    onChange={(e) => updateParticipant(pIdx, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addItem(pIdx);
                      }
                    }}
                    className="flex-1 px-4 py-2.5 bg-white border-0 rounded-xl text-slate-900 placeholder:text-slate-400 font-medium shadow-sm text-base"
                    placeholder="Name"
                    style={{ fontSize: '16px' }}
                  />
                  
                  {/* Action Buttons */}
                  <div className="flex gap-1">
                    {/* Move Up */}
                    {pIdx > 0 && (
                      <button
                        onClick={() => moveParticipant(pIdx, 'up')}
                        className="w-8 h-8 bg-slate-200 text-slate-700 rounded-lg flex items-center justify-center font-bold hover:bg-slate-300 transition-colors"
                        title="Move up"
                      >
                        ↑
                      </button>
                    )}
                    
                    {/* Move Down */}
                    {pIdx < orderInput.participants.length - 1 && (
                      <button
                        onClick={() => moveParticipant(pIdx, 'down')}
                        className="w-8 h-8 bg-slate-200 text-slate-700 rounded-lg flex items-center justify-center font-bold hover:bg-slate-300 transition-colors"
                        title="Move down"
                      >
                        ↓
                      </button>
                    )}
                    
                    {/* Duplicate */}
                    <button
                      onClick={() => duplicateParticipant(pIdx)}
                      className="w-8 h-8 bg-blue-500 text-white rounded-lg flex items-center justify-center font-bold hover:bg-blue-600 transition-colors"
                      title="Duplicate participant"
                    >
                      📋
                    </button>
                    
                    {/* Remove */}
                    <button
                      onClick={() => removeParticipant(pIdx)}
                      className="w-8 h-8 bg-red-500 text-white rounded-lg flex items-center justify-center font-bold hover:bg-red-600 transition-colors"
                      title="Remove participant"
                    >
                      ×
                    </button>
                  </div>
                </div>
                {getError(`participants[${pIdx}].name`) && (
                  <p className="text-red-500 text-xs mb-2 ml-1">{getError(`participants[${pIdx}].name`)}</p>
                )}

                {/* Live Preview */}
                {participant.name && livePreview[participant.name] !== undefined && (
                  <div className="mb-3 px-3 py-2 bg-emerald-50 rounded-xl border border-emerald-200">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-700">Will pay:</span>
                      <span className="text-lg font-bold text-emerald-600">
                        {formatCurrency(livePreview[participant.name])}
                      </span>
                    </div>
                  </div>
                )}

                {/* Items */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-700">Items</span>
                    <button
                      onClick={() => addItem(pIdx)}
                      className="text-emerald-600 text-sm font-semibold hover:text-emerald-700 transition-colors"
                    >
                      + Add Item
                    </button>
                  </div>

                  {participant.items.length === 0 ? (
                    <div className="text-center py-6 px-4 bg-white rounded-xl">
                      <div className="text-3xl mb-2">🍽️</div>
                      <p className="text-slate-500 text-xs mb-3">No items yet</p>
                      <button
                        onClick={() => addItem(pIdx)}
                        className="text-emerald-600 text-sm font-semibold hover:text-emerald-700"
                      >
                        Add first item
                      </button>
                    </div>
                  ) : (
                    participant.items.map((item, iIdx) => (
                    <div key={iIdx} className="bg-white rounded-xl p-3 shadow-sm">
                      <div className="flex gap-2 mb-2">
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => updateItem(pIdx, iIdx, 'name', e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const priceInput = e.currentTarget.parentElement?.parentElement?.querySelector('input[type="number"]') as HTMLInputElement;
                              priceInput?.focus();
                            }
                          }}
                          className="flex-1 px-3 py-2 bg-slate-50 border-0 rounded-lg text-slate-900 placeholder:text-slate-400 text-base"
                          placeholder="Item name"
                          style={{ fontSize: '16px' }}
                        />
                        <button
                          onClick={() => duplicateItem(pIdx, iIdx)}
                          className="w-10 h-10 bg-blue-500 text-white rounded-lg flex items-center justify-center font-bold hover:bg-blue-600 transition-colors"
                          title="Duplicate item"
                        >
                          📋
                        </button>
                        <button
                          onClick={() => toggleSharedItem(pIdx, iIdx)}
                          className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold transition-colors ${
                            item.isShared 
                              ? 'bg-blue-500 text-white hover:bg-blue-600' 
                              : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                          }`}
                          title="Share this item"
                        >
                          👥
                        </button>
                        <button
                          onClick={() => removeItem(pIdx, iIdx)}
                          className="w-10 h-10 bg-red-500 text-white rounded-lg flex items-center justify-center font-bold hover:bg-red-600 transition-colors"
                          title="Remove item"
                        >
                          ×
                        </button>
                      </div>
                      {item.isShared && item.sharedWith && item.sharedWith.length > 0 && (
                        <div className="mb-2 px-2 py-1 bg-blue-50 rounded text-xs text-blue-700 font-medium">
                          Shared with: {item.sharedWith.join(', ')}
                        </div>
                      )}
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <input
                            type="number"
                            value={item.price || ''}
                            onChange={(e) => updateItem(pIdx, iIdx, 'price', Number(e.target.value) || 0)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                const qtyInput = e.currentTarget.parentElement?.parentElement?.querySelector('input[placeholder="Qty"]') as HTMLInputElement;
                                qtyInput?.focus();
                              }
                            }}
                            className="w-full px-3 py-2 bg-slate-50 border-0 rounded-lg text-slate-900 placeholder:text-slate-400 text-base"
                            placeholder="Price"
                            min="0"
                            style={{ fontSize: '16px' }}
                          />
                        </div>
                        <div className="w-20">
                          <input
                            type="number"
                            value={item.quantity || ''}
                            onChange={(e) => updateItem(pIdx, iIdx, 'quantity', Number(e.target.value) || 1)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                addItem(pIdx);
                              }
                            }}
                            className="w-full px-3 py-2 bg-slate-50 border-0 rounded-lg text-slate-900 placeholder:text-slate-400 text-center text-base"
                            placeholder="Qty"
                            min="1"
                            style={{ fontSize: '16px' }}
                          />
                        </div>
                      </div>
                    </div>
                  ))
                  )}
                </div>
              </div>
            ))
            )}
          </div>
        </div>

        {/* Fees Section */}
        <div className="bg-slate-50 rounded-2xl p-4">
          <h3 className="font-bold text-slate-900 mb-4">Fees & Discounts</h3>
          
          <div className="space-y-3">
            {/* Tax */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Tax</label>
              <div className="flex gap-2">
                <select
                  value={orderInput.tax?.type || 'percentage'}
                  onChange={(e) =>
                    updateOrderInput({
                      tax: { type: e.target.value as FeeType, value: orderInput.tax?.value || 0 },
                    })
                  }
                  className="w-20 px-3 py-2.5 bg-white border-0 rounded-xl text-slate-900 font-medium shadow-sm appearance-none cursor-pointer relative z-10 text-base"
                  style={{ fontSize: '16px', backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.25rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.25em 1.25em' }}
                >
                  <option value="percentage">%</option>
                  <option value="fixed">$</option>
                </select>
                <input
                  type="number"
                  value={orderInput.tax?.value || ''}
                  onChange={(e) =>
                    updateOrderInput({
                      tax: { type: orderInput.tax?.type || 'percentage', value: Number(e.target.value) || 0 },
                    })
                  }
                  className="flex-1 px-4 py-2.5 bg-white border-0 rounded-xl text-slate-900 placeholder:text-slate-400 shadow-sm text-base"
                  placeholder="0"
                  style={{ fontSize: '16px' }}
                />
              </div>
            </div>

            {/* Delivery Fee */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Delivery Fee</label>
              <input
                type="number"
                value={orderInput.deliveryFee || ''}
                onChange={(e) => updateOrderInput({ deliveryFee: Number(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 bg-white border-0 rounded-xl text-slate-900 placeholder:text-slate-400 shadow-sm text-base"
                placeholder="0"
                style={{ fontSize: '16px' }}
              />
            </div>

            {/* Service Fee */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Service Fee</label>
              <input
                type="number"
                value={orderInput.serviceFee || ''}
                onChange={(e) => updateOrderInput({ serviceFee: Number(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 bg-white border-0 rounded-xl text-slate-900 placeholder:text-slate-400 shadow-sm text-base"
                placeholder="0"
                style={{ fontSize: '16px' }}
              />
            </div>

            {/* Promo */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Discount</label>
              <div className="flex gap-2">
                <select
                  value={orderInput.promo?.type || 'percentage'}
                  onChange={(e) =>
                    updateOrderInput({
                      promo: { type: e.target.value as FeeType, value: orderInput.promo?.value || 0 },
                    })
                  }
                  className="w-20 px-3 py-2.5 bg-white border-0 rounded-xl text-slate-900 font-medium shadow-sm appearance-none cursor-pointer relative z-10 text-base"
                  style={{ fontSize: '16px', backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.25rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.25em 1.25em' }}
                >
                  <option value="percentage">%</option>
                  <option value="fixed">$</option>
                </select>
                <input
                  type="number"
                  value={orderInput.promo?.value || ''}
                  onChange={(e) =>
                    updateOrderInput({
                      promo: { type: orderInput.promo?.type || 'percentage', value: Number(e.target.value) || 0 },
                    })
                  }
                  className="flex-1 px-4 py-2.5 bg-white border-0 rounded-xl text-slate-900 placeholder:text-slate-400 shadow-sm text-base"
                  placeholder="0"
                  style={{ fontSize: '16px' }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Shared Item Modal */}
      {showSharedItemModal && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 z-50"
            onClick={() => setShowSharedItemModal(null)}
          />
          <div className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-50 bg-white rounded-2xl shadow-2xl max-w-md mx-auto">
            <div className="p-6">
              <h3 className="text-xl font-bold text-slate-900 mb-2">Share Item</h3>
              <p className="text-sm text-slate-600 mb-4">
                Select who will share this item. The cost will be split equally.
              </p>
              
              <div className="space-y-2 mb-6">
                {orderInput.participants.map((p, idx) => {
                  if (idx === showSharedItemModal.participantIdx) return null;
                  
                  const item = orderInput.participants[showSharedItemModal.participantIdx].items[showSharedItemModal.itemIdx];
                  const isSelected = item.sharedWith?.includes(p.name) || false;
                  
                  return (
                    <label
                      key={idx}
                      className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors ${
                        isSelected ? 'bg-blue-100 border-2 border-blue-500' : 'bg-slate-50 border-2 border-transparent'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => {
                          const currentItem = orderInput.participants[showSharedItemModal.participantIdx].items[showSharedItemModal.itemIdx];
                          const currentShared = currentItem.sharedWith || [];
                          
                          let newShared: string[];
                          if (e.target.checked) {
                            newShared = [...currentShared, p.name];
                          } else {
                            newShared = currentShared.filter(name => name !== p.name);
                          }
                          
                          updateSharedWith(showSharedItemModal.participantIdx, showSharedItemModal.itemIdx, newShared);
                        }}
                        className="w-5 h-5 text-blue-500 rounded"
                      />
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center text-white font-bold">
                          {p.name ? p.name.charAt(0).toUpperCase() : '?'}
                        </div>
                        <span className="font-medium text-slate-900">{p.name || 'Unnamed'}</span>
                      </div>
                    </label>
                  );
                })}
              </div>
              
              <button
                onClick={() => setShowSharedItemModal(null)}
                className="w-full bg-slate-900 text-white py-3 rounded-xl font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        </>
      )}
      
      {/* Toast Notifications */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
