import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Order, OrderStatus } from '../../types';
import {
  Search,
  Filter,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  Bike,
  User,
  Phone,
  MapPin,
  IndianRupee,
  Sparkles,
} from 'lucide-react';

export const RetailerOrders: React.FC = () => {
  const { activeStore, orders, updateOrderStatus } = useStore();
  const [selectedStatusTab, setSelectedStatusTab] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const storeOrders = orders.filter((o) => o.storeId === activeStore.id);

  const filteredOrders = storeOrders.filter((order) => {
    const matchStatus =
      selectedStatusTab === 'ALL' || order.orderStatus === selectedStatusTab;
    const q = searchQuery.toLowerCase().trim();
    const matchSearch =
      !q ||
      order.orderNumber.toLowerCase().includes(q) ||
      order.customerName.toLowerCase().includes(q) ||
      order.customerPhone.includes(q);

    return matchStatus && matchSearch;
  });

  const statusTabs = [
    { id: 'ALL', label: 'All Orders', count: storeOrders.length },
    { id: 'NEW', label: 'New', count: storeOrders.filter((o) => o.orderStatus === 'NEW').length },
    { id: 'ACCEPTED', label: 'Accepted', count: storeOrders.filter((o) => o.orderStatus === 'ACCEPTED').length },
    { id: 'PACKING', label: 'Packing', count: storeOrders.filter((o) => o.orderStatus === 'PACKING').length },
    { id: 'READY_FOR_PICKUP', label: 'Ready for Pickup', count: storeOrders.filter((o) => o.orderStatus === 'READY_FOR_PICKUP').length },
    { id: 'DELIVERED', label: 'Completed', count: storeOrders.filter((o) => o.orderStatus === 'DELIVERED').length },
    { id: 'CANCELLED', label: 'Cancelled', count: storeOrders.filter((o) => o.orderStatus === 'CANCELLED').length },
  ];

  const formatDate = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ', ' + d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch {
      return 'Today';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Store Order Management
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Accept orders, pack items, coordinate pickups with delivery riders
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search order #, customer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar text-xs font-bold">
        {statusTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedStatusTab(tab.id)}
            className={`px-3.5 py-2 rounded-xl shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedStatusTab === tab.id
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                selectedStatusTab === tab.id
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Orders Grid */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center text-slate-400">
          <Package className="w-12 h-12 mx-auto text-slate-300 mb-2" />
          <p className="font-bold text-slate-700">No orders found</p>
          <p className="text-xs text-slate-400 mt-1">Try selecting another filter tab.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredOrders.map((order) => {
            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between space-y-4"
              >
                {/* Order Top Bar */}
                <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-base text-slate-900 font-mono">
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
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Placed at {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="font-black text-base text-slate-900">
                      ₹{order.subtotal}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {order.paymentMethod} • {order.paymentStatus}
                    </div>
                  </div>
                </div>

                {/* Customer Details */}
                <div className="p-3 bg-slate-50 rounded-2xl text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold text-slate-800">
                    <span className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      {order.customerName}
                    </span>
                    <a
                      href={`tel:${order.customerPhone}`}
                      className="text-emerald-700 hover:underline flex items-center gap-1 font-semibold"
                    >
                      <Phone className="w-3 h-3" />
                      {order.customerPhone}
                    </a>
                  </div>
                  <div className="text-slate-500 flex items-center gap-1 text-[11px]">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">
                      {order.deliveryAddress.street}, {order.deliveryAddress.area}
                    </span>
                  </div>
                </div>

                {/* Ordered Items Packing Checklist */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Packing Checklist ({order.items.length} items)
                  </div>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-2 rounded-xl border border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2 truncate pr-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="font-semibold text-slate-900 truncate">
                            {item.name}
                          </span>
                          <span className="text-slate-400 text-[11px] shrink-0">
                            ({item.unit})
                          </span>
                        </div>
                        <span className="font-black text-slate-900 bg-white px-2 py-0.5 rounded-lg border border-slate-200 shrink-0">
                          × {item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Delivery Partner Info */}
                {order.deliveryPartnerName && (
                  <div className="p-2.5 rounded-xl bg-indigo-50 border border-indigo-100 text-xs flex items-center justify-between text-indigo-950">
                    <div className="flex items-center gap-2">
                      <Bike className="w-4 h-4 text-indigo-600" />
                      <div>
                        <span className="font-bold">{order.deliveryPartnerName}</span>
                        <span className="text-[11px] text-slate-500 ml-1">(Rider)</span>
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-slate-500">
                      {order.deliveryPartnerPhone}
                    </span>
                  </div>
                )}

                {/* Status Transition Action Buttons */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                  {order.orderStatus === 'NEW' && (
                    <>
                      <button
                        onClick={() => updateOrderStatus(order.id, 'ACCEPTED', 'Store accepted order')}
                        className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
                      >
                        Accept & Start
                      </button>
                      <button
                        onClick={() => updateOrderStatus(order.id, 'CANCELLED', 'Store declined')}
                        className="py-2.5 px-3 bg-slate-100 hover:bg-rose-50 text-rose-600 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {order.orderStatus === 'ACCEPTED' && (
                    <button
                      onClick={() => updateOrderStatus(order.id, 'PACKING', 'Packing items in store')}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
                    >
                      Start Packing Items
                    </button>
                  )}

                  {order.orderStatus === 'PACKING' && (
                    <button
                      onClick={() => updateOrderStatus(order.id, 'READY_FOR_PICKUP', 'Packed and waiting at billing counter')}
                      className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs rounded-xl shadow-xs transition-all cursor-pointer"
                    >
                      Ready for Partner Pickup
                    </button>
                  )}

                  {order.orderStatus === 'READY_FOR_PICKUP' && (
                    <div className="w-full py-2 bg-purple-50 text-purple-700 text-xs font-semibold text-center rounded-xl border border-purple-200">
                      Parcel Ready • Waiting for Delivery Partner Pickup
                    </div>
                  )}

                  {order.orderStatus === 'DELIVERED' && (
                    <div className="w-full py-2 bg-emerald-50 text-emerald-700 text-xs font-semibold text-center rounded-xl border border-emerald-200">
                      Successfully Delivered & Settled
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
