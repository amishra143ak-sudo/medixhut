import React from 'react';
import { useStore } from '../../context/StoreContext';
import { Order } from '../../types';
import {
  Package,
  Clock,
  RotateCcw,
  Eye,
  MapPin,
  ChevronRight,
  Store,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

interface OrderHistoryPageProps {
  onTrackOrder: (orderId: string) => void;
  onOpenCart: () => void;
}

export const OrderHistoryPage: React.FC<OrderHistoryPageProps> = ({
  onTrackOrder,
  onOpenCart,
}) => {
  const { orders, reorder, activeCustomer } = useStore();

  const customerOrders = orders.filter((o) => o.customerId === activeCustomer.id);

  const handleReorder = (orderId: string) => {
    const success = reorder(orderId);
    if (success) {
      onOpenCart();
    }
  };

  const getStatusBadge = (status: Order['orderStatus']) => {
    switch (status) {
      case 'DELIVERED':
        return (
          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>Delivered</span>
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="text-[11px] font-bold text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full">
            Cancelled
          </span>
        );
      default:
        return (
          <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full animate-pulse">
            {status.replace('_', ' ')}
          </span>
        );
    }
  };

  const formatDate = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Recently';
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 pb-28">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Order History
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            View past orders, track live deliveries, or reorder staples in 1 click
          </p>
        </div>
      </div>

      {customerOrders.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center text-slate-400 shadow-xs">
          <Package className="w-12 h-12 mx-auto text-slate-300 mb-3" />
          <h4 className="font-bold text-slate-700 text-base">No orders placed yet</h4>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Order fresh groceries from your favorite local kirana stores and supermarkets.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {customerOrders.map((order) => {
            const isLive =
              order.orderStatus !== 'DELIVERED' && order.orderStatus !== 'CANCELLED';

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs hover:border-slate-300 transition-all space-y-4"
              >
                {/* Order Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                      <Store className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">
                        {order.storeName}
                      </h4>
                      <div className="text-[11px] text-slate-500 flex items-center gap-2">
                        <span>#{order.orderNumber}</span>
                        <span>•</span>
                        <span>{formatDate(order.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {getStatusBadge(order.orderStatus)}
                  </div>
                </div>

                {/* Items preview */}
                <div className="space-y-1.5">
                  <div className="text-xs text-slate-600 font-medium">
                    {order.items.map((it) => `${it.name} (${it.quantity})`).join(', ')}
                  </div>
                  <div className="flex items-center justify-between text-xs pt-1">
                    <div className="text-slate-500">
                      Total Items: <strong>{order.itemCount}</strong>
                    </div>
                    <div className="font-black text-sm text-slate-900">
                      ₹{order.total}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <div className="text-[11px] text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span>Delivered to: {order.deliveryAddress.area}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Live track button */}
                    <button
                      onClick={() => onTrackOrder(order.id)}
                      className={`px-3.5 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                        isLive
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs animate-bounce'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{isLive ? 'Track Live Order' : 'View Details'}</span>
                    </button>

                    {/* 1-Click Reorder */}
                    <button
                      onClick={() => handleReorder(order.id)}
                      className="px-3.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>1-Click Reorder</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
