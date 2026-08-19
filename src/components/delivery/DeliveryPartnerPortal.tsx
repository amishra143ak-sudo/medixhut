import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Order } from '../../types';
import {
  Bike,
  Power,
  MapPin,
  Clock,
  Phone,
  CheckCircle2,
  Navigation,
  IndianRupee,
  ShieldCheck,
  Package,
  Sparkles,
  KeyRound,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';

export const DeliveryPartnerPortal: React.FC = () => {
  const {
    activeDeliveryPartner,
    toggleDeliveryPartnerStatus,
    orders,
    acceptDeliveryOrder,
    advanceDeliveryStatus,
  } = useStore();

  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpError, setOtpError] = useState(false);
  const [activeTab, setActiveTab] = useState<'ACTIVE' | 'AVAILABLE' | 'EARNINGS'>('ACTIVE');

  // Currently assigned active delivery task for this rider
  const activeTask = orders.find(
    (o) =>
      o.deliveryPartnerId === activeDeliveryPartner.id &&
      o.orderStatus !== 'DELIVERED' &&
      o.orderStatus !== 'CANCELLED'
  );

  // Available broadcast jobs waiting for rider pickup
  const availableJobs = orders.filter(
    (o) =>
      (o.orderStatus === 'ACCEPTED' || o.orderStatus === 'PACKING' || o.orderStatus === 'READY_FOR_PICKUP') &&
      !o.deliveryPartnerId
  );

  // Completed delivery orders for earnings computation
  const completedDeliveries = orders.filter(
    (o) => o.deliveryPartnerId === activeDeliveryPartner.id && o.orderStatus === 'DELIVERED'
  );

  const totalDeliveryFees = completedDeliveries.reduce((sum, o) => sum + o.deliveryFee, 0);
  const totalTips = completedDeliveries.reduce((sum, o) => sum + o.tipAmount, 0);
  const grandEarnings = totalDeliveryFees + totalTips;

  const handleVerifyOtpAndDeliver = (order: Order) => {
    if (enteredOtp.trim() === order.deliveryOtp) {
      setOtpError(false);
      advanceDeliveryStatus(order.id, enteredOtp.trim());
      setEnteredOtp('');
    } else {
      setOtpError(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-28 text-[#1E293B]">
      {/* Top Rider Status Header */}
      <div className="bg-white border-b border-slate-200 sticky top-[93px] z-30 shadow-xs">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black shadow-lg shadow-indigo-500/25">
              <Bike className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-black text-slate-900 text-sm sm:text-base">
                  {activeDeliveryPartner.name}
                </h2>
                <span className="status-badge bg-amber-100 text-amber-900">
                  ★ {activeDeliveryPartner.rating}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                {activeDeliveryPartner.vehicleType} • {activeDeliveryPartner.vehicleNumber}
              </p>
            </div>
          </div>

          {/* Online/Offline Rider Switch */}
          <button
            type="button"
            onClick={toggleDeliveryPartnerStatus}
            className={`px-4 py-2 rounded-2xl font-black text-xs transition-all flex items-center gap-2 cursor-pointer shadow-md ${
              activeDeliveryPartner.isOnline
                ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/25'
                : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            <span>{activeDeliveryPartner.isOnline ? 'ONLINE & READY' : 'OFFLINE'}</span>
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 flex gap-2 overflow-x-auto pb-2 text-xs font-bold no-scrollbar">
          <button
            onClick={() => setActiveTab('ACTIVE')}
            className={`category-pill cursor-pointer ${
              activeTab === 'ACTIVE' ? 'active' : ''
            }`}
          >
            Active Task {activeTask ? '(1)' : '(0)'}
          </button>

          <button
            onClick={() => setActiveTab('AVAILABLE')}
            className={`category-pill cursor-pointer ${
              activeTab === 'AVAILABLE' ? 'active' : ''
            }`}
          >
            Nearby Jobs ({availableJobs.length})
          </button>

          <button
            onClick={() => setActiveTab('EARNINGS')}
            className={`category-pill cursor-pointer ${
              activeTab === 'EARNINGS' ? 'active' : ''
            }`}
          >
            Today's Earnings (₹{grandEarnings})
          </button>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Tab 1: Active Task */}
        {activeTab === 'ACTIVE' && (
          <div>
            {!activeDeliveryPartner.isOnline ? (
              <div className="vibrant-card p-10 text-center space-y-3">
                <div className="w-16 h-16 rounded-3xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                  <Power className="w-8 h-8" />
                </div>
                <h3 className="font-black text-base text-slate-800">You are currently offline</h3>
                <p className="text-xs text-slate-500 font-medium max-w-sm mx-auto">
                  Turn your status to Online using the button at the top to receive instant local delivery alerts.
                </p>
                <button
                  onClick={toggleDeliveryPartnerStatus}
                  className="btn-vibrant text-xs py-2 px-6"
                >
                  Go Online Now
                </button>
              </div>
            ) : !activeTask ? (
              <div className="vibrant-card p-10 text-center space-y-3">
                <div className="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-black text-base text-slate-800">Ready for next delivery</h3>
                <p className="text-xs text-slate-500 font-medium max-w-sm mx-auto">
                  You have no active orders in progress right now. Check available jobs in your zone below.
                </p>
                <button
                  onClick={() => setActiveTab('AVAILABLE')}
                  className="btn-vibrant text-xs py-2 px-6"
                >
                  Browse Available Deliveries ({availableJobs.length})
                </button>
              </div>
            ) : (
              <div className="vibrant-card p-6 space-y-6">
                {/* Active Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <span className="status-badge bg-emerald-100 text-emerald-800 mb-1">
                      ACTIVE TASK • #{activeTask.orderNumber}
                    </span>
                    <h3 className="text-lg font-black text-slate-900 mt-1">
                      {activeTask.storeName} → {activeTask.customerName}
                    </h3>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-black text-emerald-600">
                      ₹{activeTask.deliveryFee + activeTask.tipAmount}
                    </div>
                    <div className="text-[10px] text-slate-400 font-bold">Rider Payout for Trip</div>
                  </div>
                </div>

                {/* Pickup & Drop Points */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Store Pickup */}
                  <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-amber-900">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-amber-600" />
                        <span>PICKUP STORE</span>
                      </span>
                      <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded-md border border-amber-200">
                        0.4 km away
                      </span>
                    </div>
                    <div className="font-black text-sm text-slate-900">
                      {activeTask.storeName}
                    </div>
                    <p className="text-xs text-slate-600 font-medium">
                      Store Owner: {activeTask.storePhone || '9876543210'}
                    </p>
                    <a
                      href={`tel:${activeTask.storePhone || '9876543210'}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-white px-3 py-1 rounded-xl border border-amber-200 shadow-2xs hover:bg-amber-100 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call Kirana Retailer</span>
                    </a>
                  </div>

                  {/* Customer Drop */}
                  <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-emerald-900">
                      <span className="flex items-center gap-1.5">
                        <Navigation className="w-4 h-4 text-emerald-600" />
                        <span>CUSTOMER DROP</span>
                      </span>
                      <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded-md border border-emerald-200">
                        1.2 km away
                      </span>
                    </div>
                    <div className="font-black text-sm text-slate-900">
                      {activeTask.customerName}
                    </div>
                    <p className="text-xs text-slate-600 font-medium">
                      {activeTask.deliveryAddress.street}, {activeTask.deliveryAddress.area}
                    </p>
                    <a
                      href={`tel:${activeTask.customerPhone}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-white px-3 py-1 rounded-xl border border-emerald-200 shadow-2xs hover:bg-emerald-100 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call Customer</span>
                    </a>
                  </div>
                </div>

                {/* Items List */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2">
                    Grocery Items in Bag ({activeTask.items.length})
                  </div>
                  <div className="space-y-1 text-xs font-medium text-slate-700">
                    {activeTask.items.map((it) => (
                      <div key={it.productId} className="flex justify-between">
                        <span>{it.quantity}x {it.name} ({it.unit})</span>
                        <span className="font-bold">₹{it.price * it.quantity}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Flow Controls */}
                <div className="pt-2">
                  {activeTask.orderStatus === 'ACCEPTED' || activeTask.orderStatus === 'PACKING' || activeTask.orderStatus === 'READY_FOR_PICKUP' ? (
                    <button
                      onClick={() => advanceDeliveryStatus(activeTask.id)}
                      className="btn-vibrant w-full py-3.5 text-sm font-black justify-center cursor-pointer shadow-lg shadow-emerald-500/25"
                    >
                      <Package className="w-4 h-4 mr-2" />
                      <span>Confirm Parcel Picked Up from {activeTask.storeName}</span>
                    </button>
                  ) : activeTask.orderStatus === 'PICKED_UP' ? (
                    <button
                      onClick={() => advanceDeliveryStatus(activeTask.id)}
                      className="btn-vibrant w-full py-3.5 text-sm font-black justify-center cursor-pointer shadow-lg shadow-emerald-500/25"
                    >
                      <Navigation className="w-4 h-4 mr-2" />
                      <span>Start Journey (Out For Delivery)</span>
                    </button>
                  ) : activeTask.orderStatus === 'OUT_FOR_DELIVERY' ? (
                    <div className="space-y-3 p-4 rounded-2xl bg-amber-50 border border-amber-200">
                      <div className="flex items-center gap-2 text-amber-900 font-black text-sm">
                        <KeyRound className="w-4 h-4 text-amber-600" />
                        <span>Customer Delivery Verification OTP</span>
                      </div>
                      <p className="text-xs text-slate-600 font-medium">
                        Ask the customer at the doorstep for their 4-digit verification code:
                      </p>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={4}
                          value={enteredOtp}
                          onChange={(e) => setEnteredOtp(e.target.value)}
                          placeholder="Enter 4-digit OTP"
                          className="flex-1 px-4 py-3 border border-amber-300 rounded-xl font-mono text-center font-black text-lg tracking-widest focus:ring-2 focus:ring-amber-500 focus:outline-none bg-white"
                        />
                        <button
                          onClick={() => handleVerifyOtpAndDeliver(activeTask)}
                          className="btn-vibrant px-6 font-black text-sm cursor-pointer"
                        >
                          Verify & Deliver
                        </button>
                      </div>

                      {otpError && (
                        <div className="text-xs font-bold text-rose-600 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>Invalid OTP! Ask customer to check their screen (Demo OTP: {activeTask.deliveryOtp})</span>
                        </div>
                      )}
                    </div>
                  ) : null}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Available Broadcast Jobs */}
        {activeTab === 'AVAILABLE' && (
          <div className="space-y-4">
            <h3 className="font-black text-base text-slate-900">
              Open Delivery Jobs in your area ({availableJobs.length})
            </h3>

            {availableJobs.length === 0 ? (
              <div className="vibrant-card p-10 text-center space-y-2">
                <Clock className="w-10 h-10 text-slate-300 mx-auto" />
                <h4 className="font-bold text-slate-700">No open jobs at the moment</h4>
                <p className="text-xs text-slate-400 font-medium">
                  New delivery alerts will appear here in real-time as neighborhood customers place orders.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {availableJobs.map((job) => (
                  <div
                    key={job.id}
                    className="vibrant-card p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-emerald-300 transition-all"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="status-badge bg-emerald-100 text-emerald-800">
                          #{job.orderNumber}
                        </span>
                        <span className="text-xs text-slate-400 font-medium">
                          {job.items.length} grocery items
                        </span>
                      </div>
                      <h4 className="font-black text-base text-slate-900">
                        {job.storeName} → {job.deliveryAddress.area}
                      </h4>
                      <p className="text-xs text-slate-500 font-medium">
                        Pickup: {job.storeAddress || job.storeName}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                      <div className="text-right">
                        <div className="text-xl font-black text-emerald-600">
                          ₹{job.deliveryFee + job.tipAmount}
                        </div>
                        <div className="text-[10px] text-slate-400 font-bold">Rider Fee</div>
                      </div>

                      <button
                        onClick={() => acceptDeliveryOrder(job.id)}
                        className="btn-vibrant text-xs py-2.5 px-5 font-black cursor-pointer"
                      >
                        Accept Delivery
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Earnings */}
        {activeTab === 'EARNINGS' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="vibrant-card p-5 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0 shadow-lg shadow-emerald-500/20">
                <div className="text-xs font-bold text-emerald-100 uppercase tracking-wider">Today's Earnings</div>
                <div className="text-3xl font-black mt-1">₹{grandEarnings}</div>
                <div className="text-[11px] text-emerald-100 font-medium mt-1">{completedDeliveries.length} completed trips</div>
              </div>

              <div className="vibrant-card p-5">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Base Delivery Payouts</div>
                <div className="text-2xl font-black text-slate-900 mt-1">₹{totalDeliveryFees}</div>
                <div className="text-[11px] text-slate-400 font-medium mt-1">Calculated per km & pickup</div>
              </div>

              <div className="vibrant-card p-5 bg-amber-400 text-slate-950 border-0 shadow-lg shadow-amber-400/20">
                <div className="text-xs font-bold text-slate-800 uppercase tracking-wider">Customer Tips (100%)</div>
                <div className="text-2xl font-black mt-1">₹{totalTips}</div>
                <div className="text-[11px] text-slate-800 font-medium mt-1">Directly credited to rider</div>
              </div>
            </div>

            <div className="vibrant-card overflow-hidden">
              <div className="p-4 border-b border-slate-100 font-black text-sm text-slate-900">
                Trip History ({completedDeliveries.length})
              </div>
              <div className="divide-y divide-slate-100 text-xs font-medium">
                {completedDeliveries.length === 0 ? (
                  <div className="p-6 text-center text-slate-400">
                    No completed trips yet today. Accepted orders will log here upon delivery.
                  </div>
                ) : (
                  completedDeliveries.map((d) => (
                    <div key={d.id} className="p-4 flex items-center justify-between hover:bg-slate-50">
                      <div>
                        <div className="font-bold text-slate-900">Order #{d.orderNumber}</div>
                        <div className="text-slate-400 text-[11px]">{d.storeName} → {d.customerName}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-black text-emerald-600 text-sm">
                          +₹{d.deliveryFee + d.tipAmount}
                        </div>
                        <div className="text-slate-400 text-[10px]">Fee: ₹{d.deliveryFee} • Tip: ₹{d.tipAmount}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
