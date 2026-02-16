'use client';

import { useState, useEffect } from 'react';
import { OrderHistory, getHistory, deleteHistoryEntry, clearHistory, getAnalytics, downloadCSV } from '@/lib/history';
import { OrderInput } from '@/types';

interface HistoryPanelProps {
  onClose: () => void;
  onLoadOrder: (orderInput: OrderInput) => void;
}

export default function HistoryPanel({ onClose, onLoadOrder }: HistoryPanelProps) {
  const [history, setHistory] = useState<OrderHistory[]>([]);
  const [view, setView] = useState<'list' | 'analytics'>('list');
  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    setHistory(getHistory());
    setAnalytics(getAnalytics());
  }, []);

  const handleDelete = (id: string) => {
    if (confirm('Delete this order from history?')) {
      deleteHistoryEntry(id);
      setHistory(getHistory());
      setAnalytics(getAnalytics());
    }
  };

  const handleClearAll = () => {
    if (confirm('Clear all history? This cannot be undone.')) {
      clearHistory();
      setHistory([]);
      setAnalytics(getAnalytics());
    }
  };

  const handleLoad = (orderInput: OrderInput) => {
    onLoadOrder(orderInput);
    onClose();
  };

  const formatCurrency = (amount: number, currency: string): string => {
    if (currency === 'IDR') {
      return `Rp ${Math.round(amount).toLocaleString('id-ID')}`;
    }
    return `$${amount.toFixed(2)}`;
  };

  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 z-40 animate-fadeIn"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed inset-x-0 bottom-0 z-50 bg-white rounded-t-3xl shadow-2xl animate-slideUp max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 shrink-0">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-slate-900">History</h2>
            <button
              onClick={onClose}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-2">
            <button
              onClick={() => setView('list')}
              className={`flex-1 py-2 px-4 rounded-xl font-semibold transition-colors ${
                view === 'list' 
                  ? 'bg-emerald-500 text-white' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Orders ({history.length})
            </button>
            <button
              onClick={() => setView('analytics')}
              className={`flex-1 py-2 px-4 rounded-xl font-semibold transition-colors ${
                view === 'analytics' 
                  ? 'bg-emerald-500 text-white' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Analytics
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 px-6 py-6">
          {view === 'list' ? (
            <>
              {history.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📋</div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">No History Yet</h3>
                  <p className="text-slate-600 text-sm">
                    Your past orders will appear here
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {history.map(entry => (
                    <div key={entry.id} className="bg-slate-50 rounded-2xl p-4 hover:bg-slate-100 transition-colors">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-bold text-slate-900 mb-1">
                            {entry.orderName || 'Unnamed Order'}
                          </h3>
                          <p className="text-xs text-slate-500">{formatDate(entry.timestamp)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-emerald-600">
                            {formatCurrency(entry.result.grandTotal, entry.orderInput.currency)}
                          </p>
                          <p className="text-xs text-slate-500">
                            {entry.result.participants.length} {entry.result.participants.length === 1 ? 'person' : 'people'}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleLoad(entry.orderInput)}
                          className="flex-1 bg-emerald-500 text-white py-2 px-4 rounded-xl text-sm font-semibold hover:bg-emerald-600 transition-colors"
                        >
                          Load Order
                        </button>
                        <button
                          onClick={() => handleDelete(entry.id)}
                          className="bg-red-500 text-white py-2 px-4 rounded-xl text-sm font-semibold hover:bg-red-600 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              {analytics && analytics.totalOrders > 0 ? (
                <div className="space-y-4">
                  {/* Overview Cards */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-4 text-white">
                      <p className="text-xs opacity-75 mb-1">Total Orders</p>
                      <p className="text-3xl font-bold">{analytics.totalOrders}</p>
                    </div>
                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-4 text-white">
                      <p className="text-xs opacity-75 mb-1">Avg Order</p>
                      <p className="text-xl font-bold">
                        {Object.keys(analytics.currencyBreakdown)[0] === 'IDR' 
                          ? `Rp ${Math.round(analytics.averageOrderValue).toLocaleString('id-ID')}`
                          : `$${analytics.averageOrderValue.toFixed(2)}`
                        }
                      </p>
                    </div>
                  </div>

                  {/* Participant Stats */}
                  <div className="bg-slate-50 rounded-2xl p-4">
                    <h3 className="font-bold text-slate-900 mb-3">Top Participants</h3>
                    <div className="space-y-2">
                      {Object.entries(analytics.participantStats)
                        .sort((a: any, b: any) => b[1].count - a[1].count)
                        .slice(0, 5)
                        .map(([name, stats]: [string, any]) => (
                          <div key={name} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                {name.charAt(0).toUpperCase()}
                              </div>
                              <span className="font-medium text-slate-900">{name}</span>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-semibold text-slate-900">{stats.count} orders</p>
                              <p className="text-xs text-slate-500">
                                {Object.keys(analytics.currencyBreakdown)[0] === 'IDR'
                                  ? `Rp ${Math.round(stats.totalSpent).toLocaleString('id-ID')}`
                                  : `$${stats.totalSpent.toFixed(2)}`
                                }
                              </p>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Currency Breakdown */}
                  <div className="bg-slate-50 rounded-2xl p-4">
                    <h3 className="font-bold text-slate-900 mb-3">By Currency</h3>
                    <div className="space-y-2">
                      {Object.entries(analytics.currencyBreakdown).map(([currency, data]: [string, any]) => (
                        <div key={currency} className="flex items-center justify-between">
                          <span className="font-medium text-slate-900">{currency}</span>
                          <div className="text-right">
                            <p className="text-sm font-semibold text-slate-900">{data.count} orders</p>
                            <p className="text-xs text-slate-500">
                              {currency === 'IDR'
                                ? `Rp ${Math.round(data.total).toLocaleString('id-ID')}`
                                : `$${data.total.toFixed(2)}`
                              }
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📊</div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">No Data Yet</h3>
                  <p className="text-slate-600 text-sm">
                    Analytics will appear after you complete some orders
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Actions */}
        {history.length > 0 && (
          <div className="px-6 py-4 border-t border-slate-200 shrink-0 bg-white space-y-2">
            <button
              onClick={downloadCSV}
              className="w-full bg-blue-500 text-white py-3 rounded-xl font-semibold hover:bg-blue-600 transition-colors"
            >
              Export as CSV
            </button>
            <button
              onClick={handleClearAll}
              className="w-full bg-red-500 text-white py-3 rounded-xl font-semibold hover:bg-red-600 transition-colors"
            >
              Clear All History
            </button>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>
    </>
  );
}
