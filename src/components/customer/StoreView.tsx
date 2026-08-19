import React, { useState, useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import { calculateDistanceKm, estimateDeliveryMinutes } from '../../services/mapService';
import { Product } from '../../types';
import {
  ArrowLeft,
  Star,
  MapPin,
  Clock,
  Search,
  Plus,
  Minus,
  CheckCircle,
  Phone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface StoreViewProps {
  storeId: string;
  onBack: () => void;
  onOpenCart: () => void;
}

export const StoreView: React.FC<StoreViewProps> = ({
  storeId,
  onBack,
  onOpenCart,
}) => {
  const {
    stores,
    products,
    selectedAddress,
    cart,
    addToCart,
    updateCartQuantity,
    cartSummary,
    cartStoreId,
  } = useStore();

  const store = stores.find((s) => s.id === storeId) || stores[0];
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Calculate distance & delivery time
  const distanceKm = useMemo(() => {
    return calculateDistanceKm(
      { latitude: selectedAddress.latitude, longitude: selectedAddress.longitude },
      { latitude: store.latitude, longitude: store.longitude }
    );
  }, [selectedAddress, store]);

  const etaMinutes = useMemo(() => {
    return estimateDeliveryMinutes(distanceKm, store.avgPrepTimeMinutes);
  }, [distanceKm, store.avgPrepTimeMinutes]);

  // Store products
  const storeProducts = useMemo(() => {
    return products.filter((p) => p.storeId === store.id && p.isActive);
  }, [products, store.id]);

  // Unique categories in this store
  const storeCategories = useMemo(() => {
    const set = new Set<string>();
    storeProducts.forEach((p) => set.add(p.category));
    return ['ALL', ...Array.from(set)];
  }, [storeProducts]);

  // Filtered products
  const filteredProducts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return storeProducts.filter((p) => {
      const matchCat = activeCategory === 'ALL' || p.category === activeCategory;
      const matchText =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.tags?.some((t) => t.toLowerCase().includes(q));
      return matchCat && matchText;
    });
  }, [storeProducts, activeCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-28 text-[#1E293B]">
      {/* Top Banner & Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs font-black text-slate-600 hover:text-emerald-600 mb-3 cursor-pointer group transition-colors"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Back to All Nearby Stores</span>
          </button>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-4">
              <img
                src={store.image}
                alt={store.name}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover border border-slate-200 shadow-md shrink-0"
              />
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                    {store.name}
                  </h1>
                  {store.isOpen ? (
                    <span className="status-badge bg-emerald-100 text-emerald-800">
                      Open Now
                    </span>
                  ) : (
                    <span className="status-badge bg-rose-100 text-rose-800">
                      Closed
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-500 font-medium">
                  {store.address} • {store.area}
                </p>

                <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
                  <div className="flex items-center gap-1 bg-amber-50 text-amber-900 font-black px-2.5 py-0.5 rounded-xl border border-amber-200">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{store.rating} ({store.reviewCount} reviews)</span>
                  </div>

                  <div className="flex items-center gap-1 text-slate-700 font-bold">
                    <Clock className="w-3.5 h-3.5 text-emerald-600" />
                    <span>~{etaMinutes} mins delivery</span>
                  </div>

                  <div className="flex items-center gap-1 text-slate-500 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{distanceKm} km away</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Store Contact & Direct Badge */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs">
                <div className="flex items-center gap-1.5 font-black text-emerald-900">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Verified Local Kirana</span>
                </div>
                <div className="text-[11px] text-emerald-700 font-medium mt-0.5">
                  Proprietor: {store.ownerName}
                </div>
              </div>

              <a
                href={`tel:${store.phone}`}
                className="px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 transition-colors shadow-2xs"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                <span>Call Store</span>
              </a>
            </div>
          </div>
        </div>

        {/* Store Category Sub-Navigation & In-Store Search */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-3 pb-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {storeCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`category-pill cursor-pointer ${
                  activeCategory === cat ? 'active' : ''
                }`}
              >
                {cat === 'ALL' ? 'All Products' : cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder={`Search ${store.name}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
            />
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {filteredProducts.length === 0 ? (
          <div className="vibrant-card p-12 text-center space-y-3">
            <Search className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="font-black text-base text-slate-700">No matching products found</h3>
            <p className="text-xs text-slate-400 font-medium">
              Try searching with another brand name or select a different category filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filteredProducts.map((product) => {
              const cartItem = cart.find((c) => c.product.id === product.id);
              const isOtherStoreCart = cartStoreId && cartStoreId !== store.id && cart.length > 0;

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
                      {product.mrp > product.sellingPrice && (
                        <span className="absolute top-2 left-2 bg-rose-500 text-white text-[9px] font-black px-2 py-0.5 rounded-lg shadow-xs">
                          SAVE ₹{product.mrp - product.sellingPrice}
                        </span>
                      )}
                      {product.stockQuantity <= 5 && product.stockQuantity > 0 && (
                        <span className="absolute bottom-2 left-2 bg-amber-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-md">
                          Only {product.stockQuantity} left
                        </span>
                      )}
                    </div>

                    <div className="space-y-0.5">
                      <div className="text-[11px] font-bold text-emerald-600 truncate">
                        {product.brand}
                      </div>
                      <h4 className="font-bold text-xs text-slate-900 line-clamp-2 leading-tight">
                        {product.name}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-medium">
                        {product.unit}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between gap-1">
                    <div>
                      <div className="font-black text-sm text-slate-900">
                        ₹{product.sellingPrice}
                      </div>
                      {product.mrp > product.sellingPrice && (
                        <div className="text-[10px] text-slate-400 line-through">
                          ₹{product.mrp}
                        </div>
                      )}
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
                        onClick={() => {
                          if (isOtherStoreCart) {
                            if (window.confirm('Your cart contains items from another store. Replace cart with items from this store?')) {
                              addToCart(product, 1);
                            }
                          } else {
                            addToCart(product, 1);
                          }
                        }}
                        className="btn-vibrant text-xs py-1.5 px-3 font-black cursor-pointer shadow-none"
                      >
                        <Plus className="w-3.5 h-3.5 mr-0.5" />
                        <span>ADD</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Floating Bottom Cart Bar */}
      {cart.length > 0 && (
        <div className="fixed bottom-4 left-4 right-4 max-w-lg mx-auto z-40 animate-in slide-in-from-bottom-4">
          <div className="vibrant-card bg-slate-900 text-white p-3.5 flex items-center justify-between shadow-2xl border border-slate-800">
            <div>
              <div className="text-xs font-black">
                {cartSummary.itemCount} items in cart • ₹{cartSummary.total}
              </div>
              <div className="text-[10px] text-slate-400 font-medium">
                {store.name}
              </div>
            </div>

            <button
              onClick={onOpenCart}
              className="btn-vibrant text-xs py-2 px-4 cursor-pointer font-black"
            >
              View Cart & Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
