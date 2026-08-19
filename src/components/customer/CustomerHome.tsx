import React, { useState, useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import { rankStores } from '../../services/rankingService';
import { calculateDistanceKm, estimateDeliveryMinutes } from '../../services/mapService';
import {
  Search,
  Sparkles,
  MapPin,
  Clock,
  Star,
  Filter,
  SlidersHorizontal,
  ChevronRight,
  Plus,
  Minus,
  CheckCircle2,
  TrendingUp,
  Tag,
  ArrowRight,
  ShieldCheck,
  Store,
} from 'lucide-react';

interface CustomerHomeProps {
  onSelectStore: (storeId: string) => void;
  onOpenSearch: () => void;
  onOpenSmartBasket: () => void;
  onOpenCart: () => void;
  onTrackOrder: (orderId: string) => void;
}

type StoreFilterType = 'ALL' | 'OPEN_NOW' | 'FASTEST' | 'TOP_RATED' | 'NEAREST';

export const CustomerHome: React.FC<CustomerHomeProps> = ({
  onSelectStore,
  onOpenSearch,
  onOpenSmartBasket,
  onOpenCart,
  onTrackOrder,
}) => {
  const {
    stores,
    products,
    categories,
    selectedAddress,
    settings,
    orders,
    cart,
    addToCart,
    updateCartQuantity,
    reorder,
    activeCustomer,
  } = useStore();

  const [activeFilter, setActiveFilter] = useState<StoreFilterType>('ALL');

  // Smart Ranked Stores based on Algorithm (40% Availability, 25% Distance, 20% Speed, 10% Rating, 5% Price)
  const rankedStores = useMemo(() => {
    const userCoords = {
      latitude: selectedAddress.latitude,
      longitude: selectedAddress.longitude,
    };

    const ranked = rankStores(
      stores,
      userCoords,
      settings,
      activeFilter === 'OPEN_NOW'
    );

    // Apply secondary quick filters
    if (activeFilter === 'FASTEST') {
      return [...ranked].sort((a, b) => a.estimatedMinutes - b.estimatedMinutes);
    }
    if (activeFilter === 'TOP_RATED') {
      return [...ranked].sort((a, b) => b.store.rating - a.store.rating);
    }
    if (activeFilter === 'NEAREST') {
      return [...ranked].sort((a, b) => a.distanceKm - b.distanceKm);
    }

    return ranked;
  }, [stores, selectedAddress, settings, activeFilter]);

  // Featured Hot Deals (e.g. products with highest discount)
  const hotDeals = useMemo(() => {
    return products
      .filter((p) => p.isActive && p.stockQuantity > 0 && p.mrp > p.sellingPrice)
      .sort((a, b) => (b.mrp - b.sellingPrice) - (a.mrp - a.sellingPrice))
      .slice(0, 8);
  }, [products]);

  // Recent order for quick tracking/reordering banner
  const recentOrder = useMemo(() => {
    return orders.find((o) => o.customerId === activeCustomer.id);
  }, [orders, activeCustomer.id]);

  const categoryBackgrounds: Record<string, string> = {
    'cat-1': 'bg-amber-100 text-amber-900',
    'cat-2': 'bg-blue-100 text-blue-900',
    'cat-3': 'bg-emerald-100 text-emerald-900',
    'cat-4': 'bg-red-100 text-red-900',
    'cat-5': 'bg-purple-100 text-purple-900',
    'cat-6': 'bg-orange-100 text-orange-900',
    'cat-7': 'bg-teal-100 text-teal-900',
    'cat-8': 'bg-indigo-100 text-indigo-900',
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-28 text-[#1E293B]">
      {/* Hero / Quick Search Banner */}
      <div className="bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 text-white relative overflow-hidden shadow-lg">
        {/* Subtle decorative background pattern */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-10 relative z-10 space-y-5">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white border border-white/30 text-xs font-bold shadow-xs">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Direct Hyperlocal Marketplace • 0% Dark Stores</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white drop-shadow-xs">
              Your Local Stores, Delivered.
            </h1>
            <p className="text-xs sm:text-sm text-emerald-50 font-medium leading-relaxed">
              Order directly from authentic neighbourhood retailers in <strong>{selectedAddress.area}</strong>. Support local stores with fast doorstep delivery.
            </p>
          </div>

          {/* Large Search Bar */}
          <div className="max-w-3xl">
            <button
              onClick={onOpenSearch}
              className="w-full flex items-center justify-between bg-white text-slate-700 rounded-2xl px-4 py-3.5 shadow-xl hover:shadow-2xl transition-all cursor-pointer group text-left border border-white/40"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl group-hover:scale-105 transition-transform">
                  <Search className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-sm font-bold text-slate-900 block">
                    Search 100+ grocery items across all nearby stores...
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">
                    Fortune Oil, Aashirvaad Atta, Tata Tea, Amul Butter & more
                  </span>
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                <span>Compare Prices</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </button>
          </div>

          {/* Smart Basket Feature Callout Banner */}
          <div className="bg-amber-400 text-slate-950 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md border-0">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-slate-900 text-white shadow-xs shrink-0">
                <Sparkles className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-black text-sm text-slate-900">
                    Smart Local Basket™
                  </h3>
                  <span className="text-[9px] font-black uppercase bg-slate-900 text-amber-300 px-2 py-0.5 rounded-md">
                    Optimizer
                  </span>
                </div>
                <p className="text-xs text-slate-800 font-medium mt-0.5">
                  Input your monthly grocery list — we compute which single store has 100% in stock at the lowest total bill!
                </p>
              </div>
            </div>

            <button
              onClick={onOpenSmartBasket}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md transition-all shrink-0 cursor-pointer flex items-center gap-1.5"
            >
              <span>Try Smart Basket</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Active Recent Order Banner */}
        {recentOrder && recentOrder.orderStatus !== 'DELIVERED' && recentOrder.orderStatus !== 'CANCELLED' && (
          <div className="bg-slate-900 text-white rounded-3xl p-5 shadow-xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500 text-white flex items-center justify-center font-black shadow-lg shadow-emerald-500/30">
                <Clock className="w-6 h-6 animate-spin" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm sm:text-base">Order #{recentOrder.orderNumber} in Progress</span>
                  <span className="text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                    {recentOrder.orderStatus.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  {recentOrder.storeName} • Customer Verification OTP: <strong className="text-amber-300 font-mono text-sm">{recentOrder.deliveryOtp}</strong>
                </p>
              </div>
            </div>

            <button
              onClick={() => onTrackOrder(recentOrder.id)}
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs rounded-xl transition-all shadow-md cursor-pointer flex items-center gap-1.5 shrink-0"
            >
              <span>Track Live Progress</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Grocery Categories Carousel / Grid */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900">
                Shop by Grocery Category
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Fresh produce, kitchen staples, packaged foods & daily care
              </p>
            </div>
            <button
              onClick={onOpenSearch}
              className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
            {categories.map((cat, idx) => {
              const bgClass = categoryBackgrounds[cat.id] || 'bg-emerald-100 text-emerald-900';
              return (
                <button
                  key={cat.id}
                  onClick={onOpenSearch}
                  className="vibrant-card p-3.5 hover:border-emerald-300 transition-all text-center group cursor-pointer flex flex-col items-center justify-between"
                >
                  <div className={`w-12 h-12 rounded-2xl ${bgClass} text-2xl flex items-center justify-center mb-2 group-hover:scale-110 transition-transform shadow-xs`}>
                    {cat.icon}
                  </div>
                  <span className="font-bold text-[11px] text-slate-800 group-hover:text-emerald-700 leading-tight">
                    {cat.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Nearby Stores Section (Smart Retailer Ranking) */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  Nearby Grocery Retailers
                </h2>
                <span className="status-badge bg-emerald-100 text-emerald-700">
                  Smart Ranked
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Ranked by stock availability (40%), proximity (25%), packing speed (20%), and rating (10%)
              </p>
            </div>

            {/* Quick Filter Buttons */}
            <div className="flex gap-2 overflow-x-auto pb-1 text-xs no-scrollbar">
              {[
                { id: 'ALL', label: 'All Stores' },
                { id: 'OPEN_NOW', label: 'Open Now' },
                { id: 'FASTEST', label: 'Fastest ETA' },
                { id: 'TOP_RATED', label: 'Top Rated' },
                { id: 'NEAREST', label: 'Nearest' },
              ].map((filter) => (
                <button
                  key={filter.id}
                  onClick={() => setActiveFilter(filter.id as StoreFilterType)}
                  className={`category-pill cursor-pointer ${
                    activeFilter === filter.id ? 'active' : ''
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {/* Stores Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {rankedStores.map(({ store, distanceKm, estimatedMinutes, totalScore }) => {
              return (
                <div
                  key={store.id}
                  onClick={() => onSelectStore(store.id)}
                  className="vibrant-card vibrant-card-hover overflow-hidden flex flex-col justify-between group cursor-pointer"
                >
                  <div>
                    {/* Store Image Banner */}
                    <div className="relative h-40 w-full overflow-hidden bg-slate-100">
                      <img
                        src={store.image}
                        alt={store.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-black/20 to-transparent" />

                      {/* Top Badges */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                        <span className="text-[10px] font-bold bg-black/60 text-white backdrop-blur-md px-2.5 py-1 rounded-xl">
                          Score: {totalScore}
                        </span>
                        {store.isOpen ? (
                          <span className="status-badge bg-emerald-500 text-white shadow-md">
                            Open
                          </span>
                        ) : (
                          <span className="status-badge bg-slate-800 text-slate-300">
                            Closed
                          </span>
                        )}
                      </div>

                      {/* Bottom Image Overlay text */}
                      <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white text-xs">
                        <div className="flex items-center gap-1 font-black">
                          <Clock className="w-3.5 h-3.5 text-amber-400" />
                          <span>~{estimatedMinutes} mins</span>
                        </div>
                        <div className="flex items-center gap-1 font-bold text-slate-200">
                          <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{distanceKm} km • {store.area}</span>
                        </div>
                      </div>
                    </div>

                    {/* Store Body */}
                    <div className="p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-black text-base text-slate-900 group-hover:text-emerald-600 transition-colors line-clamp-1">
                            {store.name}
                          </h3>
                          <p className="text-xs text-slate-500 line-clamp-1">
                            {store.address}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 bg-amber-50 text-amber-900 font-black text-xs px-2.5 py-1 rounded-xl shrink-0 border border-amber-200">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{store.rating}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Store Footer CTA */}
                  <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">
                      Proprietor: <strong className="text-slate-700">{store.ownerName}</strong>
                    </span>
                    <span className="font-bold text-emerald-600 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                      <span>Visit Store</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Hot Deals & Popular Products */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-rose-100 text-rose-700 rounded-xl">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  Popular Deals at Local Stores
                </h2>
                <p className="text-xs text-slate-500 font-medium">
                  Best discounts on daily staples from Indiranagar & Koramangala retailers
                </p>
              </div>
            </div>
            <button
              onClick={onOpenSearch}
              className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
            >
              <span>Explore All</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {hotDeals.map((product) => {
              const store = stores.find((s) => s.id === product.storeId);
              const cartItem = cart.find((c) => c.product.id === product.id);

              return (
                <div
                  key={product.id}
                  className="vibrant-card p-3.5 flex flex-col justify-between hover:border-emerald-300 transition-all group"
                >
                  <div>
                    <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-50 mb-2 border border-slate-100">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                      <span className="absolute top-2 left-2 bg-rose-500 text-white text-[9px] font-black px-2 py-0.5 rounded-lg shadow-xs">
                        SAVE ₹{product.mrp - product.sellingPrice}
                      </span>
                    </div>

                    <div className="space-y-0.5">
                      <div className="text-[11px] font-bold text-emerald-600 truncate">
                        {product.brand}
                      </div>
                      <h4 className="font-bold text-xs text-slate-900 line-clamp-2 leading-tight">
                        {product.name}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-medium">
                        {product.unit} {store ? `• ${store.name}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between gap-1">
                    <div>
                      <div className="font-black text-sm text-slate-900">
                        ₹{product.sellingPrice}
                      </div>
                      <div className="text-[10px] text-slate-400 line-through">
                        ₹{product.mrp}
                      </div>
                    </div>

                    {cartItem ? (
                      <div className="flex items-center gap-1 bg-emerald-500 text-white rounded-xl p-0.5 shadow-sm">
                        <button
                          onClick={() => updateCartQuantity(product.id, cartItem.quantity - 1)}
                          className="p-1 hover:bg-emerald-600 rounded-lg transition-colors cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-black px-1 text-xs">
                          {cartItem.quantity}
                        </span>
                        <button
                          onClick={() => updateCartQuantity(product.id, cartItem.quantity + 1)}
                          className="p-1 hover:bg-emerald-600 rounded-lg transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => addToCart(product, 1)}
                        className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-black text-xs transition-all shadow-md shadow-emerald-500/20 flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>ADD</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
