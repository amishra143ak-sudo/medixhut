import React from 'react';
import { useStore } from '../../context/StoreContext';
import { Order, OrderStatus } from '../../types';
import {
  X,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Store,
  Bike,
  ShieldCheck,
  Zap,
  HelpCircle,
  Package,
  ArrowRight,
} from 'lucide-react';

interface OrderTrackerModalProps {
  orderId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

const TIMELINE_STEPS: { status: OrderStatus; label: string; description: string }[] = [
  { status: 'NEW', label: 'Order Placed', description: 'Order received & sent to store' },
  { status: 'ACCEPTED', label: 'Store Accepted', description: 'Retailer confirmed your grocery order' },
  { status: 'PACKING', label: 'Packing Items', description: 'Items being carefully packed and sealed' },
  { status: 'READY_FOR_PICKUP', label: 'Ready for Pickup', description: 'Package is waiting at the store counter' },
  { status: 'PICKED_UP', label: 'Picked Up by Rider', description: 'Delivery partner has received parcel' },
  { status: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', description: 'Rider is on the way to your door' },
  { status: 'DELIVERED', label: 'Delivered', description: 'Handed over securely with OTP verification' },
];

export const OrderTrackerModal: React.FC<OrderTrackerModalProps> = ({
  orderId,
  isOpen,
  onClose,
}) => {
  const { orders, simulateNextOrderStep } = useStore();

  if (!isOpen || !orderId) return null;

  const order = orders.find((o) => o.id === orderId);
  if (!order) return null;

  // Determine active step index
  const statusOrder: OrderStatus[] = [
    'NEW',
    'ACCEPTED',
    'PACKING',
    'READY_FOR_PICKUP',
    'PICKED_UP',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
  ];

  const currentStepIndex = statusOrder.indexOf(order.orderStatus);
  const isDelivered = order.orderStatus === 'DELIVERED';
  const isCancelled = order.orderStatus === 'CANCELLED';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-emerald-700 to-teal-800 text-white">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base sm:text-lg">
                Order Live Tracker
              </span>
              <span className="text-[10px] font-black bg-white/20 text-white px-2 py-0.5 rounded-full font-mono">
                #{order.orderNumber}
              </span>
            </div>
            <p className="text-xs text-emerald-100 mt-0.5">
              Direct delivery from {order.storeName}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-white/80 hover:text-white hover:bg-white/20 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* OTP Share Banner (Crucial Indian Commerce Pattern) */}
          {!isDelivered && !isCancelled && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-500/20 to-emerald-500/10 border-2 border-amber-400/60 flex items-center justify-between shadow-xs">
              <div className="space-y-0.5">
                <div className="text-[11px] font-bold text-amber-900 uppercase tracking-wider">
                  Delivery Verification OTP
                </div>
                <p className="text-xs text-slate-600">
                  Share this code with the rider upon arrival
                </p>
              </div>
              <div className="bg-white px-4 py-2 rounded-xl border-2 border-amber-500 text-amber-800 font-mono font-black text-xl tracking-widest shadow-xs">
                {order.deliveryOtp}
              </div>
            </div>
          )}

          {/* Cancelled Banner */}
          {isCancelled && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
              <div className="font-bold text-sm">Order Cancelled</div>
              <p className="mt-0.5">Reason: {order.cancelReason || 'Customer requested'}</p>
            </div>
          )}

          {/* Delivery Partner Details Card */}
          {order.deliveryPartnerName && (
            <div className="p-4 rounded-2xl border border-indigo-100 bg-indigo-50/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">
                  <Bike className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    {order.deliveryPartnerName}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Assigned Delivery Partner • ~{order.estimatedDeliveryMinutes} min ETA
                  </div>
                </div>
              </div>
              <a
                href={`tel:${order.deliveryPartnerPhone}`}
                className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-all flex items-center gap-1.5 text-xs font-bold"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call</span>
              </a>
            </div>
          )}

          {/* Timeline Visual Tracker */}
          <div className="bg-slate-50 rounded-2xl p-4 sm:p-5 border border-slate-200/80">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-4">
              Live Order Progress
            </h4>

            <div className="space-y-4 relative before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {TIMELINE_STEPS.map((step, idx) => {
                const isPassed = currentStepIndex >= idx;
                const isCurrent = currentStepIndex === idx;

                return (
                  <div key={step.status} className="flex items-start gap-3.5 relative z-10">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${
                        isPassed
                          ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                          : 'bg-white border-slate-300 text-slate-400'
                      } ${isCurrent ? 'ring-4 ring-emerald-100 scale-105' : ''}`}
                    >
                      {isPassed ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <span className="text-xs font-bold">{idx + 1}</span>
                      )}
                    </div>

                    <div className="flex-1 pt-0.5">
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-xs font-bold ${
                            isPassed ? 'text-slate-900' : 'text-slate-400'
                          }`}
                        >
                          {step.label}
                        </span>
                        {isCurrent && !isDelivered && (
                          <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full animate-pulse">
                            In Progress
                          </span>
                        )}
                        {isDelivered && idx === TIMELINE_STEPS.length - 1 && (
                          <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                            Completed
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Items Summary */}
          <div className="border border-slate-200 rounded-2xl p-4 space-y-3 bg-white">
            <div className="flex items-center justify-between text-xs font-bold text-slate-800">
              <span>Items in Order ({order.items.length})</span>
              <span>Total: ₹{order.total}</span>
            </div>

            <div className="divide-y divide-slate-100 max-h-36 overflow-y-auto pr-1 text-xs">
              {order.items.map((item, idx) => (
                <div key={idx} className="py-2 flex items-center justify-between">
                  <div className="truncate pr-2">
                    <span className="font-semibold text-slate-900">{item.name}</span>
                    <span className="text-slate-500 ml-1">({item.unit}) × {item.quantity}</span>
                  </div>
                  <span className="font-bold text-slate-900 shrink-0">
                    ₹{item.price * item.quantity}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Paid via {order.paymentMethod}</span>
              <span className="text-emerald-700 font-bold">
                Payment {order.paymentStatus}
              </span>
            </div>
          </div>

          {/* Simulation Helper */}
          {!isDelivered && !isCancelled && (
            <button
              onClick={() => simulateNextOrderStep(order.id)}
              className="w-full py-2.5 rounded-xl border border-amber-400 bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Zap className="w-4 h-4 text-amber-600 animate-pulse" />
              <span>Simulate Next Step (Demo Testing Shortcut)</span>
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="text-xs text-slate-500 flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Need Help? Contact LocalKart Support</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
          >
            Close Tracker
          </button>
        </div>
      </div>
    </div>
  );
};
