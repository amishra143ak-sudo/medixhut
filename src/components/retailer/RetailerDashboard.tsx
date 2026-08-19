import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import {
  IndianRupee,
  ShoppingBag,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Store as StoreIcon,
  Package,
  TrendingUp,
  ArrowRight,
  Power,
  ChevronRight,
  User,
  Phone,
} from 'lucide-react';

interface RetailerDashboardProps {
  onNavigateTab: (tab: 'DASHBOARD' | 'ORDERS' | 'PRODUCTS' | 'INVENTORY' | 'EARNINGS' | 'STORE') => void;
}

export const RetailerDashboard: React.FC<RetailerDashboardProps> = ({
  onNavigateTab,
}) => {
  const {
    activeStore,
    toggleStoreStatus,
    orders,
    products,
    updateOrderStatus,
    settlements,
  } = useStore();

  const storeOrders = orders.filter((o) => o.storeId === activeStore.id);
  const storeProducts = products.filter((p) => p.storeId === activeStore.id);

  // Metrics computation
  const todayOrders = storeOrders;
  const pendingOrders = storeOrders.filter(
    (o) => o.orderStatus === 'NEW' || o.orderStatus === 'ACCEPTED' || o.orderStatus === 'PACKING'
  );
  const completedOrders = storeOrders.filter((o) => o.orderStatus === 'DELIVERED');
  const lowStockProducts = storeProducts.filter(
    (p) => p.stockStatus === 'LOW_STOCK' || p.stockStatus === 'OUT_OF_STOCK'
  );

  const todaySales = completedOrders.reduce((sum, o) => sum + o.subtotal, 0);

  return (
    <div className="space-y-6">
      {/* Top Banner with Store Status Toggle */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src={activeStore.image}
            alt={activeStore.name}
            className="w-16 h-16 rounded-2xl object-cover border border-slate-100 shadow-xs"
          />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-slate-900">
                {activeStore.name}
              </h2>
              <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
                GSTIN: {activeStore.gstin || '29AAECS1234F1Z5'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {activeStore.address}, {activeStore.area} • Hours: {activeStore.openingHours}
            </p>
          </div>
        </div>

        {/* Open / Close Switch */}
        <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-2xl border border-slate-200/80">
          <div className="text-right">
            <div className="text-xs font-bold text-slate-800">
              Store Status: {activeStore.isOpen ? 'Accepting Orders' : 'Store Offline'}
            </div>
            <div className="text-[10px] text-slate-400">
              {activeStore.isOpen ? 'Customers can order' : 'Products shown as closed'}
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleStoreStatus(activeStore.id)}
            className={`px-4 py-2 rounded-xl font-black text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-xs ${
              activeStore.isOpen
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-rose-600 hover:bg-rose-700 text-white'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            <span>{activeStore.isOpen ? 'OPEN' : 'CLOSED'}</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Today's Sales */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex items-center gap-3.5">
          <div className="p-3 bg-emerald-100 text-emerald-700 rounded-xl">
            <IndianRupee className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Today's Sales</div>
            <div className="text-xl font-black text-slate-900">₹{todaySales}</div>
            <div className="text-[10px] text-emerald-600 font-bold mt-0.5">
              {completedOrders.length} completed orders
            </div>
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex items-center gap-3.5">
          <div className="p-3 bg-indigo-100 text-indigo-700 rounded-xl">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Total Orders</div>
            <div className="text-xl font-black text-slate-900">{todayOrders.length}</div>
            <div className="text-[10px] text-indigo-600 font-bold mt-0.5">
              Gross: ₹{todayOrders.reduce((acc, o) => acc + o.subtotal, 0)}
            </div>
          </div>
        </div>

        {/* Pending Action Orders */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex items-center gap-3.5">
          <div className="p-3 bg-amber-100 text-amber-700 rounded-xl">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Pending Orders</div>
            <div className="text-xl font-black text-amber-600">{pendingOrders.length}</div>
            <div className="text-[10px] text-amber-600 font-bold mt-0.5">
              Requires fulfillment
            </div>
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex items-center gap-3.5">
          <div className="p-3 bg-rose-100 text-rose-700 rounded-xl">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Low Stock SKUs</div>
            <div className="text-xl font-black text-rose-600">{lowStockProducts.length}</div>
            <button
              onClick={() => onNavigateTab('INVENTORY')}
              className="text-[10px] text-rose-600 underline font-bold mt-0.5 block cursor-pointer"
            >
              Restock products
            </button>
          </div>
        </div>
      </div>

      {/* Live Orders Stream (Instant Action) */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
              <span>Active Order Stream</span>
              {pendingOrders.length > 0 && (
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              )}
            </h3>
            <p className="text-xs text-slate-500">
              Live orders received from nearby Indiranagar / Koramangala customers
            </p>
          </div>

          <button
            onClick={() => onNavigateTab('ORDERS')}
            className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
          >
            <span>All Orders ({storeOrders.length})</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {storeOrders.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            <Package className="w-12 h-12 mx-auto text-slate-300 mb-2" />
            <p className="font-bold text-slate-700">No incoming orders right now</p>
            <p className="text-xs text-slate-400 mt-1">
              When a customer places an order from your store, it will ding here in real-time.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {storeOrders.slice(0, 5).map((order) => {
              return (
                <div
                  key={order.id}
                  className="p-4 rounded-2xl border border-slate-200 hover:border-slate-300 bg-slate-50/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-sm text-slate-900 font-mono">
                        #{order.orderNumber}
                      </span>
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                          order.orderStatus === 'NEW'
                            ? 'bg-amber-400 text-slate-950 animate-pulse'
                            : order.orderStatus === 'PACKING'
                            ? 'bg-indigo-100 text-indigo-800'
                            : order.orderStatus === 'READY_FOR_PICKUP'
                            ? 'bg-purple-100 text-purple-800'
                            : order.orderStatus === 'DELIVERED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {order.orderStatus.replace('_', ' ')}
                      </span>
                      <span className="text-xs text-slate-500 font-medium">
                        • {order.customerName} ({order.customerPhone})
                      </span>
                    </div>

                    {/* Items checklist preview */}
                    <div className="text-xs text-slate-700 font-medium">
                      {order.items.map((it) => `${it.name} (${it.unit}) × ${it.quantity}`).join(', ')}
                    </div>

                    <div className="text-xs text-slate-500 flex items-center gap-3">
                      <span>Order Value: <strong className="text-slate-900">₹{order.subtotal}</strong></span>
                      <span>•</span>
                      <span>Payment: <strong>{order.paymentMethod} ({order.paymentStatus})</strong></span>
                    </div>
                  </div>

                  {/* Actions based on status */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    {order.orderStatus === 'NEW' && (
                      <>
                        <button
                          onClick={() => updateOrderStatus(order.id, 'ACCEPTED', 'Store accepted order')}
                          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
                        >
                          Accept Order
                        </button>
                        <button
                          onClick={() => updateOrderStatus(order.id, 'CANCELLED', 'Store declined (out of stock)')}
                          className="px-3 py-2 bg-slate-100 hover:bg-rose-50 text-rose-600 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {order.orderStatus === 'ACCEPTED' && (
                      <button
                        onClick={() => updateOrderStatus(order.id, 'PACKING', 'Store started packing items')}
                        className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
                      >
                        Start Packing
                      </button>
                    )}

                    {order.orderStatus === 'PACKING' && (
                      <button
                        onClick={() => updateOrderStatus(order.id, 'READY_FOR_PICKUP', 'Store marked ready for rider pickup')}
                        className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs rounded-xl shadow-xs transition-all cursor-pointer"
                      >
                        Mark Ready for Pickup
                      </button>
                    )}

                    {order.orderStatus === 'READY_FOR_PICKUP' && (
                      <span className="text-xs text-purple-700 font-semibold bg-purple-50 px-3 py-1.5 rounded-xl border border-purple-200">
                        Waiting for Delivery Partner
                      </span>
                    )}

                    {order.orderStatus === 'DELIVERED' && (
                      <span className="text-xs text-emerald-700 font-semibold bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                        Delivered & Settled
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
