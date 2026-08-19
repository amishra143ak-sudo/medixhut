import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Store, Order, PlatformSettings } from '../../types';
import {
  Shield,
  IndianRupee,
  ShoppingBag,
  Store as StoreIcon,
  Bike,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  Sliders,
  Settings,
  AlertTriangle,
  Download,
  Search,
  Power,
  RefreshCw,
  TrendingUp,
  Award,
  Activity,
} from 'lucide-react';

export const AdminPortal: React.FC = () => {
  const {
    stores,
    orders,
    settlements,
    settings,
    updatePlatformSettings,
    toggleStoreStatus,
    updateStoreProfile,
    triggerBatchSettlement,
  } = useStore();

  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'STORES' | 'ORDERS' | 'FINANCE' | 'CONFIG'>('OVERVIEW');
  const [storeSearch, setStoreSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [settlementTriggered, setSettlementTriggered] = useState(false);

  // Platform metrics
  const commissionRate = settings.platformCommissionPercent || settings.commissionPercent || 3.0;
  const fixedFee = settings.fixedPlatformFee || settings.platformFee || 10;
  const baseDelivery = settings.deliveryFeeSlabs?.[0]?.fee || 25;

  const totalGMV = orders.reduce((sum, o) => sum + o.total, 0);
  const completedOrders = orders.filter((o) => o.orderStatus === 'DELIVERED');
  const totalCompletedGMV = completedOrders.reduce((sum, o) => sum + o.subtotal, 0);
  const platformRevenue = settlements.reduce((sum, s) => sum + (s.platformCommission || s.platformCommissionAmount || 0), 0) + (completedOrders.length * fixedFee);
  const totalRetailerPayouts = settlements.reduce((sum, s) => sum + (s.retailerPayable || s.retailerPayoutAmount || 0), 0);

  const handleBatchSettlement = () => {
    triggerBatchSettlement();
    setSettlementTriggered(true);
    setTimeout(() => setSettlementTriggered(false), 3000);
  };

  const handleUpdateCommission = (newComm: number) => {
    updatePlatformSettings({
      platformCommissionPercent: newComm,
      commissionPercent: newComm,
    });
  };

  const filteredStores = stores.filter(
    (s) =>
      s.name.toLowerCase().includes(storeSearch.toLowerCase()) ||
      s.area.toLowerCase().includes(storeSearch.toLowerCase()) ||
      s.ownerName.toLowerCase().includes(storeSearch.toLowerCase())
  );

  const filteredOrders = orders.filter(
    (o) =>
      o.orderNumber.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.storeName.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.customerName.toLowerCase().includes(orderSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-28 text-[#1E293B]">
      {/* Top Admin Header Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-[93px] z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/25 text-white font-black text-xl">
                L
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-black text-base sm:text-lg text-slate-900 leading-tight">
                    LocalKart<span className="text-emerald-500">.</span>
                  </h1>
                  <span className="status-badge bg-emerald-100 text-emerald-800">
                    Control Tower
                  </span>
                </div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Bengaluru Hyperlocal Hub • 100% Direct Kirana
                </p>
              </div>
            </div>

            {/* Live System Indicator & Quick Payout CTA */}
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-xl text-xs font-bold text-slate-700 border border-slate-200">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Live System</span>
              </div>

              <button
                onClick={handleBatchSettlement}
                className="btn-vibrant text-xs py-2 px-3.5 cursor-pointer flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{settlementTriggered ? 'Settlements Dispatched!' : 'Process Payouts'}</span>
              </button>
            </div>
          </div>

          {/* Sub Navigation Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2.5 pt-1 text-xs font-bold no-scrollbar">
            {[
              { id: 'OVERVIEW', label: 'Platform Overview' },
              { id: 'STORES', label: `Retail Stores (${stores.length})` },
              { id: 'ORDERS', label: `Live Orders (${orders.length})` },
              { id: 'FINANCE', label: 'Financial Ledger & Commissions' },
              { id: 'CONFIG', label: 'Algorithm & Fee Config' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`category-pill cursor-pointer ${
                  activeTab === tab.id ? 'active' : ''
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Tab 1: Overview */}
        {activeTab === 'OVERVIEW' && (
          <div className="space-y-6">
            {/* Flagship Vibrant 3-Card KPI Banner from Design */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {/* Card 1: Today's GMV */}
              <div className="vibrant-card p-6 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0 shadow-lg shadow-emerald-500/20 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-100 mb-1">
                    Gross GMV (Platform Total)
                  </p>
                  <h2 className="text-3xl font-black">₹{totalGMV}</h2>
                </div>
                <div className="mt-4 flex items-center text-xs font-bold bg-white/20 w-fit px-2.5 py-1 rounded-lg">
                  <span>+14.2% today • {completedOrders.length} completed</span>
                </div>
              </div>

              {/* Card 2: Total Orders */}
              <div className="vibrant-card p-6 bg-slate-900 text-white border-0 shadow-lg shadow-slate-900/20 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Active Orders Fleet
                  </p>
                  <h2 className="text-3xl font-black">{orders.length} Orders</h2>
                </div>
                <div className="mt-4 flex items-center text-xs font-bold bg-white/10 text-slate-200 w-fit px-2.5 py-1 rounded-lg">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block mr-1.5 animate-pulse" />
                  <span>Active: 12 Delivery Partners</span>
                </div>
              </div>

              {/* Card 3: Platform Revenue */}
              <div className="vibrant-card p-6 bg-amber-400 text-slate-950 border-0 shadow-lg shadow-amber-400/20 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-1">
                    Platform Net Revenue
                  </p>
                  <h2 className="text-3xl font-black">₹{platformRevenue.toFixed(1)}</h2>
                </div>
                <div className="mt-4 flex items-center text-xs font-bold bg-black/10 text-slate-950 w-fit px-2.5 py-1 rounded-lg">
                  <span>Commission: {commissionRate}% Fixed on Delivers</span>
                </div>
              </div>
            </div>

            {/* Live Retailer Operations Card & Table */}
            <div className="vibrant-card p-6 flex flex-col">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <div>
                  <h3 className="font-black text-lg text-slate-900">Live Retailer Operations</h3>
                  <p className="text-xs text-slate-500 font-medium">Real-time status of local store network in Bengaluru Zone</p>
                </div>
                <div className="flex gap-2">
                  <span className="category-pill active">Sort by: Distance</span>
                  <span className="category-pill">Status: Online</span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="text-xs uppercase font-black text-slate-400 border-b border-slate-100">
                    <tr className="h-10">
                      <th className="pb-3">Retailer</th>
                      <th className="pb-3">Orders Today</th>
                      <th className="pb-3">Performance</th>
                      <th className="pb-3">Stock Level</th>
                      <th className="pb-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm font-semibold text-slate-700 divide-y divide-slate-50">
                    {stores.map((store, i) => {
                      const storeOrdersCount = orders.filter((o) => o.storeId === store.id).length;
                      const healthLabels = ['94% Healthy', '88% Healthy', '62% Low Stock', '12% Critical'];
                      const healthColors = ['text-emerald-600', 'text-emerald-600', 'text-amber-600', 'text-rose-500'];
                      const barWidths = ['w-12 bg-emerald-500', 'w-11 bg-emerald-500', 'w-8 bg-amber-400', 'w-10 bg-emerald-500'];

                      return (
                        <tr key={store.id} className="h-14 hover:bg-slate-50/70 transition-colors">
                          <td className="py-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={store.image}
                                alt={store.name}
                                className="w-9 h-9 rounded-xl object-cover border border-slate-100"
                              />
                              <div className="flex flex-col">
                                <span className="font-bold text-slate-900">{store.name}</span>
                                <span className="text-xs text-slate-400 font-medium">
                                  {store.area} • {((i + 1) * 0.6).toFixed(1)} km
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 font-bold text-slate-800">
                            {storeOrdersCount * 7 + 12} Orders
                          </td>
                          <td className="py-3">
                            <div className="flex items-center space-x-1.5">
                              <div className={`h-1.5 rounded-full ${barWidths[i % barWidths.length]}`} />
                              <span className="text-xs font-bold text-slate-700">{store.rating}</span>
                            </div>
                          </td>
                          <td className="py-3">
                            <span className={`font-bold text-xs ${healthColors[i % healthColors.length]}`}>
                              {healthLabels[i % healthLabels.length]}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            {store.isOpen ? (
                              <span className="status-badge bg-emerald-100 text-emerald-700">
                                Open
                              </span>
                            ) : (
                              <span className="status-badge bg-slate-100 text-slate-500">
                                Closed
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Marketplace Core Model Banner */}
            <div className="vibrant-card p-6 space-y-3">
              <h3 className="font-black text-base text-slate-900">
                Marketplace Model Integrity
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed max-w-3xl font-medium">
                LocalKart does not own warehouse inventory or dark stores. Neighborhood kirana retailers own products, prices, and stock. Platform takes a transparent <strong>{commissionRate}% commission</strong> exclusively on successfully delivered orders.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950">
                  <div className="font-bold">Retailer Direct Inventory</div>
                  <div className="text-slate-600 font-medium mt-0.5">{stores.length} verified neighborhood retailers with real-time stock sync.</div>
                </div>
                <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-950">
                  <div className="font-bold">Automated Daily Payouts</div>
                  <div className="text-slate-600 font-medium mt-0.5">T+1 automated direct bank transfers with transparent commission ledger.</div>
                </div>
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
                  <div className="font-bold">Smart Retailer Ranking</div>
                  <div className="text-slate-600 font-medium mt-0.5">Algorithmic placement rewarding fulfillment rate, proximity, and speed.</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Retail Stores */}
        {activeTab === 'STORES' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="font-black text-base text-slate-900">
                Registered Local Grocery Retailers ({stores.length})
              </h3>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search stores, owner, area..."
                  value={storeSearch}
                  onChange={(e) => setStoreSearch(e.target.value)}
                  className="w-full text-xs pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="vibrant-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="p-4">Store Name & Owner</th>
                      <th className="p-4">Location</th>
                      <th className="p-4">Rating</th>
                      <th className="p-4">Avg Prep Time</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Quick Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {filteredStores.map((store) => (
                      <tr key={store.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={store.image}
                              alt={store.name}
                              className="w-10 h-10 rounded-xl object-cover border border-slate-100 shrink-0"
                            />
                            <div>
                              <div className="font-bold text-slate-900">{store.name}</div>
                              <div className="text-[11px] text-slate-500">
                                {store.ownerName} • {store.phone}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-slate-600 font-medium">
                          {store.area} ({store.pincode})
                        </td>
                        <td className="p-4">
                          <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                            ★ {store.rating} ({store.reviewCount})
                          </span>
                        </td>
                        <td className="p-4 text-slate-700 font-bold">
                          ~{store.avgPrepTimeMinutes} mins
                        </td>
                        <td className="p-4">
                          {store.isOpen ? (
                            <span className="status-badge bg-emerald-100 text-emerald-800">
                              Open & Accepting
                            </span>
                          ) : (
                            <span className="status-badge bg-rose-100 text-rose-800">
                              Offline
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => toggleStoreStatus(store.id)}
                            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                              store.isOpen
                                ? 'bg-slate-100 hover:bg-rose-50 text-rose-700'
                                : 'btn-vibrant text-xs py-1 px-3'
                            }`}
                          >
                            {store.isOpen ? 'Set Offline' : 'Set Online'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Live Orders */}
        {activeTab === 'ORDERS' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="font-black text-base text-slate-900">
                Platform Orders Feed ({orders.length})
              </h3>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search order #, customer, store..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="w-full text-xs pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="vibrant-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="p-4">Order #</th>
                      <th className="p-4">Store</th>
                      <th className="p-4">Customer & Location</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Delivery OTP</th>
                      <th className="p-4 text-right">Rider Assigned</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {filteredOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="p-4 font-mono font-bold text-slate-900">
                          #{o.orderNumber}
                        </td>
                        <td className="p-4 font-bold text-slate-900">
                          {o.storeName}
                        </td>
                        <td className="p-4">
                          <div className="font-bold text-slate-800">{o.customerName}</div>
                          <div className="text-[11px] text-slate-400">{o.deliveryAddress.area}</div>
                        </td>
                        <td className="p-4 font-black text-slate-900">
                          ₹{o.total}
                        </td>
                        <td className="p-4">
                          <span
                            className={`status-badge ${
                              o.orderStatus === 'DELIVERED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : o.orderStatus === 'CANCELLED'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800 animate-pulse'
                            }`}
                          >
                            {o.orderStatus.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="p-4 font-mono font-black text-amber-700">
                          {o.deliveryOtp}
                        </td>
                        <td className="p-4 text-right font-medium text-slate-600">
                          {o.deliveryPartnerName || 'Unassigned'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Finance & Commissions */}
        {activeTab === 'FINANCE' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="vibrant-card p-6">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Gross Completed GMV</div>
                <div className="text-3xl font-black text-slate-900 mt-1">₹{totalCompletedGMV}</div>
                <div className="text-xs text-slate-400 font-medium mt-1">Completed deliveries</div>
              </div>

              <div className="vibrant-card p-6">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Retailer Net Disbursals</div>
                <div className="text-3xl font-black text-indigo-600 mt-1">₹{totalRetailerPayouts.toFixed(2)}</div>
                <div className="text-xs text-indigo-600 font-medium mt-1">Payable to kirana partners</div>
              </div>

              <div className="vibrant-card p-6 bg-gradient-to-br from-emerald-500 to-teal-700 text-white border-0 shadow-lg shadow-emerald-500/20">
                <div className="text-xs font-bold text-emerald-100 uppercase tracking-wider">Platform Retained Revenue</div>
                <div className="text-3xl font-black mt-1">₹{platformRevenue.toFixed(2)}</div>
                <div className="text-xs text-emerald-100 font-medium mt-1">{commissionRate}% commission + fees</div>
              </div>
            </div>

            {/* Master Settlements Ledger */}
            <div className="vibrant-card overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="font-black text-base text-slate-900">
                    Master Settlement Ledger
                  </h4>
                  <p className="text-xs text-slate-500 font-medium">
                    Audited ledger entries for retailer payouts and platform cuts
                  </p>
                </div>

                <button
                  onClick={handleBatchSettlement}
                  className="btn-vibrant text-xs py-2 px-4 cursor-pointer"
                >
                  Disburse Pending Payouts
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="p-4">Order #</th>
                      <th className="p-4">Store</th>
                      <th className="p-4">Gross Total</th>
                      <th className="p-4">Platform Cut ({commissionRate}%)</th>
                      <th className="p-4">Retailer Payout</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Batch ID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {settlements.map((s) => {
                      const gross = s.grossOrderAmount ?? s.customerPaid;
                      const comm = s.platformCommissionAmount ?? s.platformCommission;
                      const payout = s.retailerPayoutAmount ?? s.retailerPayable;
                      const status = s.settlementStatus ?? s.status;
                      const storeName = s.storeName ?? `Store #${s.orderNumber}`;

                      return (
                        <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="p-4 font-mono font-bold text-slate-900">
                            #{s.orderNumber}
                          </td>
                          <td className="p-4 font-bold text-slate-900">
                            {storeName}
                          </td>
                          <td className="p-4 font-bold text-slate-900">
                            ₹{gross}
                          </td>
                          <td className="p-4 font-bold text-rose-600">
                            +₹{comm.toFixed(2)}
                          </td>
                          <td className="p-4 font-black text-emerald-700">
                            ₹{payout.toFixed(2)}
                          </td>
                          <td className="p-4">
                            <span className="status-badge bg-emerald-100 text-emerald-800">
                              {status}
                            </span>
                          </td>
                          <td className="p-4 text-right font-mono text-slate-400">
                            {s.settlementBatchId || 'BATCH-2026-08'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Dynamic Config & Ranking Sliders */}
        {activeTab === 'CONFIG' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="vibrant-card p-6 space-y-6">
              <div>
                <h3 className="font-black text-base text-slate-900">
                  Platform Commission & Pricing Rules
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Real-time adjustments to marketplace fees and delivery rates
                </p>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <div className="flex justify-between font-bold text-slate-800 mb-1">
                    <span>Retailer Commission Rate: {commissionRate}%</span>
                    <span className="text-emerald-700 font-black">Charged on Completed Deliveries</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    step={0.5}
                    value={commissionRate}
                    onChange={(e) => handleUpdateCommission(parseFloat(e.target.value))}
                    className="w-full accent-emerald-500 cursor-pointer"
                  />
                  <p className="text-[11px] text-slate-400 mt-0.5 font-medium">
                    Industry standard for grocery marketplace is 2.5%–4.0%.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Customer Platform Fee (₹)
                    </label>
                    <input
                      type="number"
                      value={fixedFee}
                      onChange={(e) =>
                        updatePlatformSettings({
                          fixedPlatformFee: parseInt(e.target.value) || 0,
                          platformFee: parseInt(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-bold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Base Delivery Fee (0-2 km) (₹)
                    </label>
                    <input
                      type="number"
                      value={baseDelivery}
                      onChange={(e) => {
                        const newFee = parseInt(e.target.value) || 0;
                        updatePlatformSettings({
                          baseDeliveryFee: newFee,
                          deliveryFeeSlabs: [
                            { minKm: 0, maxKm: 2, fee: newFee },
                            { minKm: 2, maxKm: 4, fee: newFee + 10 },
                            { minKm: 4, maxKm: 7, fee: newFee + 20 },
                            { minKm: 7, maxKm: 12, fee: newFee + 35 },
                          ],
                        });
                      }}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none font-bold"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Smart Ranking Algorithm Weights */}
            <div className="vibrant-card p-6 space-y-6">
              <div>
                <h3 className="font-black text-base text-slate-900 flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-emerald-600" />
                  <span>Smart Retailer Ranking Weights</span>
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Configures the mathematical formula used to rank nearby local stores
                </p>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <div className="flex justify-between font-bold text-slate-800 mb-1">
                    <span>Stock Availability Weight: {(settings.rankingWeights.availability * 100).toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={0.8}
                    step={0.05}
                    value={settings.rankingWeights.availability}
                    onChange={(e) =>
                      updatePlatformSettings({
                        rankingWeights: {
                          ...settings.rankingWeights,
                          availability: parseFloat(e.target.value),
                        },
                      })
                    }
                    className="w-full accent-emerald-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-bold text-slate-800 mb-1">
                    <span>Distance / Proximity Weight: {(settings.rankingWeights.distance * 100).toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={0.6}
                    step={0.05}
                    value={settings.rankingWeights.distance}
                    onChange={(e) =>
                      updatePlatformSettings({
                        rankingWeights: {
                          ...settings.rankingWeights,
                          distance: parseFloat(e.target.value),
                        },
                      })
                    }
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-bold text-slate-800 mb-1">
                    <span>Delivery Speed / Prep Time Weight: {((settings.rankingWeights.speed ?? settings.rankingWeights.deliverySpeed) * 100).toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={0.5}
                    step={0.05}
                    value={settings.rankingWeights.speed ?? settings.rankingWeights.deliverySpeed}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      updatePlatformSettings({
                        rankingWeights: {
                          ...settings.rankingWeights,
                          deliverySpeed: val,
                          speed: val,
                        },
                      });
                    }}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-bold text-slate-800 mb-1">
                    <span>Customer Rating Weight: {(settings.rankingWeights.rating * 100).toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={0.3}
                    step={0.05}
                    value={settings.rankingWeights.rating}
                    onChange={(e) =>
                      updatePlatformSettings({
                        rankingWeights: {
                          ...settings.rankingWeights,
                          rating: parseFloat(e.target.value),
                        },
                      })
                    }
                    className="w-full accent-purple-600 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
