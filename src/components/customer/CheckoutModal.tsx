import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { PaymentMethod, Order } from '../../types';
import {
  X,
  CreditCard,
  QrCode,
  Banknote,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { AddressModal } from '../common/AddressModal';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  tipAmount: number;
  onOrderSuccess: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  tipAmount,
  onOrderSuccess,
}) => {
  const {
    selectedAddress,
    cartSummary,
    placeOrder,
    cartStoreId,
    stores,
  } = useStore();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [selectedUpiApp, setSelectedUpiApp] = useState<'GPAY' | 'PHONEPE' | 'PAYTM' | 'CUSTOM'>('GPAY');
  const [customUpiId, setCustomUpiId] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);

  if (!isOpen) return null;

  const store = stores.find((s) => s.id === cartStoreId);
  const finalTotal = cartSummary.total + tipAmount;

  const handlePayAndPlaceOrder = async () => {
    setIsProcessing(true);
    try {
      const createdOrder = await placeOrder(paymentMethod, tipAmount);
      setIsProcessing(false);
      onOrderSuccess(createdOrder);
      onClose();
    } catch (err) {
      setIsProcessing(false);
      alert('Payment could not be processed. Please try again.');
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
        <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-slate-900">
                Checkout & Secure Payment
              </h3>
              <p className="text-xs text-slate-500">
                Order directly from {store?.name || 'Local Store'}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
            {/* Delivery Address Card */}
            <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  Delivery Address
                </span>
                <button
                  type="button"
                  onClick={() => setIsAddressModalOpen(true)}
                  className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 underline cursor-pointer"
                >
                  Change
                </button>
              </div>
              <div className="text-xs font-bold text-slate-900">
                {selectedAddress.label}: {selectedAddress.street}
              </div>
              <div className="text-[11px] text-slate-500">
                {selectedAddress.area}, {selectedAddress.city} - {selectedAddress.pincode}
              </div>
            </div>

            {/* Payment Method Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Select Payment Method
              </label>
              <div className="space-y-2">
                {/* UPI */}
                <div
                  onClick={() => setPaymentMethod('UPI')}
                  className={`p-3 rounded-2xl border-2 transition-all cursor-pointer ${
                    paymentMethod === 'UPI'
                      ? 'border-emerald-600 bg-emerald-50/40 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                        <QrCode className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-xs sm:text-sm text-slate-900">
                          UPI (Google Pay, PhonePe, Paytm, QR)
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Instant 0% transaction fee via UPI Intent / QR
                        </div>
                      </div>
                    </div>
                    <div
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        paymentMethod === 'UPI'
                          ? 'border-emerald-600 bg-emerald-600'
                          : 'border-slate-300'
                      }`}
                    >
                      {paymentMethod === 'UPI' && (
                        <div className="w-1.5 h-1.5 rounded-full bg-white" />
                      )}
                    </div>
                  </div>

                  {/* Sub-options for UPI */}
                  {paymentMethod === 'UPI' && (
                    <div className="mt-3 pt-3 border-t border-emerald-100/80 space-y-2">
                      <div className="grid grid-cols-3 gap-2 text-center text-xs">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedUpiApp('GPAY');
                          }}
                          className={`p-2 rounded-xl border font-bold transition-all cursor-pointer ${
                            selectedUpiApp === 'GPAY'
                              ? 'border-emerald-600 bg-white text-emerald-800 shadow-2xs'
                              : 'border-slate-200 bg-white/70 text-slate-600'
                          }`}
                        >
                          Google Pay
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedUpiApp('PHONEPE');
                          }}
                          className={`p-2 rounded-xl border font-bold transition-all cursor-pointer ${
                            selectedUpiApp === 'PHONEPE'
                              ? 'border-emerald-600 bg-white text-emerald-800 shadow-2xs'
                              : 'border-slate-200 bg-white/70 text-slate-600'
                          }`}
                        >
                          PhonePe
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedUpiApp('PAYTM');
                          }}
                          className={`p-2 rounded-xl border font-bold transition-all cursor-pointer ${
                            selectedUpiApp === 'PAYTM'
                              ? 'border-emerald-600 bg-white text-emerald-800 shadow-2xs'
                              : 'border-slate-200 bg-white/70 text-slate-600'
                          }`}
                        >
                          Paytm UPI
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Card */}
                <div
                  onClick={() => setPaymentMethod('CARD')}
                  className={`p-3 rounded-2xl border-2 transition-all cursor-pointer ${
                    paymentMethod === 'CARD'
                      ? 'border-emerald-600 bg-emerald-50/40 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-indigo-100 text-indigo-700">
                        <CreditCard className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-xs sm:text-sm text-slate-900">
                          Credit / Debit Cards
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Visa, Mastercard, RuPay, Maestro
                        </div>
                      </div>
                    </div>
                    <div
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        paymentMethod === 'CARD'
                          ? 'border-emerald-600 bg-emerald-600'
                          : 'border-slate-300'
                      }`}
                    >
                      {paymentMethod === 'CARD' && (
                        <div className="w-1.5 h-1.5 rounded-full bg-white" />
                      )}
                    </div>
                  </div>
                </div>

                {/* COD */}
                <div
                  onClick={() => setPaymentMethod('COD')}
                  className={`p-3 rounded-2xl border-2 transition-all cursor-pointer ${
                    paymentMethod === 'COD'
                      ? 'border-emerald-600 bg-emerald-50/40 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
                        <Banknote className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-xs sm:text-sm text-slate-900">
                          Cash on Delivery (COD)
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Pay cash directly to the delivery partner
                        </div>
                      </div>
                    </div>
                    <div
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        paymentMethod === 'COD'
                          ? 'border-emerald-600 bg-emerald-600'
                          : 'border-slate-300'
                      }`}
                    >
                      {paymentMethod === 'COD' && (
                        <div className="w-1.5 h-1.5 rounded-full bg-white" />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bill Summary */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Items Total ({cartSummary.itemCount} items)</span>
                <span className="font-semibold text-slate-900">₹{cartSummary.subtotal}</span>
              </div>
              {cartSummary.discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Store Discount / Savings</span>
                  <span>-₹{cartSummary.discount}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Delivery Partner Fee ({cartSummary.distanceKm} km)</span>
                <span className="font-semibold text-slate-900">₹{cartSummary.deliveryFee}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Platform Tech & Coordination Fee</span>
                <span className="font-semibold text-slate-900">₹{cartSummary.platformFee}</span>
              </div>
              {tipAmount > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>Delivery Partner Tip</span>
                  <span className="font-semibold text-slate-900">₹{tipAmount}</span>
                </div>
              )}

              <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline font-black text-slate-950 text-sm">
                <span>Total Amount to Pay</span>
                <span className="text-base text-emerald-700">₹{finalTotal}</span>
              </div>
            </div>

            <div className="text-[11px] text-slate-500 flex items-center gap-1.5 justify-center">
              <Lock className="w-3.5 h-3.5 text-emerald-600" />
              <span>256-Bit Encrypted Secure Hyperlocal Settlement</span>
            </div>
          </div>

          {/* Footer Pay CTA */}
          <div className="p-4 sm:p-5 border-t border-slate-100 bg-white">
            <button
              onClick={handlePayAndPlaceOrder}
              disabled={isProcessing}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-black text-sm rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
            >
              <span>
                {isProcessing
                  ? 'Verifying & Confirming Order...'
                  : `Pay ₹${finalTotal} & Place Order`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <AddressModal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
      />
    </>
  );
};
