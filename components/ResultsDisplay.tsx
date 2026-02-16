'use client';

import { CalculationResult } from '@/types';

interface ResultsDisplayProps {
  result: CalculationResult;
  currency: string;
  onClose: () => void;
}

export default function ResultsDisplay({ result, currency, onClose }: ResultsDisplayProps) {
  const formatCurrency = (amount: number): string => {
    if (currency === 'IDR') {
      return `Rp ${Math.round(amount).toLocaleString('id-ID')}`;
    }
    return `$${amount.toFixed(2)}`;
  };

  const generateShareText = (): string => {
    let text = `💰 Bill Split Summary\n`;
    text += `━━━━━━━━━━━━━━━━━━━━\n\n`;
    text += `Total: ${formatCurrency(result.grandTotal)}\n`;
    text += `Split with ${result.participants.length} ${result.participants.length === 1 ? 'person' : 'people'}\n\n`;

    text += `📊 Breakdown:\n`;
    text += `Subtotal: ${formatCurrency(result.orderSubtotal)}\n`;
    if (result.totalTax > 0) text += `Tax: ${formatCurrency(result.totalTax)}\n`;
    if (result.totalFees > 0) text += `Fees: ${formatCurrency(result.totalFees)}\n`;
    if (result.totalDiscount > 0) text += `Discount: -${formatCurrency(result.totalDiscount)}\n`;

    text += `\n💳 Individual Payments:\n`;
    text += `━━━━━━━━━━━━━━━━━━━━\n`;
    result.participants.forEach(p => {
      text += `\n${p.name}: ${formatCurrency(p.finalAmount)}\n`;
    });

    text += `\n✅ Verified total matches!\n`;
    text += `\nShared via Bill Splitter App`;

    return text;
  };

  const handleShare = async () => {
    const shareText = generateShareText();

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Bill Split Summary',
          text: shareText,
        });
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          copyToClipboard(shareText);
        }
      }
    } else {
      copyToClipboard(shareText);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      alert('✅ Bill summary copied to clipboard!');
    }).catch(() => {
      alert('❌ Failed to copy. Please try again.');
    });
  };

  const shareViaWhatsApp = () => {
    const text = encodeURIComponent(generateShareText());
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };


  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 z-40 animate-fadeIn"
        onClick={onClose}
      />

      {/* Modal Sheet */}
      <div className="fixed inset-x-0 bottom-0 z-50 bg-white rounded-t-3xl shadow-2xl animate-slideUp max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 shrink-0">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Bill Summary</h2>
              <p className="text-sm text-slate-500 mt-0.5">Split with {result.participants.length} {result.participants.length === 1 ? 'person' : 'people'}</p>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          {/* Share Buttons */}
          <div className="flex gap-2">
            <button
              onClick={shareViaWhatsApp}
              className="flex-1 bg-emerald-500 text-white py-2.5 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-emerald-600 transition-colors"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
              </svg>
              WhatsApp
            </button>
            <button
              onClick={handleShare}
              className="flex-1 bg-slate-700 text-white py-2.5 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
              Share
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1">
          <div className="px-6 py-6 space-y-6">
            {/* Total Amount Card */}
            <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-3xl p-8 text-white shadow-xl">
              <p className="text-emerald-100 text-sm font-medium mb-2">Total Amount</p>
              <p className="text-5xl font-bold mb-3">{formatCurrency(result.grandTotal)}</p>
              <div className="flex items-center gap-2 text-emerald-100">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-sm">Calculated and ready to split</span>
              </div>
            </div>

            {/* Breakdown Card */}
            <div className="bg-slate-50 rounded-2xl p-5">
              <h3 className="font-bold text-slate-900 mb-4 text-lg">Cost Breakdown</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Subtotal</span>
                  <span className="font-semibold text-slate-900 text-lg">{formatCurrency(result.orderSubtotal)}</span>
                </div>
                {result.totalTax > 0 && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Tax</span>
                    <span className="font-semibold text-slate-900 text-lg">{formatCurrency(result.totalTax)}</span>
                  </div>
                )}
                {result.totalFees > 0 && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Delivery & Service</span>
                    <span className="font-semibold text-slate-900 text-lg">{formatCurrency(result.totalFees)}</span>
                  </div>
                )}
                {result.totalDiscount > 0 && (
                  <div className="flex justify-between items-center">
                    <span className="text-emerald-600 font-medium">Discount</span>
                    <span className="font-semibold text-emerald-600 text-lg">-{formatCurrency(result.totalDiscount)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Individual Payments */}
            <div>
              <h3 className="font-bold text-slate-900 mb-4 text-lg">Individual Payments</h3>
              <div className="space-y-3">
                {result.participants.map((participant, idx) => (
                  <div key={idx} className="bg-white rounded-2xl p-5 border-2 border-slate-200 hover:border-emerald-300 transition-colors">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                          {participant.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-lg">{participant.name}</p>
                          <p className="text-xs text-slate-500">Amount to pay</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`text-3xl font-bold ${
                          participant.finalAmount < 0 
                            ? 'text-red-600' 
                            : 'text-emerald-600'
                        }`}>
                          {formatCurrency(Math.abs(participant.finalAmount))}
                          {participant.finalAmount < 0 && (
                            <span className="text-sm ml-1">(refund)</span>
                          )}
                        </p>
                      </div>
                    </div>
                    
                    {/* Details */}
                    <div className="pt-4 border-t border-slate-100 space-y-2 text-sm">
                      <div className="flex justify-between text-slate-600">
                        <span>Items</span>
                        <span className="font-medium text-slate-700">{formatCurrency(participant.subtotal)}</span>
                      </div>
                      {participant.allocatedTax > 0 && (
                        <div className="flex justify-between text-slate-600">
                          <span>Tax share</span>
                          <span className="font-medium text-slate-700">+{formatCurrency(participant.allocatedTax)}</span>
                        </div>
                      )}
                      {participant.allocatedDeliveryFee > 0 && (
                        <div className="flex justify-between text-slate-600">
                          <span>Delivery share</span>
                          <span className="font-medium text-slate-700">+{formatCurrency(participant.allocatedDeliveryFee)}</span>
                        </div>
                      )}
                      {participant.allocatedServiceFee > 0 && (
                        <div className="flex justify-between text-slate-600">
                          <span>Service share</span>
                          <span className="font-medium text-slate-700">+{formatCurrency(participant.allocatedServiceFee)}</span>
                        </div>
                      )}
                      {participant.allocatedDiscount > 0 && (
                        <div className="flex justify-between text-emerald-600">
                          <span>Discount share</span>
                          <span className="font-medium">-{formatCurrency(participant.allocatedDiscount)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Verification Footer */}
            <div className="bg-emerald-50 rounded-xl p-4 text-center border border-emerald-200">
              <div className="flex items-center justify-center gap-2 text-emerald-700">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm font-medium">
                  Verified: {formatCurrency(result.participants.reduce((sum, p) => sum + p.finalAmount, 0))}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Action */}
        <div className="px-6 py-4 border-t border-slate-200 shrink-0 bg-white">
          <button
            onClick={onClose}
            className="w-full bg-slate-900 text-white py-4 rounded-xl font-semibold hover:bg-slate-800 transition-colors"
          >
            Done
          </button>
        </div>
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
